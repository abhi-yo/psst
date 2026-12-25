import { securityHeaders } from '../../headers.js'

// Set as a Pages secret so the relay address stays out of the repo.
function backendOrigin(value) {
  try {
    const { protocol, origin } = new URL(value)
    return protocol === 'https:' ? origin : null
  } catch {
    return null
  }
}

export async function onRequest({ request, env }) {
  const url = new URL(request.url)
  const backend = backendOrigin(env.BACKEND_ORIGIN)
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
    if (!backend) return new Response('Upstream unavailable', { status: 502 })
    let upstream
    try {
      upstream = await fetch(backend + '/', {
        headers: {
          Upgrade: 'websocket',
          Origin: backend,
          // Lets the relay limit connections per visitor, not per Cloudflare edge.
          ...(env.RELAY_KEY && {
            'X-Psst-Key': env.RELAY_KEY,
            'X-Psst-IP': request.headers.get('CF-Connecting-IP') ?? '',
          }),
        },
      })
    } catch {
      return new Response('Upstream unavailable', { status: 502 })
    }
    const upstreamWs = upstream.webSocket
    if (upstream.status !== 101 || !upstreamWs)
      return new Response('Upstream unavailable', {
        status: [429, 503].includes(upstream.status) ? upstream.status : 502,
      })
    upstreamWs.accept()
    const [client, server] = Object.values(new WebSocketPair())
    server.accept()
    const pipe = (from, to) => {
      from.addEventListener('message', ({ data }) => {
        try {
          if (to.readyState === WebSocket.OPEN) to.send(data)
        } catch {
          try {
            to.close(1011)
          } catch {}
        }
      })
      from.addEventListener('close', (e) => {
        try {
          to.close(
            e.code >= 1000 && e.code <= 4999 && e.code !== 1005 && e.code !== 1006
              ? e.code
              : 1000,
          )
        } catch {}
      })
      from.addEventListener('error', () => {
        try {
          to.close(1011)
        } catch {}
      })
    }
    pipe(server, upstreamWs)
    pipe(upstreamWs, server)
    return new Response(null, { status: 101, webSocket: client })
  }
  if (url.pathname === '/healthz') {
    try {
      if (!backend) throw Error('BACKEND_ORIGIN is not set')
      const res = await fetch(backend + '/healthz', {
        cf: { cacheTtl: 0 },
      })
      return new Response(await res.text(), {
        status: res.status,
        headers: {
          'Content-Type': 'text/plain',
          'Cache-Control': 'no-store',
        },
      })
    } catch {
      return new Response('unavailable', {
        status: 502,
        headers: {
          'Content-Type': 'text/plain',
          'Cache-Control': 'no-store',
        },
      })
    }
  }
  const asset = await env.ASSETS.fetch(request)
  const response = new Response(asset.body, asset)
  for (const [key, value] of Object.entries(
    securityHeaders(url.origin, { analytics: true }),
  ))
    response.headers.set(key, value)
  if (!local)
    response.headers.set('Strict-Transport-Security', 'max-age=31536000')
  return response
}
