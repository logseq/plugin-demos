import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCore } from './core.mjs'

const target = { address: 't1', created: 10 }
const terminal = { address: 't1', created_ms: 10, state: 'live', argv: ['/bin/cat', 'private argument'] }

test('reusing an address never carries over input permission', async () => {
  let current = terminal
  const rpc = async method => {
    assert.equal(method, 'terminal.get')
    return current
  }
  const run = await createCore({ writable: ['t1'], rpc })
  current = { ...terminal, created_ms: 11 }
  for (const op of ['send', 'interrupt', 'read']) {
    await assert.rejects(run({ op, ...target, lines: 0, text: 'no' }), /stale/)
  }
  await assert.rejects(run({ op: 'send', address: 't1', created: 11, text: 'no' }), /readonly/)
  current = { ...terminal, state: 'finished' }
  await assert.rejects(run({ op: 'interrupt', ...target }), /stale/)
})

test('the operator chooses the program, the client cannot pass arbitrary RPCs or input controls', async () => {
  const calls = []
  const rpc = async (method, params) => {
    calls.push([method, params])
    return terminal
  }
  const run = await createCore({ launch: ['/bin/cat'], rpc })
  await assert.rejects(run({ op: 'terminal.run' }), /invalid/)
  await assert.rejects(run({ op: 'read', address: '--help', created: 10, lines: 100 }), /invalid/)
  assert.deepEqual(await run({ op: 'launch', argv: ['other'] }), target)
  assert.deepEqual(calls, [['terminal.run', { argv: ['/bin/cat'], no_parent: true }]])
  for (const text of ['', '\t', 'a\nb', '\u001b[1A', '🦊'.repeat(513), '\ud800', 'a\u202eb']) {
    await assert.rejects(run({ op: 'send', ...target, text }), /invalid/)
  }
  assert.ok(calls.slice(1).every(([method]) => method === 'terminal.get'))
  const observe = await createCore({ rpc })
  await assert.rejects(observe({ op: 'launch' }), /readonly/)
})

test('history keeps UTF-8 scalars intact and list pages omit arguments and finished programs', async () => {
  const terminals = Array.from({ length: 9 }, (_, i) => ({ ...terminal, address: 't' + (i + 1) }))
  terminals.unshift({ ...terminal, state: 'finished' })
  const run = await createCore({ rpc: async method => {
    if (method === 'terminal.list') return { terminals }
    if (method === 'terminal.get') return terminal
    return { complete: true, text: '🌱' + '中'.repeat(1999) + 'ab' }
  } })
  const first = await run({ op: 'list', offset: 0 })
  assert.equal(first.total, 9)
  assert.equal(first.rows.length, 8)
  assert.equal(first.rows[0].name, 'cat')
  assert.ok(!JSON.stringify(first).includes('private argument'))
  const last = await run({ op: 'list', offset: 8 })
  assert.equal(last.rows[0].address, 't9')
  const read = await run({ op: 'read', ...target, lines: 100 })
  assert.equal(read.complete, false)
  assert.equal(read.text, '中'.repeat(1999) + 'ab')
})

test('preserve Unicode spacing and reject unconfirmed sends', async () => {
  const text = 'a\u00a0b\u3000c\nA\u2028B'
  const run = await createCore({ writable: ['t1'], rpc: async method => {
    if (method === 'terminal.get') return terminal
    if (method === 'terminal.read') return { text, complete: true }
    return {}
  } })
  assert.equal((await run({ op: 'read', ...target, lines: 0 })).text, text)
  await assert.rejects(run({ op: 'send', ...target, text: 'hello' }), /unconfirmed/)
})

function fakeTerminal(address, created, overrides = {}) {
  return {
    address,
    created_ms: created,
    state: 'live',
    argv: ['/bin/sh'],
    cwd: '/',
    labels: {},
    screen: 'exact',
    cols: 80,
    rows: 24,
    parent: null,
    status: null,
    ...overrides,
  };
}


function rpcFor(handlers) {
  const calls = [];
  const rpc = async (method, params) => {
    calls.push({ method, params });
    const handler = handlers[method];
    if (!handler) throw new Error(`unexpected ${method}`);
    return handler(params);
  };
  return { rpc, calls };
}

function getFrom(terminals) {
  return ({ terminal: address }) => {
    const found = terminals.find((item) => item.address === address);
    if (!found) throw Error('stale');
    return found;
  };
}

