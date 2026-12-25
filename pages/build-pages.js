import {
  cpSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { securityHeaders } from '../headers.js'

const ORIGIN = 'https://psssst.pages.dev'
const out = 'pages/out'

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
cpSync('dist', out, { recursive: true })
// This relay uses DB-IP, so keep the credit that the Workers build replaces.
cpSync('public/index.html', out + '/index.html')

// Apply security headers to static assets at the CDN edge so CSS/JS/font
// requests bypass the Pages Function completely.
const headers = {
  ...securityHeaders(ORIGIN, { analytics: true }),
  'Strict-Transport-Security': 'max-age=31536000',
}
const headerBlock = [
  '/*',
  ...Object.entries(headers).map(([k, v]) => `  ${k}: ${v}`),
  '',
].join('\n')
writeFileSync(out + '/_headers', headerBlock)

// Only invoke the Pages Function for HTML/WebSocket entrypoints and /healthz.
writeFileSync(
  out + '/_routes.json',
  JSON.stringify(
    {
      version: 1,
      include: ['/', '/index.html', '/healthz'],
      exclude: [],
    },
    null,
    2,
  ) + '\n',
)
