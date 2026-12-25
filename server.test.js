import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import WebSocket from 'ws'

test(
  'anonymous room lifecycle and relay boundaries',
  { timeout: 9000 },
  async (t) => {
    let port = process.env.LOCAL_WORKER_TEST_PORT
    if (!port) {
      const server = spawn(process.execPath, ['server.js'], {
        env: {
          ...process.env,
          NODE_ENV: 'test',
          PUBLIC_ORIGIN: '',
          HOST: '127.0.0.1',
          PORT: 0,
          TRUSTED_PROXY_IP: '127.0.0.1',
        },
      })
      t.after(() => server.kill())
      port = String((await once(server.stdout, 'data'))[0])
        .trim()
        .split(' ')
        .pop()
    }
    async function client(_, index) {
      const ws = new WebSocket('ws://127.0.0.1:' + port, {
        origin: 'http://127.0.0.1:' + port,
        headers: { 'X-Real-IP': index === 0 ? '8.8.8.8' : '81.2.69.142' },
      })
      const events = []
      t.after(() => ws.terminate())
      ws.on('message', (data, binary) =>
        events.push(
          binary
            ? { type: 'packet', data: Uint8Array.from(data).buffer }
            : JSON.parse(data),
        ),
      )
      await once(ws, 'open')
      return {
        ws,
        events,
        send: (type, room, text) =>
          ws.send(JSON.stringify({ type, room, text })),
        async take(type) {
          for (let i = 0; i < 100; i++) {
            const pos = events.findIndex((m) => m.type === type)
            if (pos !== -1) return events.splice(pos, 1)[0]
            await delay(10)
          }
          assert.fail('Missing ' + type)
        },
      }
    }
    const [a, b, c, d] = await Promise.all(Array.from({ length: 4 }, client))
    a.send('join')
    await a.take('waiting')
    b.send('join')
    await b.take('waiting')
    const first = (await a.take('paired')).room
    assert.equal((await b.take('paired')).room, first)
    async function secure(a, b, room) {
      const left = await handshake(room, true),
        right = await handshake(room, false)
      for (const [client, h] of [
        [a, left],
        [b, right],
      ])
        client.ws.send(JSON.stringify({ room, type: 'key', key: h.key }))
      const ca = await left.finish((await a.take('key')).key)
      const cb = await right.finish((await b.take('key')).key)
      a.ws.send(await ca.seal('confirm'))
      b.ws.send(await cb.seal('confirm'))
      assert.equal(
        (await ca.open((await a.take('packet')).data)).type,
        'confirm',
      )
      assert.equal(
        (await cb.open((await b.take('packet')).data)).type,
        'confirm',
      )
      return [ca, cb]
    }
    const [ca, cb] = await secure(a, b, first)
    const packet = await ca.seal('msg', { text: 'private' })
    a.ws.send(packet)
    assert.equal((await cb.open((await b.take('packet')).data)).text, 'private')
    assert((await ca.open((await a.take('packet')).data)).mine)
    await delay(1100)
    a.send('msg', first, 'plaintext rejected')
    a.ws.send(packet)
    const event = (client, type, room, fields = {}) =>
      client.ws.send(JSON.stringify({ type, room, ...fields }))
    event(a, 'country-request', first, { code: 'JP' })
    assert.deepEqual(await b.take('country-request'), {
      type: 'country-request',
      room: first,
    })
    event(a, 'country-accept', first, { code: 'IN' })
    assert(!b.events.some((e) => e.type === 'packet' || e.type === 'msg'))
    assert(!b.events.some((e) => e.type === 'country-revealed'))
    event(b, 'country-accept', first, { code: 'IN' })
    if (process.env.LOCAL_WORKER_TEST_PORT) {
      // Local Workers must ignore visitor-supplied location headers.
      await a.take('country-unavailable')
      await b.take('country-unavailable')
    } else {
      assert.equal((await b.take('country-revealed')).code, 'US')
      assert.equal((await a.take('country-revealed')).code, 'GB')
    }
    a.send('next', first)
    assert.equal((await b.take('waiting')).reason, 'Stranger disconnected')
    await a.take('waiting')
    c.send('join')
    const second = (await b.take('paired')).room
    assert.notEqual(second, first)
    assert.equal((await c.take('paired')).room, second)
    assert(!c.events.some((m) => m.type === 'msg'))
    d.send('join')
    const third = (await a.take('paired')).room
    assert.equal((await d.take('paired')).room, third)
    await delay(1100)
    const [newB, newC] = await secure(b, c, second)
    const [newA, newD] = await secure(a, d, third)
    await delay(1100)
    b.ws.send(packet)
    b.ws.send(await newB.seal('msg', { text: 'current' }))
    assert.equal(
      (await newC.open((await c.take('packet')).data)).text,
      'current',
    )
    c.ws.close()
    assert.equal((await b.take('waiting')).reason, 'Stranger disconnected')
    for (let i = 0; i < 6; i++)
      d.ws.send(await newD.seal('msg', { text: String(i) }))
    await d.take('slow')
    for (let i = 0; i < 5; i++)
      assert.equal(
        (await newA.open((await a.take('packet')).data)).text,
        String(i),
      )
    const denied = new WebSocket('ws://127.0.0.1:' + port, {
      origin: 'https://unrelated.invalid',
    })
    await once(denied, 'error')
    const response = await fetch('http://127.0.0.1:' + port)
    assert.match(response.headers.get('cache-control'), /no-store/)
    assert.match(await response.text(), /property="og:image"/)
    const image = await fetch('http://127.0.0.1:' + port + '/og.png')
    assert.equal(image.status, 200)
    assert.equal(image.headers.get('content-type'), 'image/png')
  },
)
import { handshake, matches } from './public/secure.js'
import { startRound, endMissions, finishRound } from './missions.js'

