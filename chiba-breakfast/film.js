const select = selector => document.querySelector(selector)
const canvas = select('canvas')
const ctx = canvas.getContext('2d')
const slider = select('input')
const play = select('#play')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = x => Math.max(0, Math.min(1, x))
const ease = t => t * t * (3 - 2 * t)
const mix = (a, b, t) => a + (b - a) * t
const pad = n => String(n).padStart(2, '0')
const clock = t => Math.floor(t / 60) + ':' + pad(Math.floor(t % 60))
const hold = 3.8
const flight = 2.8
const period = hold + flight
let position = 0, playing = false, jump, last, frame

// Plate centres and framing widths in the overhead photograph.
const table = { x: 796, y: 512, width: 1280, title: 'Breakfast in Chiba' }
const scenes = [
  table,
  { x: 547, y: 166, width: 370, title: 'Tamagoyaki', label: 'Rolled omelette' },
  { x: 885, y: 145, width: 290, title: 'Goma-ae', label: 'Spinach with sesame' },
  { x: 1144, y: 178, width: 230, title: 'Tsukemono', label: 'Pickled radish' },
  { x: 740, y: 405, width: 735, title: 'Aji no hiraki', label: 'Grilled horse mackerel' },
  { x: 568, y: 691, width: 375, title: 'Gohan', label: 'Steamed rice' },
  { x: 956, y: 687, width: 355, title: 'Misoshiru', label: 'Miso soup' },
  table
]
const duration = Number(((scenes.length - 1) * period + hold).toFixed(2))
slider.max = duration
for (let i = 1; i < scenes.length; i++) {
  const tick = document.createElement('i')
  tick.style.left = 100 * i * period / duration + '%'
  select('#ticks').append(tick)
}

function still(index, progress) {
  const scene = scenes[index]
  const drift = reduced.matches ? 0 : progress
  return { ...scene, index, detail: scene === table ? 0 : 1,
    zoom: 1 + .065 * drift, angle: 0, opacity: 1 }
}

function currentView(now = performance.now()) {
  const index = Math.floor(position / period)
  const elapsed = position - index * period
  if (!jump && (elapsed <= hold || index === scenes.length - 1)) return still(index, elapsed / hold)
  const a = jump ? jump.from : still(index, 1)
  const b = still(jump ? jump.to : index + 1, 0)
  const t = clamp(jump ? (now - jump.start) / (reduced.matches ? 250 : 1900) : (elapsed - hold) / flight)
  if (reduced.matches) return { ...(t < .5 ? a : b), fade: Math.abs(2*t-1), done: t === 1 }

  // Leave the detail at its own plate before travelling across the tray.
  const leave = a.detail ? .27 : 0
  const arrive = b.detail ? .73 : 1
  const u = ease(clamp((t - leave) / (arrive - leave)))
  const arc = Math.sin(Math.PI * u)
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  const outgoing = t < .5
  const focus = outgoing ? a : b
  const edge = outgoing ? t : 1 - t
  return {
    index: focus.index, done: t === 1,
    x: mix(a.x, b.x, u) + (b.y - a.y) * arc * .13,
    y: mix(a.y, b.y, u) - (b.x - a.x) * arc * .13,
    width: a.width * (b.width / a.width) ** u + distance * arc * .82,
    angle: mix(a.angle, 0, u) + Math.sign(b.x - a.x) * arc * .062,
    zoom: mix(a.zoom, b.zoom, ease(t)) - .18 * Math.sin(Math.PI * t),
    detail: focus.detail * ease(clamp(1 - edge / .29)),
    opacity: focus.opacity * ease(clamp(1 - edge / .18))
  }
}

const overhead = new Image(), details = new Image()
overhead.src = 'table.png'
details.src = 'details.png'
const backdrop = document.createElement('canvas')
const lens = document.createElement('canvas')
const macro = lens.getContext('2d')
const caption = select('section')
let shown, camera

// Continue the wood grain beyond the tray so tall screens can follow the same path.
function extendTable() {
  backdrop.width = 2800
  backdrop.height = 3800
  const bg = backdrop.getContext('2d')
  bg.translate(632, 1388)
  for (let i = -2; i <= 2; i++) {
    bg.save()
    bg.translate(0, i * 1024 + (i % 2 ? 1024 : 0))
    bg.scale(1, i % 2 ? -1 : 1)
    bg.drawImage(overhead, 1420, 0, 114, 1024, -632, 0, 2800, 1024)
    bg.restore()
  }
  const shade = bg.createRadialGradient(800, 500, 400, 800, 500, 1350)
  shade.addColorStop(0, '#26120433')
  shade.addColorStop(1, '#170b05ed')
  bg.fillStyle = shade
  bg.fillRect(-632, -1388, 2800, 3800)
  const layer = document.createElement('canvas')
  layer.width = 1536
  layer.height = 1024
  const surface = layer.getContext('2d')
  surface.drawImage(overhead, 0, 0)
  surface.globalCompositeOperation = 'destination-in'
  for (const [x,y] of [[1536,0],[0,1024]]) {
    const mask = surface.createLinearGradient(0,0,x,y)
    mask.addColorStop(0,'transparent')
    mask.addColorStop(x ? .11 : .02,'black')
    mask.addColorStop(x ? .92 : .98,'black')
    mask.addColorStop(1,'transparent')
    surface.fillStyle = mask
    surface.fillRect(0,0,1536,1024)
  }
  bg.drawImage(layer, 0, 0)
}

function resize() {
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(innerWidth * ratio)
  canvas.height = Math.round(innerHeight * ratio)
  lens.width = canvas.width
  lens.height = canvas.height
  requestDraw()
}

