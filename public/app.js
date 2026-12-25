import { localize, attributes } from './i18n.js'
import { handshake, kinds, goals, matches } from './secure.js'
import { reactions } from './options.js'
import { activities } from './extras.js'
const $ = (q) => document.querySelector(q)

let ws,
  room,
  wanted = false,
  mode = 'idle',
  extras,
  typing,
  notice,
  lastTyped = 0,
  retry
let message = $('#message')
const log = $('#log'),
  dialog = $('dialog')
$('#privacy').onclick = $('#help').onclick = () => dialog.showModal()
$('dialog button').onclick = () => dialog.close()
function toast(t) {
  clearTimeout(notice)
  localize($('#notice'), t)
  $('#notice').hidden = false
  notice = setTimeout(() => ($('#notice').hidden = true), 2800)
}
let secure,
  negotiating,
  ready = false,
  white,
  objective,
  outgoing = Promise.resolve()
let pending = [],
  times = [],
  timer
function fail(id) {
  if (!id || id !== room) return
  leave(false)
  toast('Secure connection failed. Chat closed.')
}
function flush() {
  clearTimeout(timer)
  times = times.filter((t) => Date.now() - t < 1050)
  while (pending.length && times.length < 5 && ws.readyState === 1) {
    const [type, data] = pending.shift()
    dispatch(type, data)
    times.push(Date.now())
  }
  if (pending.length && times.length)
    timer = setTimeout(flush, Math.max(10, times[0] + 1051 - Date.now()))
}
function dispatch(type, data) {
  const id = room,
    socket = ws,
    cipher = secure
  outgoing = outgoing
    .then(async () => {
      if (socket !== ws || id !== room || socket.readyState !== 1) return
      if (
        !kinds.includes(type) &&
        ![
          'join',
          'key',
          'mission-play',
          'country-request',
          'country-accept',
          'country-decline',
          'country-cancel',
          'draw',
          'chess',
          'clear',
          'end',
        ].includes(type)
      )
        throw Error()
      const packet = kinds.includes(type)
        ? await cipher.seal(type, data)
        : JSON.stringify({ type, room: id, ...data })
      if (socket === ws && id === room && socket.readyState === 1)
        socket.send(packet)
    })
    .catch(() => fail(id))
}
function send(type, data = {}) {
  if (['next', 'quit', 'cancel'].includes(type)) {
    if (ws.readyState === 1) ws.send(JSON.stringify({ type, ...data }))
    return
  }
  if (!ready && !['key', 'confirm', 'join'].includes(type)) return
  if (
    type === 'typing' &&
    (pending.length || times.filter((t) => Date.now() - t < 1050).length >= 4)
  )
    return
  if (pending.length >= 25) return toast('Slow down a little')
  pending.push([type, data])
  flush()
}
function state(next, reason) {
  ready = false
  secure = negotiating = objective = null
  outgoing = Promise.resolve()
  clearTimeout(timer)
  clearTimeout(typing)
  lastTyped = 0
  $('#code').textContent = ''
  localize($('#notice'), '')
  closePicker()
  messageCount = 0
  extras?.dispose()
  extras = null
  pending = []
  room = null
  mode = next
  $('#notice').hidden = true
  log.replaceChildren()
  // A new field also drops the previous room's edit/undo history.
  const blank = message.cloneNode(false)
  attributes(blank, { placeholder: 'Type a message…', 'aria-label': 'Message' })
  blank.value = ''
  blank.oninput = message.oninput
  blank.addEventListener('focus', closePicker)
  message.replaceWith(blank)
  message = blank
  localize($('#typing'), '')
  $('#entry').hidden = $('footer').hidden = next === 'room'
  $('#room').hidden = next !== 'room'
  $('#entry').classList.toggle('waiting', next === 'waiting')
  localize(
    $('h1'),
    next === 'waiting' ? 'Finding a stranger…' : 'Talk to a stranger',
  )
  localize(
    $('#sub'),
    next === 'waiting'
      ? reason && reason !== 'Stranger disconnected'
        ? reason
        : 'You’ll be connected automatically.'
      : 'One-on-one chat. No names, no history.',
  )
  localize($('#start span'), next === 'waiting' ? 'Cancel' : 'Start chatting')
  $('#start svg').style.display = next === 'waiting' ? 'none' : ''
}
function leave(again) {
  wanted = again
  const id = room
  state(again ? 'waiting' : 'idle')
  if (ws.readyState === 1)
    send(id ? (again ? 'next' : 'quit') : 'cancel', { room: id })
}
$('#home').onclick = () => {
  if (wanted) leave(false)
}
$('#start').onclick = () => {
  if (wanted) return leave(false)
  wanted = true
  state('waiting')
  if (ws.readyState === 1) send('join')
  else localize($('#sub'), 'Connecting to the server…')
}
$('#next').onclick = () => leave(true)
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return
  if (e.key === 'Escape' && target) return closePicker()
  if (e.key === 'Escape' && room && !dialog.open && !e.repeat) leave(true)
})
$('form').onsubmit = (e) => {
  e.preventDefault()
  if (ready && message.value.trim()) {
    send('msg', { text: message.value.trim() })
    message.value = ''
    lastTyped = 0
  }
  message.focus()
}
message.oninput = () => {
  if (Date.now() - lastTyped > 900 || !message.value) {
    send('typing', { active: !!message.value })
    lastTyped = Date.now()
  }
}
const picker = $('#picker')
let target,
  messageCount = 0