async function pair(room) {
  const a = await handshake(room, true),
    b = await handshake(room, false)
  return [await a.finish(b.key), await b.finish(a.key)]
}
test('room keys, directional authentication, integrity and replay protection', async () => {
  const room = crypto.randomUUID()
  const [a, b] = await pair(room),
    [other] = await pair(room)
  assert.equal(a.fingerprint, b.fingerprint)
  assert.notEqual(a.fingerprint, other.fingerprint)
  for (const kind of [2, 3])
    await assert.rejects(a.seal('file', { kind, blob: new Blob(['audio']) }))
  for (const [type, payload] of [
    ['msg', { text: 'private text' }],
    ['file', { kind: 1, blob: new Blob(['private text']) }],
    ['media', { url: 'https://example.org/private text' }],
  ]) {
    const packet = await a.seal(type, payload)
    assert(!Buffer.from(packet).includes('private text'))
    for (const index of [36, 40, packet.length - 1]) {
      const modified = packet.slice()
      modified[index] ^= 1
      await assert.rejects(b.open(modified.buffer))
    }
    await assert.rejects(other.open(packet.buffer))
    await assert.rejects(a.open(packet.buffer))
    assert.equal((await b.open(packet.buffer)).type, type)
    await assert.rejects(b.open(packet.buffer))
  }
})
test('independent missions expire privately, first win locks the room', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const room = {},
    a = { room },
    b = { room },
    seen = []
  const send = (player, event) => seen.push([player, event.type])
  startRound(a, send)
  t.mock.timers.tick(60000)
  startRound(b, send)
  t.mock.timers.tick(60000)
  assert.deepEqual(seen, [
    [a, 'mission-start'],
    [b, 'mission-start'],
    [a, 'mission-expired'],
  ])
  assert(!finishRound(a))
  startRound(a, send)
  assert(finishRound(b))
  assert(!finishRound(a))
  startRound(b, send)
  t.mock.timers.tick(120000)
  assert.equal(seen.length, 4)
  assert(matches('WAIT... what!', 'wait, what?'))
  assert(!matches('tomatoes', 'tomato'))
  endMissions(room)
})
import { countryFor, dockerGateway, limitKey } from './country.js'
test('country lookup ignores untrusted headers and handles unknown addresses', () => {
  const req = (ip) => ({
    socket: { remoteAddress: ip },
    headers: { 'x-real-ip': '8.8.8.8' },
  })
  for (const address of [
    '127.0.0.1',
    '::1',
    '10.1.2.3',
    '192.168.2.1',
    '::ffff:127.0.0.1',
  ])
    assert.equal(countryFor(req(address), ''), null)
  assert.equal(countryFor(req('::ffff:81.2.69.142'), ''), 'GB')
  assert.equal(countryFor(req('81.2.69.142'), '', true), null)
  assert.equal(countryFor(req('81.2.69.142'), '127.0.0.1', true), null)
  assert.equal(countryFor(req('127.0.0.1'), '127.0.0.1'), 'US')
  assert.equal(countryFor(req('127.0.0.1'), '192.168.1.2'), null)
})

