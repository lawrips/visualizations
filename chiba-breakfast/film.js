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
const hold = 3.2
const flight = 5.4
const intro = 8
const start = reduced.matches ? 0 : -intro
slider.min = -intro
const period = hold + flight
let position = start, playing = false, jump, last, frame

// Positions use a 1000 × 750 reference frame. Focus points are relative to each close-up.
const table = { x: 500, y: 375, width: 1000, title: 'Breakfast in Chiba', photo: 7 }
const scenes = [
  table,
  { x: 107, y: 217, width: 250, photo: 10, title: 'Morning greens', label: 'Salad with carrot ribbons' },
  { x: 887, y: 610, width: 255, photo: 0, title: 'Grilled salmon', label: 'With grated daikon', fy: .47 },
  { x: 783, y: 700, width: 100, photo: 2, title: 'A small glass', label: 'Beside the salmon', fx: .45, fy: .56 },
  { x: 445, y: 190, width: 165, photo: 4, title: 'Umeboshi', label: 'Pickled plums', fx: .29 },
  { x: 348, y: 411, width: 197, photo: 3, title: 'Tamagoyaki', label: 'Rolled omelette', fx: .61, fy: .61 },
  { x: 610, y: 420, width: 330, height: 140, photo: 1, title: 'Three small bites', label: 'Whitebait & accompaniments' },
  { x: 885, y: 416, width: 150, photo: 9, title: 'Chawanmushi', label: 'Steamed egg custard', fy: .44 },
  { x: 153, y: 536, width: 193, photo: 7, title: 'Sashimi', label: 'Shiso & chrysanthemum' },
  { x: 281, y: 603, width: 172, photo: 7, title: 'Tsukemono', label: 'Japanese pickles' },
  { x: 130, y: 673, width: 153, photo: 6, title: 'Green tea', label: 'A quiet pause', fx: .46 },
  { x: 549, y: 604, width: 140, photo: 5, title: 'Miso soup', label: 'Red lacquer bowl', fy: .47 },
  { x: 146, y: 430, width: 140, photo: 8, title: 'Fruit & yogurt', label: 'A sweet finish' },
  table
]
const duration = Number(((scenes.length - 1) * period + hold).toFixed(2))
slider.max = duration
const fraction = t => (t + intro) / (duration + intro)
for (let i = 0; i < scenes.length; i++) {
  const tick = document.createElement('i')
  tick.style.left = 100 * fraction(i * period) + '%'
  select('#ticks').append(tick)
}

function still(index, progress) {
  const scene = scenes[index]
  const drift = reduced.matches ? 0 : progress
  return { ...scene, index, detail: scene.photo === table.photo ? 0 : 1,
    zoom: 1 + (scene === table ? .014 : .075) * drift, angle: 0, opacity: 1 }
}

function currentView(now = performance.now()) {
  if (position < 0) return { ...still(0, 0), opening: 1 + position / intro, opacity: ease(clamp(1 + position)) }
  const index = Math.floor(position / period)
  const elapsed = position - index * period
  if (!jump && (elapsed <= hold || index === scenes.length - 1)) return still(index, elapsed / hold)
  const a = jump ? jump.from : still(index, 1)
  const b = still(jump ? jump.to : index + 1, 0)
  const t = clamp(jump ? (now - jump.start) / jump.length : (elapsed - hold) / flight)
  if (reduced.matches) return { ...(t < .5 ? a : b), fade: Math.abs(2*t-1), done: t === 1 }

  // Leave the detail at its own plate before travelling across the tray.
  const quick = jump && b.index === 0
  const leave = a.detail ? (quick ? .27 : .09) : 0
  const arrive = quick ? 1 : .48
  const u = ease(clamp((t - leave) / (arrive - leave)))
  const arc = Math.sin(Math.PI * u)
  const distance = Math.hypot(a.x - b.x, a.y - b.y)
  const outgoing = t < .5
  const focus = outgoing ? a : b
  const edge = outgoing ? t : 1 - t
  return {
    index: focus.index, done: t === 1, travel: quick ? null : { t, to: b.index },
    x: mix(a.x, b.x, u) + (b.y - a.y) * arc * .13,
    y: mix(a.y, b.y, u) - (b.x - a.x) * arc * .13,
    width: a.width * (b.width / a.width) ** u + distance * arc * (a.width < 1000 && b.width < 1000 ? .73 : .1),
    angle: mix(a.angle, 0, u) + Math.sign(b.x - a.x) * arc * .045,
    zoom: mix(a.zoom, b.zoom, ease(t)) - .08 * Math.sin(Math.PI * t),
    detail: focus.detail * (quick ? ramp(.29,0,edge) : outgoing ? ramp(.15,0,t) : ramp(.5,.61,t)),
    opacity: focus.opacity * ease(clamp(1 - edge / (outgoing ? .12 : .09)))
  }
}