function closePicker() {
  target?.classList.remove('reacting')
  target = null
  picker.hidden = true
  picker.replaceChildren()
}
function pick(item) {
  const same = target === item
  closePicker()
  if (same) return
  target = item
  item.classList.add('reacting')
  $('#extras').hidden = true
  for (const emoji of reactions) {
    const b = document.createElement('button')
    const active = item.dataset.mine === emoji
    b.textContent = emoji
    b.setAttribute('aria-pressed', active)
    b.onclick = () => {
      send('reaction', {
        id: Number(item.dataset.id),
        emoji: active ? null : emoji,
      })
      closePicker()
    }
    picker.append(b)
  }
  picker.hidden = false
  positionPicker()
}
function positionPicker() {
  if (!target) return
  const bubble = target.getBoundingClientRect()
  const area = log.getBoundingClientRect()
  if (bubble.bottom < area.top || bubble.top > area.bottom) return closePicker()
  const w = picker.offsetWidth,
    h = picker.offsetHeight
  const x = target.classList.contains('mine') ? bubble.right - w : bubble.left
  const above = bubble.top - h - 8
  const below =
    bubble.bottom + (target.querySelector('.badge').textContent ? 26 : 8)
  const y =
    above >= area.top - 2 ? above : below + h < area.bottom ? below : above
  picker.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px'
  picker.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px'
}
log.addEventListener('scroll', positionPicker)
window.addEventListener('resize', positionPicker)
new ResizeObserver(positionPicker).observe(log)
message.addEventListener('focus', closePicker)
function refreshPicker() {
  if (target) requestAnimationFrame(positionPicker)
}
document.addEventListener('click', (e) => {
  if (!picker.contains(e.target) && !target?.contains(e.target)) closePicker()
})
function react(m) {
  const item = log.querySelector('[data-id="' + m.id + '"]')
  if (!item) return
  const bottom = log.scrollHeight - log.clientHeight - log.scrollTop < 10
  item.dataset[m.mine ? 'mine' : 'other'] = m.emoji || ''
  const { mine, other } = item.dataset
  const badge = item.querySelector('.badge')
  badge.textContent =
    mine && mine === other
      ? mine + ' 2'
      : [mine, other].filter(Boolean).join(' ')
  attributes(badge, {
    title: (t) =>
      [mine && t('You') + ' ' + mine, other && t('Stranger') + ' ' + other]
        .filter(Boolean)
        .join(', '),
  })
  if (bottom) log.scrollTop = log.scrollHeight
  refreshPicker()
}
function append(content, mine, id = messageCount + 1) {
  // Every text or binary message is delivered in the same order to both peers.
  messageCount = id
  const item = document.createElement('div')
  item.dataset.id = id
  if (mine) item.className = 'mine'
  const badge = document.createElement('span')
  badge.className = 'badge'
  const trigger = document.createElement('button')
  trigger.className = 'react'
  trigger.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M9 9v.3M15 9v.3"/></svg>'
  attributes(trigger, { 'aria-label': 'React to message' })
  item.append(content, trigger, badge)
  item.onclick = (e) => {
    if (
      e.target.closest('button:not(.react)') ||
      window.getSelection().toString()
    )
      return
    pick(item)
  }
  log.append(item)
  while (log.querySelectorAll('[data-id]').length > 150) {
    const old = log.querySelector('[data-id]')
    if (target === old) closePicker()
    old.release?.()
    old.remove()
  }
  log.scrollTop = log.scrollHeight
  return item
}
function showRoom() {
  ready = true
  $('#entry').hidden = $('footer').hidden = true
  $('#room').hidden = false
  $('#code').textContent = secure.fingerprint
  const id = room
  extras = activities({
    $,
    send: (...args) => {
      if (room === id) send(...args)
    },
    toast,
    append,
    white,
  })
  message.focus()
}
function check(m) {
  if (!m) throw Error('Invalid room event')
}
async function receive(socket, data) {
  if (socket !== ws) return
  if (typeof data !== 'string') {
    const id = room,
      cipher = secure
    if (!id || new TextDecoder().decode(data.slice(0, 36)) !== id) return
    check(cipher)
    const m = await cipher.open(data)
    if (room !== id || socket !== ws) return
    if (m.type === 'confirm') {
      check(!ready && !m.mine)
      showRoom()
      return
    }
    check(ready)
    switch (m.type) {
      case 'msg':
        check(
          typeof m.text === 'string' && m.text.length <= 2000 && m.text.trim(),
        )
        append(m.text, m.mine)
        if (!m.mine) {
          localize($('#typing'), '')
          if (objective && matches(m.text, objective)) {
            send('win', { target: objective })
            objective = null
          }
        }
        break
      case 'file':
        extras.file(m.raw, m.mine)
        break
      case 'reaction':
        check(
          Number.isSafeInteger(m.id) &&
            m.id > 0 &&
            (m.emoji === null || reactions.includes(m.emoji)),
        )
        react(m)
        break
      case 'typing':
        clearTimeout(typing)
        localize($('#typing'), m.active ? 'Stranger is typing…' : '')
        typing = setTimeout(() => localize($('#typing'), ''), 1900)
        break
      case 'stroke':
        check(
          Array.isArray(m.points) &&
            m.points.length <= 500 &&
            m.points.length % 2 === 0 &&
            m.points.every((x) => Number.isFinite(x) && x >= 0 && x <= 1),
        )
        extras.receive(m)
        break
      case 'sync':
        check(
          Number.isFinite(m.timestamp) &&
            m.timestamp >= 0 &&
            typeof m.playing === 'boolean',
        )
        extras.receive(m)
        break
      case 'media':
        check(typeof m.url === 'string' && m.url.length <= 2048)
        extras.receive(m)
        break
      case 'move':
        check(
          [m.from, m.to].every(
            (x) => typeof x === 'string' && /^[a-h][1-8]$/.test(x),
          ) && m.promotion === 'q',
        )
        check((m.mine === white) === extras.whiteTurn())
        extras.receive({ type: 'move', from: m.from, to: m.to, promotion: 'q' })
        break
      case 'win':
        check(goals.includes(m.target))
        objective = null
        extras.receive({ type: 'mission-won', mine: m.mine, target: m.target })
        break
      default:
        throw Error()
    }
    return
  }
  const m = JSON.parse(data)
  if (m.type === 'online') {
    localize($('#online span'), (t) => t('# online').replace('#', m.count))
    $('#online').classList.remove('off')
    return
  }
  if (m.type === 'slow') return toast('Slow down a little')
  if (!wanted) {
    if (m.type === 'paired') send('quit', { room: m.room })
    return
  }
  if (m.type === 'waiting') {
    state('waiting', m.reason)
    if (m.reason) toast(m.reason)
    return
  }
  if (m.type === 'paired') {
    const disconnected = !$('#notice').hidden
    state('waiting', 'Securing your chat…')
    room = m.room
    white = m.white
    if (disconnected) toast('Stranger disconnected. New chat started.')
    const exchange = await handshake(room, white)
    if (room !== m.room) return
    negotiating = exchange
    send('key', { key: exchange.key })
    return
  }
  if (!room || m.room !== room) return
  if (m.type === 'key') {
    check(negotiating && !secure)
    const keys = await negotiating.finish(m.key)
    if (room !== m.room) return
    secure = keys
    negotiating = null
    send('confirm')
    return
  }
  check(ready)
  if (m.type === 'turn')
    return toast('Send a chat message before sharing again.')
  if (m.type === 'mission-start') {
    const index = crypto.getRandomValues(new Uint32Array(1))[0] % 10
    objective = goals[2 * index + Number(white)]
    m.target = objective
  }
  if (m.type === 'mission-expired') objective = null
  if (
    [
      'mission-start',
      'mission-expired',
      'country-request',
      'country-decline',
      'country-cancel',
      'country-revealed',
      'country-unavailable',
      'draw',
      'clear',
      'chess',
      'end',
    ].includes(m.type)
  )
    extras.receive(m)
}
let failures = 0
function connect() {
  if (!window.isSecureContext || !crypto.subtle) {
    $('#start').disabled = true
    localize($('#sub'), 'Open Psst over HTTPS to chat securely.')
    localize($('#online span'), 'Offline')
    return
  }
  const socket = (ws = new WebSocket(
    (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host,
  ))
  socket.binaryType = 'arraybuffer'
  socket.onopen = () => {
    if (wanted) send('join')
  }
  socket.onclose = () => {
    if (ws !== socket) return
    times = []
    state(wanted ? 'waiting' : 'idle', 'Connection lost. Reconnecting…')
    localize($('#online span'), 'Offline')
    $('#online').classList.add('off')
    // Back off with jitter so a full or restarting relay isn't hammered.
    const wait = Math.min(30000, 1500 * 2 ** failures++)
    retry = setTimeout(connect, wait * (0.75 + Math.random() / 2))
  }
  let incoming = Promise.resolve()
  socket.onmessage = ({ data }) => {
    failures = 0
    if (data === 'ping') {
      if (socket === ws && socket.readyState === 1) socket.send('pong')
      return
    }
    incoming = incoming
      .then(() => receive(socket, data))
      .catch(() => {
        if (socket === ws) fail(room)
      })
  }
}
addEventListener('pagehide', () => {
  clearTimeout(retry)
  if (ws) {
    ws.onclose = null
    ws.close()
  }
  wanted = false
  state('idle')
})
addEventListener('pageshow', (e) => {
  if (e.persisted) connect()
})
connect()
