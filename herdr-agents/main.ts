import { logseq, ui } from '@logseq/libs'
import { hmac } from '@noble/hashes/hmac'
import { sha256 } from '@noble/hashes/sha256'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils'

interface Agent {
  address: string
  created: number
  parent?: string
  name: string
  role?: string
  status: string
  lead: boolean
}

type BlockRow = [uuid: string, title: string, parent: string]
type Comment = [
  root: string,
  area: string,
  id: string,
  created: number,
  updated: number,
]
type Message = Pick<Agent, 'address' | 'created'> & {
  id: string
  message: string
}

const pageName = 'Herdr Agents'
const pairing = logseq.state('')
const status = logseq.state('')
let active: Session | undefined

function utf8(text: string) {
  // QuickJS has no TextEncoder.
  const bytes = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16)),
  )
  return Uint8Array.from(bytes, (c) => c.charCodeAt(0))
}

function sign(key: Uint8Array, text: string) {
  return bytesToHex(hmac(sha256, key, utf8(text)))
}

// Reserve a prefix to distinguish plugin blocks from user notes on the page.
// Include the terminal incarnation so address reuse keeps old threads separate.
function blockId(page: string, agent: Agent) {
  const hash = bytesToHex(
    sha256(utf8(page + ':' + agent.address + ':' + agent.created)),
  )
  return (
    '68657264-' +
    hash.slice(0, 4) +
    '-8' +
    hash.slice(4, 7) +
    '-a' +
    hash.slice(7, 10) +
    '-' +
    hash.slice(10, 22)
  )
}

async function graphName() {
  const { graph } = await logseq.App.getHostInfo()
  return (graph as { name?: string } | null)?.name
}