test(
  'production origin, health checks and retired audio endpoint',
  { timeout: 5000 },
  async (t) => {
    const origin = 'https://localhost'
    const server = spawn(process.execPath, ['server.js'], {
      env: {
        ...process.env,
        HOST: '127.0.0.1',
        PORT: 0,
        NODE_ENV: 'production',
        PUBLIC_ORIGIN: origin,
        TRUSTED_PROXY_IP: '',
      },
    })
    t.after(() => server.kill())
    const port = String((await once(server.stdout, 'data'))[0])
      .trim()
      .split(' ')
      .pop()
    const base = 'http://127.0.0.1:' + port
    const health = await fetch(base + '/healthz')
    assert.equal(health.status, 200)
    assert.equal(await health.text(), 'ok')
    assert.equal((await fetch(base)).status, 403)
    const { get } = await import('node:http')
    async function proxy(path) {
      const request = get(base + path, { headers: { Host: 'localhost' } })
      const [response] = await once(request, 'response')
      response.resume()
      return response
    }
    const home = await proxy('/')
    assert.equal(home.statusCode, 200)
    assert.match(home.headers['permissions-policy'], /microphone=\(\)/)
    assert.match(home.headers['content-security-policy'], /wss:\/\/localhost/)
    assert.match(home.headers['strict-transport-security'], /max-age=/)
    for (const path of [
      '/voice.js',
      '/.env',
      '/server.js',
      '/dbip-country-lite.mmdb.gz',
    ])
      assert.equal((await proxy(path)).statusCode, 404)
    const ws = new WebSocket('ws://127.0.0.1:' + port, {
      origin,
      headers: { Host: 'localhost' },
    })
    t.after(() => ws.terminate())
    await once(ws, 'open')
    const [sender] = await pair(crypto.randomUUID())
    await assert.rejects(
      sender.seal('voice', { samples: new ArrayBuffer(3200) }),
    )
  },
)

test('ServerOS accepts one Caddy address only from the Docker gateway', () => {
  const route = 'eth0 00000000 010012AC 0003 0 0 0 00000000'
  const proxy = dockerGateway(route)
  assert.equal(proxy, '172.18.0.1')
  assert.equal(dockerGateway(route + '\n' + route), null)
  assert.equal(dockerGateway(route.replace('010012AC', '08080808')), null)
  assert.equal(dockerGateway(''), null)
  const req = {
    socket: {remoteAddress: proxy},
    headers: {'x-real-ip': '8.8.8.8', 'x-forwarded-for': '81.2.69.142'},
  }
  assert.equal(countryFor(req, proxy, true, true), 'GB')
  assert.equal(countryFor(req, null, true, true), null)
  assert.equal(countryFor(req, '172.18.0.2', true, true), null)
  req.headers['x-forwarded-for'] = '81.2.69.142, 8.8.8.8'
  assert.equal(countryFor(req, proxy, true, true), null)
  delete req.headers['x-forwarded-for']
  assert.equal(countryFor(req, proxy, true, true), null)
})

