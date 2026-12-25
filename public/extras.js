import { localize, labelText, attributes, initializeLabels } from './i18n.js'
import { Chess } from './chess.js'
export function activities({ $, send, toast, append, white }) {
  const menu = $('#extras'),
    panel = $('#panel'),
    box = $('#activity'),
    label = $('#activity strong')
  let whiteTurn = () => false
  let alive = true,
    cleanup = () => {},
    handle = () => {}
  const urls = new Set()
  function button(parent, name, action) {
    const b = document.createElement('button')
    localize(b, name)
    b.onclick = action
    parent.append(b)
    return b
  }
  function close() {
    cleanup()
    cleanup = handle = () => {}
    panel.replaceChildren()
    box.hidden = true
  }
  function open(name) {
    close()
    box.hidden = false
    localize(label, name)
  }
  function end() {
    send('end')
    close()
  }
  $('#end').onclick = end
  $('#plus').onclick = () => (menu.hidden = !menu.hidden)
  $('#message').onfocus = () => (menu.hidden = true)
  function upload(blob) {
    if (!alive) return
    if (!blob?.size || blob.size > 524230)
      return toast('File too large or empty')
    send('file', { kind: 1, blob })
  }
  function photo() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async () => {
      try {
        const pic = await createImageBitmap(input.files[0])
        const canvas = document.createElement('canvas'),
          scale = Math.min(1, 1024 / Math.max(pic.width, pic.height))
        canvas.width = pic.width * scale
        canvas.height = pic.height * scale
        canvas
          .getContext('2d')
          .drawImage(pic, 0, 0, canvas.width, canvas.height)
        pic.close()
        canvas.toBlob(upload, 'image/jpeg', 0.72)
      } catch {
        toast('Could not open that photo')
      }
    }
    input.click()
  }
  function file(buf, mine) {
    const url = URL.createObjectURL(new Blob([buf.slice(1)], { type: 'image/jpeg' }))
    urls.add(url)
    function attach(content) {
      const row = append(content, mine)
      row.release = () => {
        urls.delete(url)
        URL.revokeObjectURL(url)
      }
    }
    const el = document.createElement('img')
    attributes(el, { alt: 'Shared photo' })
    el.onload = () => ($('#log').scrollTop = $('#log').scrollHeight)
    if (!mine) {
      const reveal = document.createElement('button')
      localize(reveal, 'View photo')
      reveal.onclick = () => {
        attributes(el, { alt: 'Shared photo' })
        reveal.replaceWith(el)
        el.src = url
      }
      return attach(reveal)
    }
    el.src = url
    attach(el)
  }
  function chess() {
    open('Chess')
    const game = new Chess(),
      board = document.createElement('div')
    board.id = 'board'
    panel.append(board)
    whiteTurn = () => game.turn() === 'w'
    const side = white ? 'w' : 'b'
    let selected
    function render() {
      board.replaceChildren()
      localize(
        label,
        (t) =>
          t(white ? 'White' : 'Black') +
          ' · ' +
          t(
            game.isCheckmate()
              ? 'Checkmate'
              : game.isDraw()
                ? 'Tie'
                : game.turn() === side
                  ? 'Your move'
                  : 'Waiting for move',
          ),
      )
      for (let i = 0; i < 64; i++) {
        const j = white ? i : 63 - i,
          row = j >> 3,
          col = j % 8,
          square = 'abcdefgh'[col] + (8 - row),
          piece = game.get(square)
        const b = button(
          board,
          piece
            ? String.fromCodePoint(
                9812 +
                  'kqrbnp'.indexOf(piece.type) +
                  (piece.color === 'b' ? 6 : 0),
              )
            : '',
          () => {
            if (game.turn() !== side || game.isGameOver()) return
            if (
              selected &&
              game
                .moves({ square: selected, verbose: true })
                .some((m) => m.to === square)
            ) {
              send('move', { from: selected, to: square, promotion: 'q' })
              selected = null
            } else selected = piece?.color === side ? square : null
            render()
          },
        )
        b.title = square
        b.className =
          selected === square ? 'selected' : (row + col) % 2 ? 'dark' : ''
      }
    }
    handle = (m) => {
      if (m.type === 'move') {
        game.move(m)
        render()
      }
    }
    render()
  }
  function draw() {
    open('Shared sketch')
    const c = document.createElement('canvas')
    c.width = 900
    c.height = 600
    panel.append(c)
    const ctx = c.getContext('2d')
    ctx.lineWidth = 6
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    let points = [],
      down = false
    function paint(p, local) {
      ctx.strokeStyle = local === white ? '#ef5d37' : '#705bd7'
      ctx.beginPath()
      for (let i = 0; i < p.length; i += 2)
        ctx.lineTo(p[i] * 900, p[i + 1] * 600)
      ctx.stroke()
    }
    function flush() {
      if (points.length >= 4) {
        send('stroke', { points })
        points = points.slice(-2)
      }
    }
    function point(e) {
      const r = c.getBoundingClientRect()
      return [
        (e.clientX - r.left) / r.width,
        (e.clientY - r.top) / r.height,
      ].map((n) => Math.max(0, Math.min(1, n)))
    }
    c.onpointerdown = (e) => {
      down = true
      c.setPointerCapture(e.pointerId)
      points = point(e)
      c.onpointermove(e)
    }
    c.onpointermove = (e) => {
      if (down) {
        points.push(...point(e))
        paint(points.slice(-4), true)
        if (points.length >= 500) flush()
      }
    }
    c.onlostpointercapture = () => {
      flush()
      down = false
      points = []
    }
    const timer = setInterval(flush, 270)
    cleanup = () => clearInterval(timer)
    button(panel, 'Clear', () => send('clear'))
    handle = (m) => {
      if (m.type === 'clear') ctx.clearRect(0, 0, 900, 600)
      if (m.type === 'stroke') paint(m.points, false)
    }
  }
  function mediaInput() {
    open('Watch or listen')
    const input = document.createElement('input')
    input.autocomplete = 'off'
    input.spellcheck = false
    attributes(input, { placeholder: 'Direct HTTPS audio or video URL' })
    panel.append(input)
    button(panel, 'Share', () => {
      try {
        const url = new URL(input.value)
        if (
          url.protocol !== 'https:' ||
          url.href.length > 2048 ||
          url.username ||
          url.password
        )
          throw Error()
        send('media', { url: url.href })
      } catch {
        toast('Enter a direct HTTPS link')
      }
    })
  }
  function media(m) {
    open('Watch or listen')
    let url
    try {
      url = new URL(m.url)
      if (
        url.protocol !== 'https:' ||
        url.username ||
        url.password ||
        url.href.length > 2048
      )
        throw Error()
    } catch {
      return end()
    }
    const v = document.createElement('video')
    let ready = false,
      last
    function apply() {
      if (!ready || !last) return
      if (Math.abs(v.currentTime - last.timestamp) > 0.6)
        v.currentTime = last.timestamp
      if (last.playing)
        v.play().catch(() => toast('Press Play to join playback'))
      else v.pause()
    }
    handle = (e) => {
      if (e.type === 'sync') {
        last = e
        apply()
      }
    }
    function load() {
      panel.replaceChildren(v)
      v.playsInline = true
      v.crossOrigin = 'anonymous'
      v.src = url.href
      v.onloadedmetadata = () => {
        ready = true
        if (!v.videoWidth) {
          v.hidden = true
          localize(label, 'Listening together')
        }
        apply()
      }
      v.onerror = () => toast('Cannot play this link')
      button(panel, 'Play', () => {
        v.play().catch(() => toast('Cannot play this link'))
        send('sync', { timestamp: v.currentTime, playing: true })
      })
      button(panel, 'Pause', () => {
        v.pause()
        send('sync', { timestamp: v.currentTime, playing: false })
      })
      const seek = document.createElement('input')
      seek.type = 'range'
      seek.value = 0
      seek.step = 0.1
      attributes(seek, { 'aria-label': 'Seek' })
      v.ontimeupdate = () => {
        if (Number.isFinite(v.duration)) {
          seek.max = v.duration
          seek.value = v.currentTime
        }
      }
      seek.onchange = () => {
        v.currentTime = +seek.value
        send('sync', { timestamp: v.currentTime, playing: !v.paused })
      }
      panel.append(seek)
      cleanup = () => {
        v.pause()
        v.removeAttribute('src')
        v.load()
      }
    }
    panel.append(
      labelText(
        (t) =>
          t('Only load trusted media. Your IP will be visible to #.').replace(
            '#',
            () => url.host,
          ),
        ' ',
      ),
    )
    button(panel, 'Load media', load)
  }
  for (const [name, fn] of [
    ['Photo', photo],
    ['Watch or listen', mediaInput],
    ['Draw', () => send('draw')],
    ['Chess', () => send('chess')],
  ]) {
    button(menu, name, () => {
      menu.hidden = true
      if (!box.hidden && fn !== photo)
        return toast('End the current activity first')
      fn()
    })
  }
  const exchange = $('#exchange')
  const share = $('#share'),
    dismiss = $('#dismiss')
  const display = (code) =>
    [...code]
      .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
      .join('') +
    ' ' +
    new Intl.DisplayNames([document.documentElement.lang], {
      type: 'region',
    }).of(code)
  const reveal = button(menu, 'Reveal country', () => {
    menu.hidden = true
    send('country-request')
  })
  function resetCountry(locked = false) {
    exchange.hidden = true
    reveal.hidden = locked
    share.onclick = dismiss.onclick = null
  }
  function promptCountry(waiting) {
    resetCountry(true)
    menu.hidden = true
    exchange.hidden = false
    localize(
      $('#exchange strong'),
      waiting
        ? 'Waiting for Stranger to agree…'
        : 'Stranger wants to exchange countries.',
    )
    share.hidden = waiting
    localize(share, 'Accept')
    localize(dismiss, waiting ? 'Cancel' : 'Decline')
    share.onclick = () => send('country-accept')
    dismiss.onclick = () => send(waiting ? 'country-cancel' : 'country-decline')
  }
  const mission = $('#mission'),
    clock = $('#mission time'),
    actions = $('#missionActions'),
    goals = $('#objectives')
  let ticker
  function playMission() {
    menu.hidden = true
    send('mission-play')
  }
  const play = button(menu, 'Secret Mission', playMission)
  const suggestion = $('#icebreaker').content.firstElementChild.cloneNode(true)
  initializeLabels(suggestion)
  suggestion.querySelector('.invite').onclick = playMission
  suggestion.querySelector('.skip').onclick = () => suggestion.remove()
  $('#log').prepend(suggestion)
  const toggle = $('#missionToggle')
  toggle.onclick = () =>
    toggle.setAttribute(
      'aria-expanded',
      toggle.getAttribute('aria-expanded') !== 'true',
    )
  function hideMission() {
    toggle.setAttribute('aria-expanded', 'true')
    $('#countdown').hidden = true
    clearInterval(ticker)
    mission.hidden = true
    play.hidden = false
    actions.replaceChildren()
    goals.replaceChildren()
    clock.textContent = ''
  }
  function targetWord(text) {
    const word = document.createElement('mark')
    word.textContent = '“' + text + '”'
    return word
  }
  function updateMission(m) {
    suggestion.remove()
    hideMission()
    if (m.type === 'mission-start') $('#message').focus({ preventScroll: true })
    if (m.type === 'mission-won') {
      play.remove()
      const log = $('#log')
      const result = $('#victory').content.firstElementChild.cloneNode(true)
      localize(
        result.querySelector('strong'),
        m.mine ? 'You won Secret Mission!' : 'Stranger won Secret Mission!',
      )
      const detail = result.querySelector('span')
      detail.append(
        labelText(
          m.mine
            ? 'You got Stranger to say'
            : 'Their goal was to get you to say',
          ' ',
        ),
        targetWord(m.target),
      )
      log.append(result)
      log.scrollTop = log.scrollHeight
      return
    }
    mission.hidden = false
    play.hidden = true
    menu.hidden = true
    const title = $('#mission strong')
    if (m.type === 'mission-start') {
      localize(title, 'Secret Mission')
      $('#countdown').hidden = false
      goals.replaceChildren(
        labelText('Get Stranger to say', ' '),
        targetWord(m.target),
      )
      const end = Date.now() + m.duration
      function tick() {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000))
        clock.textContent =
          Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
        $('#countdown').classList.toggle('urgent', left <= 10)
        $('#progress').setAttribute('stroke-dashoffset', 120 - left)
      }
      ticker = setInterval(tick, 250)
      tick()
    } else if (m.type === 'mission-expired') {
      localize(title, 'Time’s up')
      localize(goals, 'Your mission stayed secret.')
      button(actions, 'Dismiss', hideMission)
      button(actions, 'Try again', playMission)
    }
  }
  function receive(m) {
    if (m.type.startsWith('mission-')) return updateMission(m)
    switch (m.type) {
      case 'country-request':
        return promptCountry(!!m.mine)
      case 'country-unavailable':
        resetCountry(true)
        return toast('A country couldn’t be detected. Neither was shared.')
      case 'country-cancel':
        resetCountry()
        if (!m.mine) toast('Country request canceled')
        return
      case 'country-decline':
        resetCountry(true)
        if (!m.mine) toast('Stranger declined the exchange')
        return
      case 'country-revealed':
        resetCountry(true)
        localize($('#country'), () => ' · ' + display(m.code))
        return
      case 'end':
        close()
        break
      case 'chess':
        chess()
        break
      case 'draw':
        draw()
        break
      case 'media':
        media(m)
        break
      default:
        handle(m)
    }
  }
  return {
    receive,
    whiteTurn: () => whiteTurn(),
    file,
    dispose() {
      resetCountry()
      toggle.onclick = null
      $('#exchange strong').textContent = ''
      localize(label, '')
      $('#country').textContent = ''
      hideMission()
      alive = false
      close()
      menu.hidden = true
      menu.replaceChildren()
      urls.forEach((url) => URL.revokeObjectURL(url))
      $('#plus').onclick = $('#end').onclick = $('#message').onfocus = null
    },
  }
}