function plain(text: string) {
  // Terminal output must not create tags, page references or renderers.
  return text
    .replace(/#/g, '＃')
    .replace(/\[\[/g, '［［')
    .replace(/\{\{/g, '｛｛')
}

function title(agent: Agent) {
  const role = agent.lead ? 'Lead' : agent.role
  return plain(
    agent.name +
      (role ? ' (' + role + ')' : '') +
      ' · ' +
      agent.address +
      ' · ' +
      agent.status,
  )
}

class Session {
  // A rejected revision can be edited. Once queued, all revisions are final.
  readonly seen = new Map<string, number | 'queued'>()
  readonly pending = new Map<string, { root: string; area: string }>()
  readonly queue: Message[] = []
  readonly started = Date.now()
  page = ''
  pageId = 0
  ack?: string
  tag = ''
  commentsDirty = true
  lastCommentCheck = 0
  generation = 0
  lastPoll = 0
  stream?: { cancel(): Promise<void> }

  constructor(
    readonly key: Uint8Array,
    readonly graph: string,
  ) {}

  async sync(rows: Agent[], reply?: [string, string]) {
    if ((await graphName()) !== this.graph) throw Error('Graph changed')
    if (!this.page) {
      const page =
        (await logseq.Editor.getPage(pageName)) ||
        (await logseq.Editor.createPage(pageName))
      this.page = page.uuid
      this.pageId = page.id
      // Navigation invalidates the current write context. Populate on the next poll.
      return logseq.App.navigate({ kind: 'page', uuid: this.page })
    }
    if (!this.tag) {
      const tag =
        (await logseq.Editor.getTag('Agent')) ??
        (await logseq.Editor.createTag('Agent'))
      this.tag = tag.uuid
    }
    const blocks = await logseq.DB.q<BlockRow[]>(
      `[:find ?uuid ?title ?parent
      :in $ ?page
      :where [?b :block/page ?page]
        [?b :block/uuid ?uuid] [(str ?uuid) ?key]
        [(clojure.string/starts-with? ?key "68657264-")] [?b :block/title ?title]
        [?b :block/parent ?parentId] [?parentId :block/uuid ?parent]
        [(missing? $ ?b :logseq.property/deleted-at)]]`,
      this.pageId,
    )
    const tagged = new Set(
      await logseq.DB.q<string[]>(
        `[:find [?u ...]
      :in $ ?page :where [?b :block/page ?page]
      [?b :block/tags ?t] [?t :block/title "Agent"] [?b :block/uuid ?u]]`,
        this.pageId,
      ),
    )
    const existing = new Map(blocks.map((row) => [row[0], row]))
    const byAddress = new Map(rows.map((row) => [row.address, row]))
    const ids = new Map<string, string>()
    const leads = new Map<string, Agent>()
    const editing = await logseq.Editor.checkEditing()
    const visiting = new Set<string>()
    let budget = 12
    const visit = async (agent: Agent): Promise<void> => {
      if (ids.has(agent.address) || !budget) return
      if (visiting.has(agent.address)) throw Error('Invalid parent cycle')
      visiting.add(agent.address)
      const parent = agent.parent && byAddress.get(agent.parent)
      if (parent) await visit(parent)
      if (!budget) return
      const target = parent ? ids.get(parent.address)! : this.page
      const uuid = blockId(this.page, agent)
      const block = existing.get(uuid)
      if (!block) {
        await logseq.Editor.createBlock(target, title(agent), {
          end: true,
          customUUID: uuid,
        })
        budget--
      } else if (editing !== uuid) {
        if (block[2] !== target) {
          await logseq.Editor.moveBlock(uuid, target, { children: true })
          budget--
        }
        if (budget && block[1] !== title(agent)) {
          await logseq.Editor.updateBlock(uuid, title(agent))
          budget--
        }
      }
      if (budget && !tagged.has(uuid)) {
        await logseq.Editor.addBlockTag(uuid, this.tag)
        budget--
      }
      existing.delete(uuid)
      ids.set(agent.address, uuid)
      if (agent.lead && !agent.parent) leads.set(uuid, agent)
    }
    for (const agent of rows) await visit(agent)
    for (const [uuid, old] of existing.values()) {
      if (!budget) break
      if (
        uuid === editing ||
        old.endsWith(' · offline') ||
        !old.includes(' · ')
      )
        continue
      await logseq.Editor.updateBlock(
        uuid,
        old.slice(0, old.lastIndexOf(' · ')) + ' · offline',
      )
      budget--
    }

    // A low-frequency catch-up covers lost events during navigation.
    if (
      !reply &&
      !this.commentsDirty &&
      Date.now() - this.lastCommentCheck < 30000
    )
      return
    const comments = await this.comments()
    this.lastCommentCheck = Date.now()
    this.commentsDirty = false
    for (const [root, area, id, time, updated] of comments.sort(
      (a, b) => a[3] - b[3],
    )) {
      const agent = leads.get(root)
      const seen = this.seen.get(id)
      if (
        !agent ||
        time < this.started ||
        seen === 'queued' ||
        seen === updated
      )
        continue
      // Fetch one new Lead comment at a time so a large paste cannot
      // exhaust the result budget for every subsequent sync.
      let text = ''
      try {
        const comment = await logseq.Editor.getBlock(id)
        if (!comment?.title.trim()) continue
        text = comment.title.replace(/\r\n?/g, '\n').replace(/\t/g, '    ')
      } catch (error) {
        if ((error as { code?: string })?.code !== 'Resource_limit') throw error
      }
      // Reserve 4 KiB of the 24 KiB request for metadata and tag IDs.
      if (
        !text ||
        /[\x00-\x09\x0b-\x1f\x7f]/.test(text) ||
        utf8(JSON.stringify(text)).length > 20 * 1024
      ) {
        this.seen.set(id, updated)
        await logseq.UI.showMsg(
          'Lead comment kept locally. Remove control characters or shorten the message.',
          'warning',
        )
        continue
      }
      this.commentsDirty = true
      this.seen.set(id, 'queued')
      this.pending.set(id, { root, area })
      this.queue.push({
        id,
        address: agent.address,
        created: agent.created,
        message: text,
      })
      break
    }
    if (reply) {
      const [id, text] = reply
      const thread = this.pending.get(id)
      if (
        thread &&
        comments.some(
          (row) =>
            row[0] === thread.root && row[1] === thread.area && row[2] === id,
        )
      ) {
        // The native comments view treats every direct child as a reply.
        // Only user-submitted comments carry the Comment tag we watch above.
        const hash = sign(this.key, 'reply:' + id)
        const uuid = [
          hash.slice(0, 8),
          hash.slice(8, 12),
          '4' + hash.slice(13, 16),
          'a' + hash.slice(17, 20),
          hash.slice(20, 32),
        ].join('-')
        if (!(await logseq.Editor.getBlock(uuid))) {
          await logseq.Editor.insertBlock(
            thread.area,
            'Lead · ' + plain(text),
            {
              end: true,
              customUUID: uuid,
            },
          )
        }
      }
      this.pending.delete(id)
      this.ack = id
    }
  }

  // Partition only oversized results. Entity IDs also distinguish comments
  // with identical timestamps and stay stable when a comment is edited.
  async comments(parts = 1, part = 0): Promise<Comment[]> {
    try {
      return await logseq.DB.q<Comment[]>(
        `[:find ?root ?area ?id ?time ?updated
      :in $ ?since ?page ?parts ?part
      :where [?agent :block/page ?page]
        [?agent :block/uuid ?root] [?thread :block/parent ?agent]
        [?thread :block/tags :logseq.class/Comments] [?thread :block/uuid ?area]
        [?comment :block/parent ?thread] [?comment :block/tags :logseq.class/Comment]
        [(mod ?comment ?parts) ?bucket] [(= ?bucket ?part)]
        [?comment :block/uuid ?id]
        [?comment :block/created-at ?time] [(>= ?time ?since)]
        [(get-else $ ?comment :block/updated-at 0) ?updated]
        [(missing? $ ?thread :logseq.property/deleted-at)]
        [(missing? $ ?comment :logseq.property/deleted-at)]]`,
        this.started,
        this.pageId,
        parts,
        part,
      )
    } catch (error) {
      if (
        (error as { code?: string })?.code !== 'Resource_limit' ||
        parts >= 64
      )
        throw error
      const left = await this.comments(parts * 2, part)
      return left.concat(await this.comments(parts * 2, part + parts))
    }
  }

  stop(reason: string) {
    if (active !== this) return
    active = undefined
    status.value = reason
    void this.stream?.cancel().catch(() => {})
    if (reason) return logseq.UI.showMsg(reason, 'error')
  }

  async poll() {
    if (active !== this) return
    if ((await graphName()) !== this.graph) {
      this.stop('Graph changed. Reconnect Herdr to the intended graph.')
      return
    }
    const generation = ++this.generation
    this.lastPoll = Date.now()
    const body = JSON.stringify({
      time: Date.now(),
      message: this.queue[0],
      ack: this.ack,
    })
    const signature = sign(this.key, body)
    let response = ''
    let code = 0
    const failed = () => {
      if (generation !== this.generation) return
      return this.stop(code === 403
        ? 'Pairing failed. Paste the current bridge key.'
        : 'Herdr disconnected. Check the bridge and reconnect.')
    }
    try {
      this.stream = await logseq.Network.fetchStream(
        {
          url: 'http://127.0.0.1:17371/sync',
          method: 'POST',
          body,
          headers: { 'x-herdr-signature': signature },
        },
        {
          onResponse(info) {
            code = info.status
          },
          // A page refresh can invalidate a network callback midway through
          // a graph write. The later end event gets a fresh host context.
          onChunk: async (chunk) => {
            if (active !== this || this.generation !== generation) return
            response += chunk
            if (!response.endsWith('\n')) return
            try {
              const { payload, proof } = JSON.parse(response)
              if (sign(this.key, signature + payload) !== proof) return failed()
              this.queue.shift()
              this.ack = undefined
              const { rows, reply } = JSON.parse(payload)
              const leads = rows.filter((row: Agent) => row.lead && !row.parent).length
              status.value = `${rows.length} live · ${leads} Lead${leads === 1 ? '' : 's'}`
              await this.sync(rows, reply)
            } catch (error) {
              // A selection or route change can invalidate an in-flight write.
              // Re-read committed blocks on the next tick before retrying.
              if ((error as { code?: string })?.code !== 'Stale_context')
                return this.stop('Herdr sync failed: ' + String(error))
            }
          },
          onError: failed,
          onDone: async ({ truncated }) => {
            if (active !== this || this.generation !== generation) return
            this.stream = undefined
            if (truncated || code !== 200 || !response.endsWith('\n')) return failed()
            await this.poll()
          },
        },
      )
    } catch {
      await failed()
    }
  }
}

async function connect() {
  if (active) return
  const graph = await graphName()
  if (!graph) {
    status.value = 'Open a graph before connecting.'
    return
  }
  const key = pairing.value.trim()
  pairing.value = ''
  if (!/^[0-9a-f]{64}$/.test(key)) {
    status.value = 'Paste the 64-character bridge key.'
    return
  }
  const session = new Session(hexToBytes(key), graph)
  active = session
  status.value = 'Connecting…'
  await logseq.UI.setPopupVisible('connect', false)
  await session.poll()
}

void logseq.ready(async () => {
  logseq.DB.onChanged(({ txData, truncated }) => {
    if (!active) return
    if (
      truncated ||
      txData.some(
        ([, attr]) =>
          attr === ':block/title' ||
          attr === ':block/parent' ||
          attr === ':block/tags',
      )
    )
      active.commentsDirty = true
  })
  await logseq.App.onGraphChanged(async () => {
    if (active && Date.now() - active.lastPoll > 1500) await active.poll()
  })
  await logseq.App.registerToolbarItem(
    { key: 'connect', label: 'Herdr Agents', text: 'H' },
    () => {},
  )
  await logseq.UI.popup({ key: 'connect', title: 'Herdr Agents' }, () =>
    ui.column({ gap: 10, padding: 6 }, [
      ui.text({ content: active ? active.graph : 'Pair a private graph', weight: 600, size: 15 }),
      ui.text({
        content: 'New Lead comments go to Herdr. Replies are saved in this graph.',
        size: 13,
        lineHeight: 19,
      }),
      ui.divider(),
      ...(active
        ? [
            ui.text({ content: status.value, size: 13, weight: 600 }),
            ui.button({ label: 'Disconnect', variant: 'outline', onPress: () => active?.stop('') }),
          ]
        : [
            ui.input({
              value: pairing,
              placeholder: 'Bridge key',
              onChange({ value }) { pairing.value = value; status.value = '' },
              onSubmit: connect,
            }),
            ui.text({ content: status.value || 'Start bridge.mjs and paste its key here.', size: 12 }),
            ui.button({ label: 'Connect this graph', variant: 'primary', onPress: connect }),
          ]),
    ]),
  )
})