const photos = Array.from({ length: 11 }, (_, i) => {
  const image = new Image()
  image.src = 'photos/' + i + '.jpg'
  return image
})
const overhead = photos[table.photo]
const backdrop = document.createElement('canvas')
const lens = document.createElement('canvas')
const macro = lens.getContext('2d')
const caption = select('section')
let shown, camera

function drawDetail(view, target) {
  const scene = scenes[view.index]
  const image = photos[scene.photo]
  // The trio was photographed from the side. Match its orientation on the table.
  const rotate = scene.photo === 1 && canvas.width > canvas.height
  const w = rotate ? canvas.height : canvas.width
  const h = rotate ? canvas.width : canvas.height
  const size = Math.max(w / image.width, h / image.height) * (.09 + view.zoom)
  const width = image.width * size, height = image.height * size
  const drift = (view.zoom - 1) * (view.index % 2 ? 1 : -1)
  const x = Math.min(0, Math.max(w - width, w / 2 - width * ((scene.fx ?? .5) + drift * .26)))
  const y = Math.min(0, Math.max(h - height, h * .46 - height * (scene.fy ?? .5)))
  target.save()
  if (rotate) {
    target.translate(0, w)
    target.rotate(-Math.PI / 2)
  }
  target.drawImage(image, x, y, width, height)
  target.restore()
}

function resize() {
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = Math.round(innerWidth * ratio)
  canvas.height = Math.round(innerHeight * ratio)
  lens.width = canvas.width
  lens.height = canvas.height
  backdrop.width = canvas.width / 6
  backdrop.height = canvas.height / 6
  const bg = backdrop.getContext('2d')
  bg.filter = 'blur(12px) brightness(.34)'
  bg.drawImage(overhead, -36, -36, backdrop.width + 72, backdrop.height + 72)
  requestDraw()
}