async function rejected(promise, message) {
  await assert.rejects(promise, (error) => error instanceof Error && error.message === message);
}


test('list exposes only safe derived fields with bounded unicode labels', async () => {
  const longApp = `${'a'.repeat(47)}😀xyz`;
  const terminals = [
    fakeTerminal('t1', 30, {
      name: 'named',
      status: { state: 'idle', app: 'ignored' },
      argv: ['/bin/bash'],
    }),
    fakeTerminal('t2', 10, {
      name: null,
      status: { state: 'working', app: longApp },
      argv: ['/usr/bin/python'],
      parent: 't1',
    }),
    fakeTerminal('t3', 20, {
      name: null,
      status: null,
      argv: ['C:\\tools\\shell.exe'],
    }),
    fakeTerminal('t4', 40, { state: 'finished', name: 'done' }),
  ];
  const { rpc } = rpcFor({
    'terminal.get': getFrom(terminals),
    'terminal.list': () => ({ terminals, hidden_finished: 0, machines: [] }),
  });
  const dispatch = await createCore({ writable: ['t3'], launch: ['fixed'], rpc });
  const out = await dispatch({ op: 'list', offset: 0 });

  assert.equal(out.total, 3);
  assert.equal(out.canLaunch, true);
  assert.deepEqual(out.rows.map((row) => row.address), ['t2', 't3', 't1']);

  const [appRow, argvRow, namedRow] = out.rows;
  assert.equal(appRow.name, Array.from(longApp).slice(0, 48).join(''));
  assert.equal(Array.from(appRow.name).length, 48);
  assert.equal(appRow.status, 'working');
  assert.equal(appRow.parent, 't1');
  assert.equal(appRow.writable, false);

  assert.equal(argvRow.name, 'shell.exe');
  assert.equal(argvRow.status, 'live');
  assert.equal(argvRow.writable, true);

  assert.equal(namedRow.name, 'named');
  for (const row of out.rows) {
    assert.deepEqual(Object.keys(row).sort(), ['address', 'created', 'name', 'parent', 'status', 'writable']);
  }
});


test('interrupt uses a short timeout and returns the observed outcome', async () => {
  const item = fakeTerminal('t1', 100);
  const interrupts = [];
  const { rpc } = rpcFor({
    'terminal.get': getFrom([item]),
    'terminal.interrupt': (params) => {
      interrupts.push(params);
      return { outcome: 'stopped', key: 'ctrl+c' };
    },
  });
  const dispatch = await createCore({ writable: ['t1'], rpc });

  assert.deepEqual(await dispatch({ op: 'interrupt', address: 't1', created: 100 }), { outcome: 'stopped' });
  assert.deepEqual(interrupts, [{ terminal: 't1', timeout: 2 }]);
});

test('control operations enforce writability and report mutating rpc failure as unconfirmed', async () => {
  const item = fakeTerminal('t1', 100);
  const other = fakeTerminal('t2', 200);
  const { rpc } = rpcFor({
    'terminal.get': getFrom([item, other]),
    'terminal.send': () => {
      throw new Error('socket lost');
    },
    'terminal.interrupt': () => {
      throw new Error('socket lost');
    },
  });
  const dispatch = await createCore({ writable: ['t1'], rpc });

  await rejected(dispatch({ op: 'send', address: 't2', created: 200, text: 'x' }), 'readonly');
  await rejected(dispatch({ op: 'interrupt', address: 't2', created: 200 }), 'readonly');
  await rejected(dispatch({ op: 'send', address: 't1', created: 101, text: 'x' }), 'stale');
  await rejected(dispatch({ op: 'send', address: 't1', created: 100, text: 'x' }), 'unconfirmed');
  await rejected(dispatch({ op: 'interrupt', address: 't1', created: 100 }), 'unconfirmed');
});


test('launch transport failure or malformed success is unconfirmed', async () => {
  for (const result of [null, {}, { address: 'bad', created_ms: 1 }, { address: 't1', created_ms: 1.5 }]) {
    const { rpc } = rpcFor({ 'terminal.run': () => result });
    const dispatch = await createCore({ launch: ['fixed'], rpc });
    await rejected(dispatch({ op: 'launch' }), 'unconfirmed');
  }

  const { rpc } = rpcFor({
    'terminal.run': () => {
      throw new Error('socket lost');
    },
  });
  const dispatch = await createCore({ launch: ['fixed'], rpc });
  await rejected(dispatch({ op: 'launch' }), 'unconfirmed');
});
