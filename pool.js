import { startRound, finishRound, endMissions } from './missions.js'
import { kinds } from './public/secure.js'
const decoder = new TextDecoder()
export function createPool() {
  const queue = new Set(),
    online = new Set()
  function send(s, data) {
    if (s.readyState !== 1) return
    if (s.bufferedAmount > 1048576) return s.terminate()
    s.send(typeof data === 'string' || data instanceof Uint8Array ? data : JSON.stringify(data))
  }
  // One broadcast per burst. Keep the timer fixed so steady churn can't starve it.
  // Skip redundant full broadcasts when net online count hasn't changed, while
  // still sending the initial count to newly joined sockets.
  let countTimer,
    lastCount = -1
  const needCount = new Set()
  function count() {
    if (countTimer) return
    countTimer = setTimeout(() => {
      countTimer = null
      const size = online.size
      const update = JSON.stringify({ type: 'online', count: size })
      if (size !== lastCount) {
        lastCount = size
        needCount.clear()
        for (const s of online) send(s, update)
      } else {
        for (const s of needCount) {
          if (online.has(s)) send(s, update)
        }
        needCount.clear()
      }
    }, 2000)
  }
  function enqueue(s, reason) {
    if (!online.has(s) || queue.has(s)) return
    send(s, { type: 'waiting', reason })
    for (const p of queue) {
      if (
        p.id === s.id ||
        p.last === s.id ||
        s.last === p.id ||
        p.readyState !== 1
      )
        continue
      queue.delete(p)
      const room = { id: crypto.randomUUID() }
      room.setup = setTimeout(() => {
        if (s.room === room) {
          s.terminate()
          p.terminate()
        }
      }, 15000)
      for (const [a, b] of [
        [s, p],
        [p, s],
      ]) {
        a.seq = 0
        a.hasKey = false
        a.confirmed = false
        a.peer = b
        a.last = b.id
        a.room = room
        send(a, { type: 'paired', room: room.id, white: a === p })
      }
      return
    }
    queue.add(s)
  }
  function leave(s, again) {
    queue.delete(s)
    const p = s.peer
    if (p) {
      clearTimeout(s.room.setup)
      endMissions(s.room)
      s.peer = p.peer = s.room = p.room = null
      enqueue(p, 'Stranger disconnected')
    }
    if (again) enqueue(s)
  }
  function remove(s) {
    needCount.delete(s)
    if (!online.delete(s)) return
    leave(s, false)
    count()
  }
  function relay(s, m) {
    const r = s.room
    switch (m.type) {
      case 'key':
        if (
          s.hasKey ||
          typeof m.key !== 'string' ||
          !/^B[A-Za-z0-9+/]{86}=$/.test(m.key)
        )
          return
        s.hasKey = true
        send(s.peer, { type: 'key', key: m.key, room: r.id })
        return
      case 'mission-play':
        return startRound(s, send)
      case 'country-request':
        if (r.exchange) return
        r.exchange = { requester: s.id }
        return { type: 'country-request' }
      case 'country-accept':
        if (r.exchange?.requester !== s.peer.id) return
        if (!s.country || !s.peer.country) {
          r.exchange = 'unavailable'
          return { type: 'country-unavailable' }
        }
        send(s, { type: 'country-revealed', room: r.id, code: s.peer.country })
        send(s.peer, { type: 'country-revealed', room: r.id, code: s.country })
        r.exchange = 'complete'
        return
      case 'country-cancel':
      case 'country-decline':
        if (!r.exchange?.requester) return
        if ((m.type === 'country-cancel') !== (s.id === r.exchange.requester))
          return
        r.exchange = m.type === 'country-decline' ? 'declined' : null
        return { type: m.type }
      case 'draw':
      case 'chess':
        if (r.mode) return
        r.mode = m.type
        return { type: m.type }
      case 'clear':
        if (r.mode === 'draw') return { type: 'clear' }
        return
      case 'end':
        if (!r.mode) return
        r.mode = null
        return { type: 'end' }
    }
  }
  function encrypted(s, buf) {
    const r = s.room
    if (
      !r ||
      !s.peer ||
      buf.length < 58 ||
      decoder.decode(buf.subarray(0, 36)) !== r.id
    )
      return
    const kind = kinds[buf[36]],
      seq = new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(
        37,
      )
    if (!kind || seq <= s.seq || !s.hasKey || !s.peer.hasKey) return
    if (kind !== 'file' && buf.length > 32768) return
    if (kind === 'confirm') {
      if (s.confirmed || buf.length !== 313) return
      s.confirmed = true
      if (s.peer.confirmed) clearTimeout(r.setup)
    } else if (!s.confirmed || !s.peer.confirmed) return
    s.seq = seq
    if (kind === 'media') {
      if (r.mode) return
      r.mode = 'media'
    }
    if (kind === 'move' && r.mode !== 'chess') return
    if (kind === 'stroke' && r.mode !== 'draw') return
    if (kind === 'sync' && r.mode !== 'media') return
    if (kind === 'win' && !finishRound(s)) return
    if (kind === 'msg') r.upload = null
    if (kind === 'file') {
      if (r.upload === s.id) return send(s, { type: 'turn', room: r.id })
      r.upload = s.id
    }
    send(s.peer, buf)
    if (!['confirm', 'typing', 'stroke', 'sync'].includes(kind)) {
      const echo = new Uint8Array(buf)
      echo[36] |= 128
      send(s, echo)
    }
  }
  function connect(s, country) {
    s.country = country
    s.id = crypto.randomUUID()
    s.alive = true
    online.add(s)
    needCount.add(s)
    count()
    let recent = [],
      controls = []
    function message(buf, binary) {
      if (buf.length > 524288) return s.terminate()
      if (!online.has(s)) return
      const now = Date.now()
      // A skip must still work when the chat budget is exhausted.
      if (!binary && buf.length < 256) {
        let control
        try {
          control = JSON.parse(decoder.decode(buf))
        } catch {
          return
        }
        if (['cancel', 'next', 'quit'].includes(control?.type)) {
          controls = controls.filter((t) => now - t < 1000)
          if (controls.length >= 5) return s.terminate()
          controls.push(now)
          if (control.type === 'cancel' && !s.peer) {
            queue.delete(s)
            return send(s, { type: 'idle' })
          }
          if (s.peer && s.room.id === control.room) {
            leave(s, control.type === 'next')
            if (control.type === 'quit') send(s, { type: 'idle' })
          }
          return
        }
      }
      recent = recent.filter((t) => now - t < 1000)
      if (recent.length >= 5) return send(s, { type: 'slow' })
      recent.push(now)
      if (binary) return encrypted(s, buf)
      if (buf.length > 512) return
      let m
      try {
        m = JSON.parse(decoder.decode(buf))
      } catch {
        return
      }
      if (!m || typeof m.type !== 'string') return
      if (m.type === 'join' && !s.peer && !queue.has(s)) {
        return enqueue(s)
      }
      if (!s.peer || s.room.id !== m.room) return
      if (m.type !== 'key' && (!s.confirmed || !s.peer.confirmed)) return
      const event = relay(s, m)
      if (!event) return
      event.room = s.room.id
      send(s.peer, event)
      send(s, { ...event, mine: true })
    }
    return { message, close: () => remove(s) }
  }
  return { connect, online }
}
