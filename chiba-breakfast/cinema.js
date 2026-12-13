// Four exposures per sheet. The outlines isolate near surfaces for parallax.
const stills = [0,1,2,3].map(i => {
  const image = new Image()
  image.src = 'art/' + i + '.png'
  return image
})
const horizons = {
  0: 'M0 177 L768 177',
  2: 'M0 248 Q110 208 254 216 Q314 130 415 205 Q462 224 481 275 Q620 270 768 316',
  3: 'M0 301 Q170 147 262 149 L351 246 L768 404',
  4: 'M0 210 Q156 218 309 126 L318 136 L274 225 Q308 182 355 181 L405 186 Q432 236 464 192 Q548 140 576 224 Q674 193 604 300 L768 323',
  5: 'M0 370 L206 371 Q245 324 351 326 L331 192 Q340 143 519 144 L503 105 Q557 28 681 76 L768 62',
  6: 'M0 139 Q130 52 310 99 T768 166',
  7: 'M0 423 L247 392 L139 0 H739 L622 388 L768 411',
  8: 'M0 512 L125 433 Q81 172 501 120 L494 78 Q479 6 768 40',
  9: 'M0 274 Q158 53 427 120 L768 104',
  10: 'M0 298 L84 242 L24 24 L93 46 L67 0 H385 L400 191 Q460 118 555 125 Q611 158 768 226',
  11: 'M0 154 Q471 108 768 230',
  14: 'M0 295 Q116 48 314 259 L408 247 Q527 49 729 248 L768 282'
}
const near = Object.fromEntries(Object.entries(horizons).map(([i,path]) =>
  [i, new Path2D(path + ' L768 520 H0Z')]))
const ramp = (a,b,t) => ease(clamp((t-a)/(b-a)))
const noise = i => Math.abs(Math.sin(i*71.413 + .752)*7345.83) % 1

function glow(x,y,r,color,alpha) {
  const fill = ctx.createRadialGradient(x,y,0,x,y,r)
  fill.addColorStop(0,color)
  fill.addColorStop(1,color + '00')
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = fill
  ctx.fillRect(x-r,y-r,r*2,r*2)
  ctx.restore()
}

function exposure(id, progress, alpha, time) {
  if (alpha <= 0) return
  const w = canvas.width, h = canvas.height
  const image = stills[Math.floor(id/4)]
  const x = id%2 * 768 + 4, y = Math.floor(id%4/2)*512 + 4
  const pan = progress - .5
  const focus = [.46,.52,.48,.52,.53,.67,.5,.56,.58,.53,.42,.56,.43,.47,.45,.55][id]
  const zoom = id === 0 ? 1 + 1.85*(1-progress)**2 : 1.08 + progress*.28
  const scale = Math.max(w/768,h/512)*zoom
  const offset = pan*(id%2 ? -1 : 1)*(id === 12 ? .16 : 1)
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(w/2,h/2)
  ctx.scale(scale,scale)
  ctx.translate(-384 + (768-w/scale)*(.5-focus+offset*.32),
    -256 + (512-h/scale)*(id === 0 ? .27-progress*.5 : pan*.23))
  ctx.drawImage(image,x,y,760,504,0,0,768,512)
  if (near[id]) {
    // Move the near plane out over the distant plate as the lens passes it.
    ctx.save()
    ctx.translate(384+offset*22,256-9*progress)
    ctx.scale(1.036,1.036)
    ctx.translate(-384,-256)
    ctx.clip(near[id])
    ctx.drawImage(image,x,y,760,504,0,0,768,512)
    ctx.restore()
  }
  if (id === 12 || id === 11 || id === 13) {
    ctx.globalCompositeOperation = 'screen'
    for (let i=0; i<145; i++) {
      const depth = noise(i)
      const px = (id === 12 ? 328 : 415) + (noise(i+170)-.5)*(65+depth*300)
      const py = (id === 12 ? 288 : id === 11 ? 251 : 224) + depth*(id === 11 ? 93 : 173)
      ctx.globalAlpha = alpha*.53*Math.max(0,Math.sin(time*3.5+i*9))**4
      ctx.fillStyle = '#ffe7a6'
      ctx.fillRect(px+Math.sin(i+time)*5,py+Math.cos(time*2+i)*2,3+depth*11,.7+depth)
    }
  }
  ctx.restore()
}

// Advect successive puffs along the same rising plume. Older puffs spread and fade.
function mist(time, density, base=.64) {
  const w = canvas.width, h = canvas.height
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  for (let stream=0; stream<3; stream++) {
    for (let i=0; i<24; i++) {
      const age = (time*.27 + (i+stream*.33)/24)%1
      const phase = time*1.3 - age*7 + stream*2
      const x = .5 + (stream-1)*.105 + Math.sin(phase)*(.016+age*.065) + age*.055
      const y = base-age*.64
      const size = (.024 + age*.11) * Math.min(w,h)
      glow(x*w,y*h,size,'#fff5de',density*.075*Math.sin(Math.PI*age))
    }
  }
  ctx.restore()
}

