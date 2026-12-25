import { DurableObject } from 'cloudflare:workers'
import { createPool } from './pool.js'
import { securityHeaders } from './headers.js'

const encoder = new TextEncoder()
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (!local && url.protocol !== 'https:')
      return new Response('HTTPS required', { status: 403 })
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return new Response(null, { status: 405 })
    if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket') {
      if (
        url.pathname !== '/' ||
        url.search ||
        request.headers.get('Origin') !== url.origin
      )
        return new Response(null, { status: 403 })
      // Rebuild the internal request. Never trust a client-provided country header.
      const headers = new Headers({ Upgrade: 'websocket' })
      const country = local ? null : request.cf?.country
      if (
        typeof country === 'string' &&
        /^[A-Z]{2}$/.test(country) &&
        country !== 'XX'
      )
        headers.set('X-Psst-Country', country)
      return env.POOL.getByName('global').fetch('https://pool.internal/', {
        headers,
      })
    }
    if (url.pathname === '/healthz')
      return new Response('ok', { headers: { 'Cache-Control': 'no-store' } })
    const asset = await env.ASSETS.fetch(request)
    const response = new Response(asset.body, asset)
    for (const [key, value] of Object.entries(securityHeaders(url.origin)))
      response.headers.set(key, value)
    if (!local)
      response.headers.set('Strict-Transport-Security', 'max-age=31536000')
    return response
  },
}

// One in-memory pool. No storage API, attachments or message history.
export class ChatPool extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.pool = createPool()
    this.heartbeat = null
  }
  fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket')
      return new Response(null, { status: 426 })
    if (this.pool.online.size >= 500) return new Response(null, { status: 503 })
    const [client, ws] = Object.values(new WebSocketPair())
    ws.binaryType = 'arraybuffer'
    ws.accept()
    const socket = {
      get readyState() {
        return ws.readyState
      },
      get bufferedAmount() {
        return ws.bufferedAmount || 0
      },
      send(data) {
        try {
          ws.send(data)
        } catch {
          queueMicrotask(() => socket.terminate())
        }
      },
      terminate() {
        try {
          ws.close(1000)
        } catch {}
        cleanup()
      },
    }
    const connection = this.pool.connect(
      socket,
      request.headers.get('X-Psst-Country'),
    )
    const cleanup = () => {
      connection.close()
      if (!this.pool.online.size) {
        clearInterval(this.heartbeat)
        this.heartbeat = null
      }
    }
    ws.addEventListener('close', () => socket.terminate())
    ws.addEventListener('error', () => socket.terminate())
    ws.addEventListener('message', ({ data }) => {
      if (data === 'pong') {
        socket.alive = true
        return
      }
      const binary = typeof data !== 'string'
      if ((binary ? data.byteLength : data.length) > (binary ? 524288 : 512))
        return socket.terminate()
      connection.message(
        binary ? new Uint8Array(data) : encoder.encode(data),
        binary,
      )
    })
    if (!this.heartbeat)
      this.heartbeat = setInterval(() => {
        for (const s of this.pool.online) {
          if (!s.alive) s.terminate()
          else {
            s.alive = false
            s.send('ping')
          }
        }
      }, 30000)
    return new Response(null, { status: 101, webSocket: client })
  }
}