function render(view) {
  const w = canvas.width, h = canvas.height
  const overview = ease(clamp((view.width - 570) / 430))
  const footer = (innerHeight - select('nav').offsetTop + 12) * h / innerHeight * overview
  const wide = Math.min(w, (h - footer) * 4 / 3)
  const close = ease(clamp((540 - view.width) / 370))
  const portraitZoom = mix(1, Math.min(1.52, Math.max(1, h / w)), close)
  const scale = wide / view.width * view.zoom * portraitZoom
  // Keep edge dishes in the frame as the camera descends.
  const constrain = (p, size, span) => {
    const margin = Math.min(size, span) / 2
    return Math.max(margin, Math.min(size - margin, p))
  }
  const cx = constrain(view.x, 1000, w / scale)
  const cy = constrain(view.y, 750, h / scale) + footer / (2 * scale)
  camera = { scale, cx, cy, view }
  ctx.fillStyle = '#170e08'
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.globalAlpha = view.fade ?? 1
  if (view.detail < 1) {
    ctx.drawImage(backdrop, 0, 0, w, h)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(view.angle)
    ctx.scale(scale, scale)
    ctx.drawImage(overhead, -cx, -cy, 1000, 750)
    ctx.restore()
  }
  if (view.detail) {
    const target = view.detail === 1 ? ctx : macro
    drawDetail(view, target)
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
  if (!reduced.matches) cinematography(view, jump ? position - (1 - (view.travel?.t ?? 1))*jump.length/1000 : position)
  if (scenes[view.index] === table && !playing && !jump && view.opacity === 1) {
    const unit = w / innerWidth
    ctx.font = 'bold ' + 10 * unit + 'px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = unit
    for (const [i, scene] of scenes.entries()) {
      if (scene === table) continue
      const x = w / 2 + (scene.x - cx) * scale
      const y = h / 2 + (scene.y - cy) * scale
      ctx.beginPath()
      ctx.arc(x, y, 13 * unit, 0, 2 * Math.PI)
      ctx.fillStyle = '#231606bb'
      ctx.fill()
      ctx.strokeStyle = '#ffebcfcc'
      ctx.stroke()
      ctx.fillStyle = '#fff7e6'
      ctx.fillText(pad(i), x, y + unit * .5)
    }
  }
  if (shown !== view.index) {
    shown = view.index
    const scene = scenes[shown]
    caption.classList.toggle('title', scene === table)
    select('#overview').hidden = scene === table
    select('small').textContent = scene.label ? pad(shown) + '  /  ' + scene.label : 'Tap a dish to explore'
    select('h1').textContent = scene.title
    if (scene === table) select('h1').innerHTML = 'Breakfast <em>in Chiba</em>'
  }
  document.body.classList.toggle('coast', position < -1)
  caption.style.opacity = view.opacity * (view.fade ?? 1)
  caption.style.translate = '0 ' + 12 * (1 - view.opacity) + 'px'
}

Promise.all([...photos, ...stills].map(photo => photo.decode())).then(() => {
  select('main').classList.remove('loading')
  resize()
  window.onresize = resize
  toggle(!reduced.matches)
  import('/_basato/comments/v1.js').then(({ comments }) => {
    document.body.classList.add('with-comments')
    requestDraw()
    comments.setHost({
      getContext: () => ({ position, shown }),
      describeContext: c => scenes[c.shown]?.title,
      matchesContext: c => c.shown === shown,
      applyContext: c => {
        slider.value = c.position
        slider.oninput()
      }
    })
  }).catch(() => {})
})

function toggle(on) {
  playing = on
  play.setAttribute('aria-label', on ? 'Pause' : 'Play')
  play.querySelector('path').setAttribute('d', on ? 'M5 3h5v18H5zM14 3h5v18H14z' : 'M6 3L21 12L6 21Z')
  if (on && position >= duration) position = start
  score.sync(position, playing)
  last = performance.now()
  requestDraw()
}

function go(index) {
  const to = Math.max(0, Math.min(scenes.length - 1, index))
  jump = { from: currentView(), to, start: performance.now(), length: reduced.matches ? 250 : to ? 3300 : 1350 }
  position = to * period
  score.sync(position - jump.length/1000, playing)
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
  if (jump && view.done) {
    jump = null
    requestDraw()
  }
  slider.value = position
  select('#ticks').style.setProperty('--progress', 100 * fraction(position) + '%')
  select('time').textContent = clock(position + intro)
  if (position >= duration && playing) toggle(false)
  else if (playing || jump) requestDraw()
}

play.onclick = () => toggle(!playing)
select('#overview').onclick = () => { toggle(false); go(0) }
select('#prev').onclick = () => go(Math.min(scenes.length - 1, Math.round(position / period)) - 1)
select('#next').onclick = () => go(position < 0 ? 0 : Math.round(position / period) + 1)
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
    const { scale, cx, cy } = camera
    const x = cx + (e.clientX / innerWidth - .5) * canvas.width / scale
    const y = cy + (e.clientY / innerHeight - .5) * canvas.height / scale
    const dish = scenes.findIndex(s => s !== table && Math.hypot((s.x-x) / s.width, (s.y-y) / (s.height ?? s.width)) < .53)
    if (dish > 0) go(dish)
    else play.click()
  } else play.click()
}