// Project a twisting strip around the optical axis. A turn passes over the
// lens between the salad and the salmon, following their orange striations.
function ribbon(t) {
  const w = canvas.width, h = canvas.height
  ctx.save()
  ctx.translate(w/2,h/2)
  ctx.globalAlpha = ramp(0,.2,t)*ramp(1,.76,t)
  const span = Math.max(w,h)
  let previous
  for (let i=0;i<=460;i++) {
    const u = i/460
    const angle = u*9 - 7*t
    const z = 4.2 - 4.17*u
    const r = span/z
    const x = r*(.43*Math.cos(angle)+1.7*(t-.52))
    const y = r*(.37*Math.sin(angle)-.16)
    const width = r*(.019+.041*Math.cos(angle*1.4)**2)
    const dx = width*Math.cos(angle+.4), dy = width*Math.sin(angle+.4)
    if (previous) {
      const light = 47+15*Math.cos(angle*2)
      const band = ctx.createLinearGradient(x-dx,y-dy,x+dx,y+dy)
      for (const [at,shine] of [[0,30],[.06,12],[.32,6],[.74,0],[.96,-6],[1,22]]) {
        band.addColorStop(at,'hsl(' + (24+5*Math.sin(angle)) + ' 96% ' + (light+shine) + '%)')
      }
      ctx.fillStyle = band
      ctx.strokeStyle = ctx.fillStyle
      ctx.lineWidth = .8
      ctx.beginPath()
      ctx.moveTo(previous[0],previous[1])
      ctx.lineTo(x+dx,y+dy)
      ctx.lineTo(x-dx,y-dy)
      ctx.lineTo(previous[2],previous[3])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    previous = [x+dx,y+dy,x-dx,y-dy]
  }
  ctx.restore()
}

function petals(t, gold) {
  const w=canvas.width, h=canvas.height
  ctx.save()
  for (let i=0;i<34;i++) {
    const age = (noise(i)+t*.84)%1
    const depth = 1/(1.18-age)
    const x = .5 + (noise(i+41)-.5)*depth + Math.sin(5*age+i)*.13
    const y = -.16 + age*1.4 + .13*Math.cos(7*age+i)
    const size = Math.min(w,h)*depth*(gold ? .011 : .023)
    ctx.save()
    ctx.globalAlpha = ramp(0,.3,t)*ramp(1,.62,t)*.86
    ctx.translate(x*w,y*h)
    ctx.rotate(age*5+i)
    ctx.scale(size,size*Math.cos(i+age*8))
    const fill = ctx.createLinearGradient(-1,0,1,0)
    fill.addColorStop(0,gold?'#ac5817':'#d97873')
    fill.addColorStop(.6,gold?'#ffcf60':'#ffdacf')
    fill.addColorStop(1,'#fff5cd')
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.moveTo(-1,0)
    ctx.bezierCurveTo(-.35,-.8,1.25,-.7,.94,0)
    ctx.bezierCurveTo(1.25,.7,-.35,.8,-1,0)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}

function liftLid(t, soup) {
  const w = canvas.width, h = canvas.height
  const p = ramp(.76,1,t)
  const radius = Math.min(w*.59,h*.73)
  ctx.save()
  ctx.translate(w*(.5+.48*p), h*(.46-1.37*p))
  ctx.rotate(p*.46)
  ctx.scale(1+p*.25,1-p*.43)
  ctx.globalAlpha = ramp(.65,.755,t)
  ctx.shadowColor = '#160602bb'
  ctx.shadowBlur = radius*.16
  ctx.shadowOffsetY = radius*.09
  ctx.fillStyle = soup ? '#681607' : '#f8eddc'
  ctx.beginPath()
  ctx.arc(0,0,radius,0,Math.PI*2)
  ctx.fill()
  ctx.clip()
  ctx.shadowColor = 'transparent'
  const [x,y,r] = soup ? [549,604,65] : [901,410,50]
  ctx.drawImage(overhead,(x-r)*4,(y-r)*4,r*8,r*8,-radius,-radius,2*radius,2*radius)
  ctx.restore()
}

// A drop falls into the tea. Expanding capillary waves expose the painted bay.
function inkPool(t,time) {
  const w = canvas.width, h = canvas.height
  const x=w*.48, y=h*.59
  const hit = .49
  const radius = Math.min(w,h)*.027
  if (t < hit) {
    const p = ramp(.29,hit,t)
    const top = mix(-radius,y,p*p)
    ctx.save()
    ctx.fillStyle = '#fdd79378'
    ctx.strokeStyle = '#fff8d6cd'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(x,top,radius,radius*(1+.33*p),0,0,Math.PI*2)
    ctx.fill()
    ctx.stroke()
    glow(x-radius*.34,top-radius*.51,.48*radius,'#ffffff',1)
    ctx.restore()
    return
  }
  ctx.save()
  const r = Math.hypot(w,h)*.78*ramp(hit,.76,t)
  ctx.beginPath()
  ctx.ellipse(x,y,r,r*.82,0,0,Math.PI*2)
  ctx.clip()
  exposure(13,ramp(hit,.95,t),ramp(.94,.78,t),time)
  ctx.restore()
  ctx.save()
  for (let i=0;i<4;i++) {
    const wave = r - radius*i*2.3
    if (wave <= 0) continue
    ctx.strokeStyle = i%2 ? '#97732d' : '#fffadc'
    ctx.globalAlpha = .67*ramp(.76,.55,t)
    ctx.lineWidth = radius*.14
    ctx.beginPath()
    ctx.ellipse(x,y,wave,wave*.82,0,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.restore()
}

function dawn(t,time) {
  const w=canvas.width, h=canvas.height
  exposure(12,ramp(0,.53,t),ramp(.69,.5,t),time)
  ctx.save()
  ctx.fillStyle='#422f2c'
  for (let i=0;i<5;i++) {
    const phase = 24*t+i*2.4
    const x = .08 + t*1.33 + i*.068
    const y = .29 - .08*Math.sin(t*4+i*.72)
    const size = Math.min(w,h)*(.015+noise(i)*.016)
    ctx.save()
    ctx.translate(w*x,h*y)
    ctx.scale(size,size)
    ctx.globalAlpha = .8*ramp(.4,.28,t)
    for (const side of [-1,1]) {
      const tip = Math.sin(phase)*.68
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.quadraticCurveTo(side*.37,-.38,side,tip)
      ctx.quadraticCurveTo(side*.35,-.24,0,.14)
      ctx.fill()
    }
    ctx.restore()
  }
  ctx.restore()
  exposure(0,ramp(.29,.8,t),ramp(.35,.48,t)*ramp(.96,.79,t),time)
  if (t>.69 && t<.975) crane(ramp(.69,.975,t))
  glow(.44*w,.44*h,w*.6,'#ffd1a0',.42*Math.exp(-(((t-.42)*13)**2)))
}

// Project the tabletop in horizontal strips as the camera rises to vertical.
// Each row shares a depth, so its perspective scale is constant from left to right.
function crane(p) {
  const w=canvas.width, h=canvas.height
  const {scale,cy}=camera
  const tilt = (1-p)*1.08
  const range = mix(Math.max(w,h*1.3),1000*scale,p)
  const center = mix(h*.64,h/2+(375-cy)*scale,p)
  const focal = range*1.37
  const project = y => {
    const distance = (y-.5)*range*.75
    const factor = focal/(focal-distance*Math.sin(tilt))
    return [range*factor,center+distance*Math.cos(tilt)*factor]
  }
  ctx.save()
  ctx.globalAlpha = ramp(.2,.57,p)
  ctx.drawImage(backdrop,0,0,w,h)
  const rows = Math.ceil(range*.3)
  let [width,top]=project(0)
  for (let i=0;i<rows;i++) {
    const [next,bottom]=project((i+1)/rows)
    ctx.globalAlpha = ramp(.01,.54,p)*ramp(-.1,.28,i/rows + p*.5)
    ctx.drawImage(overhead,0,i*3000/rows,4000,3000/rows,(w-width)/2,top,width,bottom-top+.6)
    width=next
    top=bottom
  }
  ctx.restore()
}

function cinematography(view,time) {
  const w=canvas.width,h=canvas.height
  ctx.save()
  if (view.opening != null) {
    dawn(view.opening,time)
  } else if (view.travel) {
    const {to,t} = view.travel
    const id = [0,1,6,7,2,3,4,5,10,9,11,8,14,0][to]
    const enter = [6,8,11].includes(id) ? .12 : .32
    const exit = id === 5 || id === 8 ? .75 : .91
    const amount = ramp(enter,enter+.12,t)*ramp(exit,exit-.105,t)
    const progress = ramp(enter-.09,.97,t)
    exposure(id,progress,amount,time)
    if (id === 6) ribbon(ramp(.01,.52,t))
    if ([2,4,9,10].includes(id)) petals(progress,false)
    if (id === 11) inkPool(t,time)
    if (id === 8) {
      exposure(15,t,ramp(.39,.5,t)*ramp(.74,.63,t),time)
      petals(t,true)
    }
    if (id === 5 || id === 8) liftLid(t,id === 8)
    if ([5,8,11].includes(id)) mist(time,1.8*amount+2*ramp(.67,.82,t)*ramp(1,.84,t))
    if (id === 7 || id === 3 || id === 0) {
      ctx.globalCompositeOperation='screen'
      glow(w*(1-t),h*.46,w*.41,'#ffb86a',amount*.55)
    }
  }
  if ([5,6,9].includes(scenes[view.index].photo)) mist(time,view.opacity*.8)
  ctx.globalCompositeOperation='screen'
  glow(w*(.24+.45*Math.sin(time*.29)),.08*h,w*.69,'#ffb564',.125)
  ctx.restore()
}
