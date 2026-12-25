import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  lstatSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
const dir = 'dist'
const files = new Map(
  [
    'index.html',
    'favicon.svg',
    'og.png',
    'app.js',
    'i18n.js',
    'extras.js',
    'options.js',
    'secure.js',
    'style.css',
    'notices.txt',
  ].map((name) => [name, 'public/' + name]),
)
files.set('chess.js', 'node_modules/chess.js/dist/esm/chess.js')
files.set(
  'dm.woff2',
  'node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
)
mkdirSync(dir, { recursive: true })
if (!lstatSync(dir).isDirectory())
  throw Error('Expected a local dist directory')
for (const existing of readdirSync(dir, { withFileTypes: true })) {
  if (!files.has(existing.name) || !existing.isFile())
    throw Error('Unexpected asset in dist. Review before deploying.')
}
for (const [name, src] of files) {
  if (name === 'index.html') {
    const html = readFileSync(src, 'utf8').replace(
      /<a href="https:\/\/db-ip.com\/"[^]*?<\/a\s*>/,
      '<span>Country estimates are supplied by Cloudflare.</span>',
    )
    writeFileSync(dir + '/' + name, html)
  } else copyFileSync(src, dir + '/' + name)
}
