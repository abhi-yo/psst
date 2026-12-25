import { createPool } from './pool.js'
import { clientIP, countryOf, dockerGateway, limitKey } from './country.js'
import { securityHeaders } from './headers.js'
import http from 'node:http'
import { isIP } from 'node:net'
import { createHash, timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
const { connect, online } = createPool()
import { WebSocketServer } from 'ws'

const files = new Map()
for (const [url, path, type] of [
  ['/notices.txt', 'public/notices.txt', 'text/plain; charset=utf-8'],
  ['/', 'public/index.html', 'text/html'],
  ['/favicon.svg', 'public/favicon.svg', 'image/svg+xml'],
  ['/og.png', 'public/og.png', 'image/png'],
  ['/style.css', 'public/style.css', 'text/css'],
  ['/options.js', 'public/options.js', 'text/javascript'],
  ['/secure.js', 'public/secure.js', 'text/javascript'],
  ['/app.js', 'public/app.js', 'text/javascript'],
  ['/i18n.js', 'public/i18n.js', 'text/javascript'],
  ['/extras.js', 'public/extras.js', 'text/javascript'],
  ['/chess.js', 'node_modules/chess.js/dist/esm/chess.js', 'text/javascript'],
  [
    '/dm.woff2',
    'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
    'font/woff2',
  ],
])
  files.set(url, [readFileSync(new URL(path, import.meta.url)), type])
const origin = process.env.PUBLIC_ORIGIN
const caddy = process.env.SERVEROS_CADDY === '1'
let proxy = process.env.TRUSTED_PROXY_IP
if (caddy) {
  proxy = null
  try {
    proxy = dockerGateway(readFileSync('/proc/net/route', 'utf8'))
  } catch {
    // Keep chat available if the container has no readable route table.
  }
  if (!proxy) console.warn('Country reveal unavailable: no unique private gateway')
}
if (process.env.NODE_ENV === 'production' && !origin)
  throw Error(
    'Production requires PUBLIC_ORIGIN, such as https://chat.example.com',
  )
if (process.env.TRUSTED_PROXY_IP && !isIP(process.env.TRUSTED_PROXY_IP))
  throw Error('TRUSTED_PROXY_IP must be an exact IP address')
if (
  origin &&
  (!origin.startsWith('https://') || new URL(origin).origin !== origin)
)
  throw Error('Set PUBLIC_ORIGIN to the exact HTTPS origin')
function allowedOrigin(req) {
  if (origin) return req.headers.host === new URL(origin).host ? origin : null
  const host = req.headers.host
  return /^(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?$/.test(host)
    ? 'http://' + host
    : null
}
const server = http.createServer((req, res) => {
  // Load balancers may probe using an internal hostname.
  if (req.url === '/healthz' && ['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Cache-Control': 'no-store',
    })
    return res.end('ok')
  }
  const base = allowedOrigin(req)
  if (!base || !['GET', 'HEAD'].includes(req.method))
    return res.writeHead(403).end()
  if (origin) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
  const file = files.get(req.url.split('?')[0])
  if (!file) return res.writeHead(404).end()
  res.writeHead(200, {
    'Content-Type': file[1],
    ...securityHeaders(base),
  })
  res.end(file[0])
})
const port = Number(process.env.PORT ?? 3000)
if (!Number.isInteger(port) || port < 0 || port > 65535)
  throw Error('PORT must be an integer between 0 and 65535')
const maxOnline = Number(process.env.MAX_ONLINE ?? 500)
if (!Number.isInteger(maxOnline) || maxOnline < 2)
  throw Error('MAX_ONLINE must be an integer >= 2')
const maxPerIp = Number(process.env.MAX_PER_IP ?? 20)
if (!Number.isInteger(maxPerIp) || maxPerIp < 0)
  throw Error('MAX_PER_IP must be a non-negative integer')
// Shared with the Pages proxy. When set, chat sockets must carry it, and only
// then is the visitor address the proxy reports trusted.
const relayKey = process.env.RELAY_KEY
if (relayKey !== undefined && relayKey.length < 32)
  throw Error('RELAY_KEY must be at least 32 characters')
const digest = (value) => createHash('sha256').update(value).digest()
const fromRelay = (req) =>
  timingSafeEqual(digest(req.headers['x-psst-key'] ?? ''), digest(relayKey))
const visitorIP = (req) => {
  if (!relayKey) return clientIP(req, proxy, !!origin, caddy)
  const ip = req.headers['x-psst-ip']
  return isIP(ip) ? ip : null
}
const ipCounts = new Map()
const trackIp = (ip, delta) => {
  if (!ip) return
  const next = (ipCounts.get(ip) || 0) + delta
  if (next <= 0) ipCounts.delete(ip)
  else ipCounts.set(ip, next)
}
const sockets = new WebSocketServer({
  server,
  maxPayload: 524288,
  perMessageDeflate: false,
  verifyClient: ({ origin: reqOrigin, req }, cb) => {
    if (!reqOrigin || reqOrigin !== allowedOrigin(req) || req.url !== '/')
      return cb(false, 403, 'Forbidden')
    if (relayKey && (!fromRelay(req) || !visitorIP(req)))
      return cb(false, 403, 'Forbidden')
    if (online.size >= maxOnline) return cb(false, 503, 'Server full')
    if (maxPerIp > 0) {
      const ip = limitKey(visitorIP(req))
      if (ip && (ipCounts.get(ip) || 0) >= maxPerIp)
        return cb(false, 429, 'Too many connections')
    }
    cb(true)
  },
})
sockets.on('connection', (s, req) => {
  const address = visitorIP(req)
  const ip = limitKey(address)
  if (online.size >= maxOnline || (maxPerIp > 0 && ip && (ipCounts.get(ip) || 0) >= maxPerIp)) {
    return s.close(1013, 'Try again later')
  }
  trackIp(ip, 1)
  const client = connect(s, countryOf(address))
  s.on('pong', () => {
    s.alive = true
  })
  s.on('message', client.message)
  s.on('close', () => {
    trackIp(ip, -1)
    client.close()
  })
  s.on('error', () => s.terminate())
})
const timer = setInterval(() => {
  for (const s of online) {
    if (s.readyState !== 1) continue
    if (!s.alive) {
      // The close listener removes this socket and requeues its peer.
      s.terminate()
    } else {
      s.alive = false
      s.ping()
    }
  }
}, 15000)
server.on('close', () => clearInterval(timer))
let closing = false
function shutdown() {
  if (closing) return
  closing = true
  clearInterval(timer)
  for (const s of online) {
    try {
      s.close(1001, 'Server restarting')
    } catch {
      s.terminate()
    }
  }
  sockets.close()
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 5000).unref()
}
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
server.listen(
  port,
  process.env.HOST || '127.0.0.1',
  () => console.log('Listening on port', server.address().port),
)
