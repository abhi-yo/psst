import { isIP } from 'node:net'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Reader } from 'mmdb-lib'

const db = new Reader(
  gunzipSync(
    readFileSync(new URL('./dbip-country-lite.mmdb.gz', import.meta.url)),
  ),
)
const normalize = (ip) =>
  typeof ip === 'string' ? ip.replace(/^::ffff:(?=\d+\.)/i, '') : ''

// ServerOS publishes the backend on host loopback. Caddy reaches the container
// via its Docker gateway. Trust a single private IPv4 default gateway only.
export function dockerGateway(routes) {
  const matches = routes.trim().split('\n').map(line => line.trim().split(/\s+/))
    .filter(([, dest, , flags]) => dest === '00000000' && (parseInt(flags, 16) & 3) === 3)
  if (matches.length !== 1) return null
  const hex = matches[0][2]
  if (!/^[0-9a-f]{8}$/i.test(hex)) return null
  const ip = Buffer.from(hex, 'hex').reverse().join('.')
  return /^(10|172\.(1[6-9]|2[0-9]|3[01])|192\.168)\./.test(ip) ? ip : null
}

export function clientIP(req, proxy, requireProxy = false, caddy = false) {
  const remote = normalize(req.socket.remoteAddress)
  if ((requireProxy || caddy) && (!proxy || remote !== normalize(proxy)))
    return null
  // Only a configured reverse proxy may supply the original client address.
  const address =
    proxy && remote === normalize(proxy)
      ? normalize(req.headers[caddy ? 'x-forwarded-for' : 'x-real-ip'])
      : remote
  return isIP(address) ? address : null
}

// One person usually controls a whole IPv6 /64, so count it as one address.
export function limitKey(ip) {
  if (isIP(ip) !== 6) return ip
  const [head, tail] = ip.split('::').map((part) => part.split(':').filter(Boolean))
  const groups = tail
    ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail]
    : head
  return groups.slice(0, 4).map((group) => parseInt(group, 16).toString(16)).join(':')
}

export function countryFor(req, proxy, requireProxy = false, caddy = false) {
  return countryOf(clientIP(req, proxy, requireProxy, caddy))
}

export function countryOf(address) {
  if (!address) return null
  const code = db.get(address)?.country?.iso_code
  return /^[A-Z]{2}$/.test(code) && !['ZZ', 'XX'].includes(code) ? code : null
}
