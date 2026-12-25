<div align="center">
  <img src="./public/favicon.svg" alt="Psst logo" width="48" height="48" />
  <h1>Psst</h1>
  <p>Ephemeral, end-to-end encrypted 1-on-1 chat with strangers.<br />No accounts, no names, no history, no database.</p>
  <p>
    <a href="https://psssst.pages.dev"><img src="https://img.shields.io/badge/live-psssst.pages.dev-705bd7?style=flat-square" alt="Live" /></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/node-%E2%89%A522-339933?style=flat-square" alt="Node.js 22+" /></a>
    <img src="https://img.shields.io/badge/E2EE-P--256_%2B_AES--256--GCM-16a34a?style=flat-square" alt="E2EE" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-64748b?style=flat-square" alt="AGPL-3.0 License" /></a>
  </p>
  <p>
    <a href="https://psssst.pages.dev">Live</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="#deployment">Deployment</a> ·
    <a href="#architecture">Architecture</a> ·
    <a href="#security--privacy">Security</a> ·
    <a href="./CONTRIBUTING.md">Contributing</a>
  </p>
</div>

---

> **Not audited.** Psst has not undergone an independent security audit. Read [Security & Privacy](#security--privacy) before running it publicly.

## What It Does

- **E2E encrypted chat:** Fresh ephemeral P-256 ECDH keys per room with HKDF-SHA-256 and directional AES-256-GCM. No plaintext fallback.
- **Zero storage:** No accounts, cookies, browser storage, database, message logs, or IP logs. Leaving clears transcript, draft, keys, and object URLs. *(Optional `pages/` deployment permits cookieless Cloudflare Web Analytics.)*
- **Photos:** Resized on-canvas to JPEG (≤ 512 KiB encrypted frame) in the sender's browser. Incoming photos stay behind a tap-to-reveal button.
- **Activities (`+`):** Shared 900×600 drawing canvas, chess ([`chess.js`](https://github.com/jhlywa/chess.js)), synchronized playback for direct HTTPS audio/video URLs (opt-in per viewer), mutual IP-based country reveal, and optional 2-minute Secret Mission.
- **UI:** Emoji reactions (`❤️ 😂 👍 😮 😢 🔥`), typing indicators, 12 bundled languages (`public/i18n.js`), and automatic light/dark themes.
- **Hardening:** Strict CSP, HSTS, `Permissions-Policy` (camera, mic, geolocation, display-capture, payment disabled), `Referrer-Policy: no-referrer`, and `Cache-Control: private, no-store`.

## Quick Start

Requires **Node.js 22+** (`22.19+` for Cloudflare Workers builds).

```bash
git clone https://github.com/abhi-yo/psst.git
cd psst
npm ci
npm test
npm start
```

Open `http://127.0.0.1:3000` in two tabs to pair. Open a third tab to test **Next** (immediate rematches are blocked).

To test the Worker emulator:

```bash
npm run cf:check
npm run cf:dev
# Second terminal:
LOCAL_WORKER_TEST_PORT=8787 npm test
```

## Deployment

### ServerOS + Cloudflare Pages *(live setup)*

[`psssst.pages.dev`](https://psssst.pages.dev) serves static assets and Web Analytics from **Cloudflare Pages**, while **ServerOS** runs the Node.js relay behind host Caddy.

1. **ServerOS backend (`server.js`):**
   - Run one container from `main` on port `3000`, bound only to host loopback.
   - Set `NODE_ENV=production`, `HOST=0.0.0.0`, `PORT=3000`, `PUBLIC_ORIGIN` (exact HTTPS origin, no trailing slash), and `SERVEROS_CADDY=1`.
   - Optional: `MAX_ONLINE` (default `500`), `MAX_PER_IP` (default `20`; `0` disables).
   - Probe `GET /healthz` expecting HTTP `200`. No volumes needed.
   - Caddy must overwrite `X-Forwarded-For` with a single client IP. Psst trusts it only from the container's unique private IPv4 default gateway; missing or ambiguous addresses disable country reveal. Keep `SERVEROS_CADDY=1` off if untrusted processes can reach that gateway.

2. **Cloudflare Pages (`pages/`):**
   - `pages/build-pages.js` outputs `pages/out/` with `_headers` (adds only `static.cloudflareinsights.com` and `cloudflareinsights.com` to CSP) and `_routes.json` (static assets bypass Functions).
   - `pages/functions/[[path]].js` handles `/`, `/index.html`, and `/healthz`, verifies `Origin === url.origin`, and proxies WebSockets to ServerOS (`502`/`503` on upstream error/full).
   - Before the first deploy, store the relay's exact HTTPS origin as a secret (without it, chat returns `502`):
     ```bash
     cd pages && npx wrangler pages secret put BACKEND_ORIGIN --project-name=psssst
     npx wrangler pages secret put RELAY_KEY --project-name=psssst   # e.g. openssl rand -hex 32
     ```
   - Build & deploy (from the repo root):
     ```bash
     npm run build
     node pages/build-pages.js
     cd pages && npx wrangler pages deploy ./out --project-name=psssst --branch=main
     ```
   - Enable **Web Analytics** under **Workers & Pages → `psssst` → Metrics**, then redeploy once so Cloudflare injects the beacon.

> **Relay key:** Pages hides the visitor's address behind Cloudflare's shared IPs. Set the same `RELAY_KEY` on Pages and ServerOS so the relay gets the real address for connection limits and country reveal, and refuses chat sockets that skip Pages. Set it on Pages first. Without it, use `MAX_PER_IP=0`.

### Standalone Node.js

Run a single replica behind a TLS reverse proxy (pools are in-memory and not shared across replicas). Configure env vars in your host (see [`.env.example`](./.env.example); Node does not load `.env` automatically):

| Variable | Default | Purpose |
| --- | --- | --- |
| `NODE_ENV` | — | Set to `production` publicly (requires `PUBLIC_ORIGIN`). |
| `PUBLIC_ORIGIN` | — | Exact HTTPS origin without trailing slash. |
| `HOST` | `127.0.0.1` | Bind address (`0.0.0.0` only behind a restricted proxy/network). |
| `PORT` | `3000` | Port (`0..65535`). |
| `TRUSTED_PROXY_IP` | — | Exact proxy IP that overwrites `X-Real-IP`. |
| `SERVEROS_CADDY` | — | Set to `1` on ServerOS host Caddy setups (replaces `TRUSTED_PROXY_IP`). |
| `MAX_ONLINE` | `500` | Concurrent socket cap (returns HTTP `503` when full). |
| `MAX_PER_IP` | `20` | Concurrent sockets per trusted client IP (returns HTTP `429`; `0` disables). |
| `RELAY_KEY` | — | Shared secret (32+ characters) with the Pages proxy. Chat sockets without it get HTTP `403`. |

Probe `GET /healthz` (`200 ok`), preserve `Host` and `Origin`, forward WSS upgrades, block direct backend access, and disable request logging, payload tracing, and crash dumps across your hosting stack.

### Cloudflare Workers *(alternative, no VPS)*

Runs static assets (`./dist`) and a single in-memory `ChatPool` Durable Object in one Worker.

```bash
npm ci && npm test
npx wrangler login
npm run deploy
```

For Git deploys, connect the repo root containing `wrangler.jsonc` on Node `22.19+` with build `npm ci && npm test` and deploy `npm run deploy`. `new_sqlite_classes: ["ChatPool"]` is declared for Workers Free compatibility; the code never writes to storage. Open sockets keep the Durable Object active (500-socket cap) and count toward duration. See [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) and [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).

## Architecture

```mermaid
flowchart LR
    A["Browser A\n(Web Crypto)"] <-->|"HTTPS + WSS"| P["Cloudflare Pages\n(CDN + _headers + WS proxy)"]
    B["Browser B\n(Web Crypto)"] <-->|"HTTPS + WSS"| P
    P <-->|"WSS via Caddy"| N["ServerOS / Node.js\n(server.js + pool.js + DB-IP)"]
    W["Cloudflare Worker\n(worker.js + ChatPool DO)"] -. "reuses pool.js" .- N
```

**Limits & timers (`pool.js`, `server.js`, `worker.js`):**
- `500` concurrent connections default (`MAX_ONLINE` configurable on Node); `online` count batched every `2 s` and skipped when unchanged.
- `5` msg/sec rate limit (separate `5/sec` budget for `cancel`/`next`/`quit`).
- `150` messages/attachments kept in UI per chat; `2,000` char max message.
- `512 KiB` max encrypted frame (`32 KiB` non-file; `512 B` JSON control); `1 MiB` send-buffer cutoff.
- Heartbeat: `15 s` on Node, `30 s` on Workers (dead peers drop within two intervals); `15 s` handshake timeout.

```text
worker.js                  # Cloudflare Worker entry point + ChatPool Durable Object
server.js                  # Node.js HTTP + WebSocket server (graceful SIGTERM/SIGINT)
pool.js                    # Shared matchmaking queue, caps & ciphertext relay
missions.js                # Secret Mission timers & single-winner lock
country.js                 # DB-IP lookup + trusted proxy / ServerOS gateway checks
headers.js                 # Security headers (analytics opt-in flag)
build-assets.js            # Builds ./dist for Workers/Pages (swaps DB-IP notice)
pages/                     # Cloudflare Pages config, build-pages.js & WS proxy Function
wrangler.jsonc             # Workers & Durable Object config
dbip-country-lite.mmdb.gz  # DB-IP Country Lite snapshot (Node deployments)
server.test.js             # Unit & integration tests (node --test)
public/                    # Static frontend (no bundler): index.html, favicon.svg, og.png,
                           # style.css, app.js, secure.js, extras.js, i18n.js,
                           # options.js, notices.txt
```

| Script | Purpose |
| --- | --- |
| `npm test` | Run `node --test` (9 tests). |
| `npm start` | Start `server.js`. |
| `npm run build` | Build `./dist` static assets. |
| `npm run cf:check` | Build and dry-run `wrangler deploy`. |
| `npm run cf:dev` | Run local Worker + Durable Object. |
| `npm run deploy` | Deploy Worker to Cloudflare. |

## Security & Privacy

**Protocol:**
1. Each match generates non-extractable ephemeral **P-256 ECDH** key pairs and swaps raw public keys.
2. **HKDF-SHA-256** (salt = `SHA-256("psst-v1" | roomUUID | orderedPublicKeys)`) derives two non-extractable **AES-256-GCM** keys, one per direction.
3. Each direction uses a strictly increasing 32-bit nonce counter. AAD binds `room | direction | kind`. JSON payloads are padded in 256-byte increments.
4. Chat unlocks only after both peers exchange valid 313-byte encrypted `confirm` frames. Any auth failure closes the room.
5. The lock icon shows a 96-bit room code from the handshake transcript to verify out-of-band against key substitution.

**Relay visibility:**
- *Encrypted:* messages, reactions, typing state, photos, shared media URLs/sync, chess moves, drawing strokes, mission win claims.
- *Visible:* IPs, room membership, timing, approximate sizes, message categories, active mode, country consent state.

**Limitations:**
- Anonymous pairing cannot authenticate a stranger unless you compare the lock code over another channel.
- A server delivering modified JavaScript can compromise the session.
- No per-message ratchet; live session key compromise exposes that room's traffic.
- Recipients can screenshot, record, or copy anything received; compromised devices/extensions can read plaintext.
- JavaScript cannot guarantee physical memory erasure after clearing references.
- External media hosts see your IP if you opt to load their URL. Hosting providers/proxies process connection metadata.
- VPNs affect country estimates. Secret Mission text matching runs client-side, so a modified client can cheat.

## Languages

`English` · `Español` · `हिन्दी` · `Français` · `Português` · `简体中文` · `Deutsch` · `日本語` · `العربية` · `Bahasa Indonesia` · `Русский` · `বাংলা`

Switched locally via the header globe menu; chat text and Secret Mission words are never translated.

## Contributing & Notices

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for setup, invariants, and PR guidelines, and [`SECURITY.md`](./SECURITY.md) to report a vulnerability.

Third-party notices are in [`public/notices.txt`](./public/notices.txt): [DM Sans](https://github.com/googlefonts/dm-fonts) (OFL 1.1), [`chess.js`](https://github.com/jhlywa/chess.js) (BSD-2-Clause), and [DB-IP Country Lite, Dec 2026](https://download.db-ip.com/free/dbip-country-lite-2026-12.mmdb.gz) by [DB-IP](https://db-ip.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)).

## License

[GNU AGPL-3.0](./LICENSE) © 2026 abhi-yo. Third-party components retain their own licenses (see [`public/notices.txt`](./public/notices.txt)).
