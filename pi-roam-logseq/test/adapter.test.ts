import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { parseSignInLink, transcriptEntries } from '../adapter-core.ts'
import { AdapterServer } from '../adapter-server.ts'
import type { RoamClient } from '../adapter-server.ts'

describe('sign-in links', () => {
  it('accepts a loopback owner link', () => {
    assert.deepEqual(parseSignInLink('http://127.0.0.1:4173/_pi-roam/sign-in/owner/#secret.token'), {
      origin: 'http://127.0.0.1:4173',
      path: '/_pi-roam/sign-in/owner/',
      token: 'secret.token',
      webSocket: 'ws://127.0.0.1:4173/chord',
    })
  })

  it('rejects non-loopback and malformed links without echoing secrets', () => {
    assert.throws(
      () => parseSignInLink('https://example.com/_pi-roam/sign-in/owner/#secret.token'),
      /loopback/,
    )
    assert.throws(() => parseSignInLink('http://127.0.0.1:4173/other/#secret.token'), /not a Pi Roam/)
    assert.throws(() => parseSignInLink('http://127.0.0.1:4173/_pi-roam/sign-in/owner/'), /no usable token/)
  })
})

describe('transcript entries', () => {
  it('maps committed structured entries in order', () => {
    const entries = transcriptEntries([
      {
        id: 1,
        kind: 'pi.harness.input',
        data: { author: { kind: 'person', person: 'p1', name: 'Ada' } },
        model: [
          {
            role: 'user',
            content: [
              { type: 'text', text: '<sender kind="person" person="p1" name="Ada"/>' },
              { type: 'text', text: 'hello' },
            ],
          },
        ],
      },
      {
        id: 2,
        kind: 'pi.assistant',
        model: [
          {
            role: 'assistant',
            content: [
              { type: 'thinking', thinking: 'considering' },
              { type: 'text', text: 'answer' },
              { type: 'toolCall', id: 'c1', name: 'read', arguments: { path: 'a' } },
            ],
            stopReason: 'toolUse',
          },
        ],
      },
      {
        id: 3,
        kind: 'pi.tool-result',
        model: [
          {
            role: 'toolResult',
            toolCallId: 'c1',
            toolName: 'read',
            content: [{ type: 'text', text: 'file text' }],
          },
        ],
      },
    ])
    assert.deepEqual(
      entries.map((entry) => [entry.role, entry.text]),
      [
        ['user', 'hello'],
        ['assistant', 'answer'],
        ['tool', 'read\n{"path":"a"}'],
        ['tool', 'read\nfile text'],
      ],
    )
  })

  it('merges running tool output until a result replaces it', () => {
    const call = {
      id: 1,
      kind: 'pi.assistant',
      model: [{ role: 'assistant', content: [{ type: 'toolCall', id: 'c1', name: 'build' }] }],
    }
    const live = { tools: [{ callId: 'c1', name: 'build', output: 'step 2/4' }] }
    assert.deepEqual(
      transcriptEntries([call], live).map((row) => row.text),
      ['build\nstep 2/4'],
    )
    const result = {
      id: 2,
      kind: 'pi.tool-result',
      model: [{ role: 'toolResult', toolCallId: 'c1', toolName: 'build', content: 'done' }],
    }
    assert.deepEqual(
      transcriptEntries([call, result], live).map((row) => row.text),
      ['build', 'build\ndone'],
    )
  })

  it('reports a failed run even if there was no assistant message', () => {
    const live = { runFailure: { reason: 'no_model' } }
    assert.deepEqual(transcriptEntries([], live), [
      { id: 'live:failure', role: 'system', text: 'No model configured in Pi Roam.' },
    ])
    const failure = {
      id: 2,
      kind: 'pi.assistant',
      model: [{ role: 'assistant', content: [], stopReason: 'error' }],
    }
    assert.equal(transcriptEntries([failure], live).length, 1)
  })

  it('adds the in-flight assistant message as a live snapshot entry', () => {
    const entries = transcriptEntries([], {
      generation: { message: { role: 'assistant', content: [{ type: 'text', text: 'partial' }] } },
    })
    assert.deepEqual(entries, [{ id: 'live:answer', role: 'assistant', text: 'partial' }])
  })
})

describe('the stdio adapter server', () => {
  it('authenticates, lists, subscribes, sends, interrupts, unsubscribes and closes', async () => {
    const output: Record<string, unknown>[] = []
    const calls: unknown[][] = []
    const client: RoamClient = {
      async listSessions() {
        calls.push(['listSessions'])
        return [{ id: 's1', title: 'Robot' }]
      },
      async subscribe(id, update) {
        calls.push(['subscribe', id])
        update([{ id: 'e:1', role: 'user', text: 'hi' }])
        return () => calls.push(['unsubscribed', id])
      },
      async send(id, text) {
        calls.push(['send', id, text])
      },
      async interrupt(id) {
        calls.push(['interrupt', id])
      },
      close() {
        calls.push(['close'])
      },
    }
    const server = new AdapterServer(
      (line) => output.push(JSON.parse(line) as Record<string, unknown>),
      async (input) => {
        calls.push(['connect', input])
        return client
      },
    )
    await server.line(JSON.stringify({ type: 'auth', link: 'link' }))
    await server.line(JSON.stringify({ id: 1, op: 'listSessions' }))
    await server.line(JSON.stringify({ id: 2, op: 'subscribe', session: 's1' }))
    await server.line(JSON.stringify({ id: 3, op: 'send', session: 's1', text: 'hello' }))
    await server.line(JSON.stringify({ id: 4, op: 'interrupt', session: 's1' }))
    await server.line(JSON.stringify({ id: 5, op: 'unsubscribe', session: 's1' }))
    server.close()
    assert.deepEqual(calls, [
      ['connect', 'link'],
      ['listSessions'],
      ['subscribe', 's1'],
      ['send', 's1', 'hello'],
      ['interrupt', 's1'],
      ['unsubscribed', 's1'],
      ['close'],
    ])
    assert.deepEqual(
      output.map((message) => message.type),
      ['ready', 'result', 'transcript', 'result', 'result', 'result', 'result'],
    )
  })

  it('turns client failures into request errors', async () => {
    const output: Record<string, unknown>[] = []
    const server = new AdapterServer(
      (line) => output.push(JSON.parse(line) as Record<string, unknown>),
      async () => ({
        async listSessions() {
          throw new Error('denied')
        },
        async subscribe() {
          return () => {}
        },
        async send() {},
        async interrupt() {},
        close() {},
      }),
    )
    await server.line(JSON.stringify({ type: 'auth', link: 'link' }))
    await server.line(JSON.stringify({ id: 7, op: 'listSessions' }))
    assert.deepEqual(output.at(-1), { type: 'error', id: 7, message: 'Request failed' })
  })
})
