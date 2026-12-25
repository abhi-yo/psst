// One ephemeral ECDH exchange per match. No key is written to browser storage.
const enc = new TextEncoder()
const dec = new TextDecoder('utf-8', { fatal: true })
const ec = { name: 'ECDH', namedCurve: 'P-256' }
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
export const kinds = [
  'confirm',
  'msg',
  'file',
  'reaction',
  'typing',
  'move',
  'stroke',
  'media',
  'sync',
  null, // Retired frame type. Keep subsequent wire IDs stable.
  'win',
]
export const goals = [
  'wait, what?',
  'same',
  'no way',
  'how did you know?',
  'plot twist',
  'are you serious?',
  'pizza',
  'tomato',
  'pineapple',
  'chocolate',
  'penguin',
  'dinosaur',
  'moon',
  'purple',
  'karaoke',
  'superpower',
  'time travel',
  'zombie',
  'midnight',
  'rainbow',
]
export function matches(text, target) {
  const words = (s) =>
    (
      s
        .normalize('NFKC')
        .toLowerCase()
        .match(/[\p{L}\p{M}\p{N}]+/gu) || []
    ).join(' ')
  return (' ' + words(text) + ' ').includes(' ' + words(target) + ' ')
}

export async function handshake(room, white) {
  const pair = await crypto.subtle.generateKey(ec, false, ['deriveBits'])
  const key = b64(await crypto.subtle.exportKey('raw', pair.publicKey))
  return {
    key,
    async finish(peer) {
      if (key === peer) throw Error()
      const pub = await crypto.subtle.importKey(
        'raw',
        Uint8Array.from(atob(peer), (c) => c.charCodeAt(0)),
        ec,
        false,
        [],
      )
      const secret = await crypto.subtle.deriveBits(
        { name: 'ECDH', public: pub },
        pair.privateKey,
        256,
      )
      const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, [
        'deriveKey',
      ])
      new Uint8Array(secret).fill(0)
      const context = enc.encode(
        ['psst-v1', room, ...(white ? [key, peer] : [peer, key])].join('|'),
      )
      const salt = await crypto.subtle.digest('SHA-256', context)
      const keys = await Promise.all(
        [0, 1].map((side) =>
          crypto.subtle.deriveKey(
            {
              name: 'HKDF',
              hash: 'SHA-256',
              salt,
              info: enc.encode('psst-v1/' + side),
            },
            base,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt'],
          ),
        ),
      )
      const self = white ? 0 : 1
      const last = [0, 0]
      let counter = 0
      function params(side, n, kind) {
        const iv = new Uint8Array(12)
        new DataView(iv.buffer).setUint32(8, n)
        return {
          name: 'AES-GCM',
          iv,
          additionalData: enc.encode(room + '|' + side + '|' + kind),
          tagLength: 128,
        }
      }
      return {
        fingerprint: Array.from(new Uint8Array(salt, 0, 12), (n) =>
          n.toString(16).padStart(2, '0'),
        )
          .join('')
          .match(/.{4}/g)
          .join(' '),
        async seal(type, data = {}) {
          const kind = kinds.indexOf(type)
          if (!type || kind < 0 || ++counter > 0xffffffff) throw Error()
          const n = counter
          let raw
          if (type === 'file') {
            if (data.kind !== 1) throw Error('Only photos are supported')
            raw = new Uint8Array(
              await new Blob([
                new Uint8Array([data.kind]),
                data.blob,
              ]).arrayBuffer(),
            )
          } else {
            const json = enc.encode(JSON.stringify(data))
            raw = new Uint8Array(Math.ceil((json.length + 4) / 256) * 256)
            new DataView(raw.buffer).setUint32(0, json.length)
            raw.set(json, 4)
          }
          const ciphertext = await crypto.subtle.encrypt(
            params(self, n, kind),
            keys[self],
            raw,
          )
          const packet = new Uint8Array(41 + ciphertext.byteLength)
          packet.set(enc.encode(room))
          packet[36] = kind
          new DataView(packet.buffer).setUint32(37, n)
          packet.set(new Uint8Array(ciphertext), 41)
          return packet
        },
        async open(buffer) {
          const packet = new Uint8Array(buffer)
          if (packet.length < 57 || dec.decode(packet.subarray(0, 36)) !== room)
            throw Error()
          const mine = !!(packet[36] & 128),
            kind = packet[36] & 127,
            side = mine ? self : 1 - self
          const n = new DataView(buffer).getUint32(37)
          const type = kinds[kind]
          if (!type || n <= last[side]) throw Error()
          const raw = await crypto.subtle.decrypt(
            params(side, n, kind),
            keys[side],
            packet.subarray(41),
          )
          if (n <= last[side]) throw Error()
          last[side] = n
          if (type === 'file') {
            if (raw.byteLength < 2 || new Uint8Array(raw)[0] !== 1)
              throw Error()
            return { type, mine, raw }
          }
          const length = new DataView(raw).getUint32(0)
          if (length > raw.byteLength - 4) throw Error()
          const data = JSON.parse(dec.decode(new Uint8Array(raw, 4, length)))
          if (!data || Array.isArray(data) || typeof data !== 'object')
            throw Error()
          return { ...data, type, mine }
        },
      }
    },
  }
}