import { createPool } from './pool.js'
test('online totals are batched during bursts, skip unchanged broadcasts, and reflect disconnects', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const pool = createPool()
  const totals = []
  const clients = Array.from({length: 500}, () => pool.connect({
    readyState: 1, bufferedAmount: 0,
    send: (data) => totals.push(JSON.parse(data).count),
  }))
  assert.equal(totals.length, 0)
  t.mock.timers.tick(2000)
  assert.deepEqual(totals, Array(500).fill(500))
  totals.length = 0
  // One leaves and one joins before the next tick: net count stays 500.
  clients[0].close()
  const joinerTotals = []
  pool.connect({
    readyState: 1, bufferedAmount: 0,
    send: (data) => joinerTotals.push(JSON.parse(data).count),
  })
  t.mock.timers.tick(2000)
  assert.deepEqual(totals, [])
  assert.deepEqual(joinerTotals, [500])
  totals.length = 0
  clients.slice(1).forEach(client => client.close())
  t.mock.timers.tick(2000)
  assert.deepEqual(totals, [])
  assert.deepEqual(joinerTotals, [500, 1])
})

test('MAX_ONLINE returns 503, MAX_PER_IP returns 429, and SIGTERM closes gracefully', { timeout: 6000 }, async t => {
  const server = spawn(process.execPath, ['server.js'], {
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PUBLIC_ORIGIN: '',
      HOST: '127.0.0.1',
      PORT: 0,
      TRUSTED_PROXY_IP: '127.0.0.1',
      MAX_ONLINE: '3',
      MAX_PER_IP: '2',
    },
  })
  t.after(() => server.kill('SIGKILL'))
  const port = String((await once(server.stdout, 'data'))[0]).trim().split(' ').pop()
  const origin = 'http://127.0.0.1:' + port
  const open = async (ip) => {
    const ws = new WebSocket('ws://127.0.0.1:' + port, { origin, headers: { 'X-Real-IP': ip } })
    await once(ws, 'open')
    return ws
  }
  const rejectStatus = async (ip) => {
    const ws = new WebSocket('ws://127.0.0.1:' + port, { origin, headers: { 'X-Real-IP': ip } })
    const [, res] = await once(ws, 'unexpected-response')
    res.resume()
    return res.statusCode
  }
  const a1 = await open('8.8.8.8')
  const a2 = await open('8.8.8.8')
  assert.equal(await rejectStatus('8.8.8.8'), 429)
  const b1 = await open('81.2.69.142')
  assert.equal(await rejectStatus('1.1.1.1'), 503)
  const closed = once(a1, 'close')
  const exited = once(server, 'exit')
  server.kill('SIGTERM')
  const [code] = await closed
  assert.equal(code, 1001)
  const [exitCode] = await exited
  assert.equal(exitCode, 0)
  a2.terminate()
  b1.terminate()
})

test('missed heartbeats only disconnect the unresponsive client', { timeout: 6000 }, async t => {
  // Accelerate the heartbeat only in this child process.
  const server = spawn(process.execPath, ['--input-type=module', '-e', `
    const interval = globalThis.setInterval
    globalThis.setInterval = (fn, ms) => interval(fn, ms === 15000 ? 200 : ms)
    await import('./server.js')
  `], { env: { ...process.env, NODE_ENV: 'test', PUBLIC_ORIGIN: '', HOST: '127.0.0.1', PORT: 0 } })
  t.after(() => server.kill())
  const port = String((await once(server.stdout, 'data'))[0]).trim().split(' ').pop()
  const origin = 'http://127.0.0.1:' + port
  const socket = autoPong => new WebSocket('ws://127.0.0.1:' + port, { origin, autoPong })
  const live = socket(true), stale = socket(false)
  t.after(() => { live.terminate(); stale.terminate() })
  await Promise.all([once(live, 'open'), once(stale, 'open')])
  await once(stale, 'close')
  assert.equal((await fetch(origin + '/healthz')).status, 200)
  const reply = once(live, 'pong')
  live.ping()
  await reply
})