function render(view) {
  const w = canvas.width, h = canvas.height
  const wide = Math.min(w / 1280, h / 1120)
  const scale = Math.max(w / 2740, h / 3750, wide * 1280 / view.width * view.zoom)
  const cy = mix(.5, w < h ? .435 : .48, clamp((view.width - 750) / 530)) * h
  camera = { scale, cy, view }
  ctx.fillStyle = '#170e08'
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.globalAlpha = view.fade ?? 1
  if (view.detail < 1) {
    ctx.save()
    ctx.translate(w / 2, cy)
    ctx.rotate(view.angle)
    ctx.scale(scale, scale)
    ctx.drawImage(backdrop, -view.x - 632, -view.y - 1388)
    ctx.restore()
  }
  if (view.detail) {
    const cell = view.index - 1
    const size = Math.max(w / 756, h / 329) * Math.max(1, view.zoom)
    const width = 756 * size, height = 329 * size
    const target = view.detail === 1 ? ctx : macro
    target.drawImage(details, cell % 2 * 768 + 6, Math.floor(cell / 2) * 341 + 6, 756, 329,
      (w - width) / 2 + (width - w) * (view.zoom - 1) * (cell % 2 ? 1 : -1),
      (h - height) / 2, width, height)
    if (target === macro) {
      // Reveal the new angle from the centre of the plate out to the frame edges.
      const mask = macro.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2)
      const radius = view.detail * 1.7
      mask.addColorStop(clamp(radius - .7), 'rgba(0,0,0,' + clamp(radius/.7) + ')')
      mask.addColorStop(clamp(radius), 'rgba(0,0,0,' + clamp((radius-1)/.7) + ')')
      macro.globalCompositeOperation = 'destination-in'
      macro.fillStyle = mask
      macro.fillRect(0,0,w,h)
      macro.globalCompositeOperation = 'source-over'
      ctx.drawImage(lens,0,0)
    }
  }
  ctx.restore()
  if (shown !== view.index) {
    shown = view.index
    const scene = scenes[shown]
    select('#overview').hidden = scene === table
    select('small').textContent = scene.label ? pad(shown) + '  /  ' + scene.label : 'Generated preview · Tap a dish'
    select('h1').textContent = scene.title
    if (scene === table) select('h1').innerHTML = 'Breakfast <em>in Chiba</em>'
  }
  caption.style.opacity = view.opacity * (view.fade ?? 1)
  caption.style.transform = 'translateY(' + 12 * (1 - view.opacity) + 'px)'
}

Promise.all([overhead.decode(), details.decode()]).then(() => {
  extendTable()
  resize()
  window.onresize = resize
  toggle(!reduced.matches)
  import('/_basato/comments/v1.js').then(({ comments }) => comments.setHost({
    getContext: () => ({ position, shown }),
    describeContext: c => scenes[c.shown]?.title,
    matchesContext: c => c.shown === shown,
    applyContext: c => {
      slider.value = c.position
      slider.oninput()
    }
  })).catch(() => {})
})

function toggle(on) {
  playing = on
  play.setAttribute('aria-label', on ? 'Pause' : 'Play')
  play.querySelector('path').setAttribute('d', on ? 'M5 3h5v18H5zM14 3h5v18H14z' : 'M6 3L21 12L6 21Z')
  if (on && position >= duration) position = 0
  last = performance.now()
  requestDraw()
}

function go(index) {
  const to = Math.max(0, Math.min(scenes.length - 1, index))
  jump = { from: currentView(), to, start: performance.now() }
  position = to * period
  requestDraw()
}

function requestDraw() {
  if (!frame) frame = requestAnimationFrame(draw)
}

function draw(now) {
  frame = null
  if (playing && !jump) position = Math.min(duration, position + Math.max(0, now - last) / 1000)
  last = now
  const view = currentView(now)
  render(view)
  if (jump && view.done) jump = null
  slider.value = position
  select('#ticks').style.setProperty('--progress', 100 * position / duration + '%')
  select('time').textContent = clock(position)
  if (position >= duration && playing) toggle(false)
  else if (playing || jump) requestDraw()
}

play.onclick = () => toggle(!playing)
select('#overview').onclick = () => { toggle(false); go(0) }
select('#prev').onclick = () => go(Math.min(scenes.length - 1, Math.round(position / period)) - 1)
select('#next').onclick = () => go(Math.round(position / period) + 1)
const full = select('#full')
full.hidden = !document.fullscreenEnabled
full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
slider.oninput = () => {
  jump = null
  toggle(false)
  position = +slider.value
}
window.onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') play.click()
  else if (e.target === slider) return
  else if (e.key === 'ArrowLeft') select('#prev').click()
  else if (e.key === 'ArrowRight') select('#next').click()
  else if (e.key === 'Home') go(0)
  else return
  e.preventDefault()
}
let startX
canvas.onpointerdown = e => {
  canvas.setPointerCapture(e.pointerId)
  startX = e.clientX
}
canvas.onpointerup = e => {
  const dx = e.clientX - startX
  if (Math.abs(dx) > 45) select(dx > 0 ? '#prev' : '#next').click()
  else if (camera && scenes[shown] === table && !jump && camera.view.opacity === 1) {
    const { scale, cy, view } = camera
    const x = view.x + (e.clientX / innerWidth - .5) * canvas.width / scale
    const y = view.y + (e.clientY / innerHeight * canvas.height - cy) / scale
    const dish = scenes.findIndex(s => s !== table && Math.hypot((s.x-x) / s.width, (s.y-y) / Math.min(320,s.width)) < .49)
    if (dish > 0) go(dish)
    else play.click()
  } else play.click()
}