test('Pages proxy needs an HTTPS BACKEND_ORIGIN', async (t) => {
  const { onRequest } = await import('./pages/functions/[[path]].js')
  const seen = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    seen.push(url)
    return new Response('ok')
  })
  const probe = (BACKEND_ORIGIN) =>
    onRequest({
      request: new Request('https://chat.example.com/healthz'),
      env: { BACKEND_ORIGIN },
    })
  assert.equal((await probe(undefined)).status, 502)
  assert.equal((await probe('http://relay.example.com')).status, 502)
  assert.deepEqual(seen, [])
  assert.equal((await probe('https://relay.example.com/')).status, 200)
  assert.deepEqual(seen, ['https://relay.example.com/healthz'])
})

test('Pages proxy sends the visitor address only with a relay key', async (t) => {
  const { onRequest } = await import('./pages/functions/[[path]].js')
  let sent
  t.mock.method(globalThis, 'fetch', async (url, { headers }) => {
    sent = headers
    return new Response('', { status: 429 })
  })
  const open = (RELAY_KEY) =>
    onRequest({
      request: new Request('https://chat.example.com/', {
        headers: {
          Upgrade: 'websocket',
          Origin: 'https://chat.example.com',
          'CF-Connecting-IP': '8.8.8.8',
          'X-Psst-IP': '1.1.1.1',
        },
      }),
      env: { BACKEND_ORIGIN: 'https://relay.example.com', RELAY_KEY },
    })
  assert.equal((await open('k')).status, 429)
  assert.equal(sent['X-Psst-IP'], '8.8.8.8')
  assert.equal(sent['X-Psst-Key'], 'k')
  await open(undefined)
  assert.equal('X-Psst-IP' in sent, false)
})

test('relay key limits each visitor and refuses direct sockets', { timeout: 6000 }, async (t) => {
  assert.equal(limitKey('2001:db8:0:1::5'), limitKey('2001:0db8::1:ffff:0:0:9'))
  assert.notEqual(limitKey('2001:db8:0:1::5'), limitKey('2001:db8:0:2::5'))
  assert.equal(limitKey('8.8.8.8'), '8.8.8.8')
  assert.equal(limitKey(null), null)
  const key = 'k'.repeat(32)
  const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, NODE_ENV: 'test', PUBLIC_ORIGIN: '', HOST: '127.0.0.1', PORT: 0, RELAY_KEY: key, MAX_PER_IP: '2' },
  })
  t.after(() => server.kill())
  const port = String((await once(server.stdout, 'data'))[0]).trim().split(' ').pop()
  const open = (headers) =>
    new Promise((resolve) => {
      const ws = new WebSocket('ws://127.0.0.1:' + port, { origin: 'http://127.0.0.1:' + port, headers })
      t.after(() => ws.terminate())
      ws.on('error', () => {})
      ws.on('open', () => resolve(101))
      ws.on('unexpected-response', (_, res) => resolve(res.statusCode))
    })
  const via = (ip) => open({ 'X-Psst-Key': key, 'X-Psst-IP': ip })
  assert.equal(await open({}), 403)
  assert.equal(await open({ 'X-Psst-Key': 'wrong', 'X-Psst-IP': '8.8.8.8' }), 403)
  assert.equal(await via(''), 403)
  assert.equal(await via('8.8.8.8'), 101)
  assert.equal(await via('8.8.8.8'), 101)
  assert.equal(await via('8.8.8.8'), 429)
  assert.equal(await via('1.1.1.1'), 101)
  assert.equal(await via('2001:db8::1'), 101)
  assert.equal(await via('2001:db8::2'), 101)
  assert.equal(await via('2001:db8::3'), 429)
})
