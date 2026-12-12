// A dry brush ring of individual gold filaments and flecks around the plates.
function gild(){
  const ctx = $('#halo').getContext('2d')
  ctx.translate(700,700)
  let seed = 2026
  const rand = () => (seed = seed*16807 % 2147483647)/2147483647
  const tau = Math.PI*2
  const foil = ['#fbde99','#a25d25','#fff6c3','#efb453','#cd8d33']
  for(let i=0;i<310;i++){
    const start = -1.1+rand()*.34
    const length = tau * (.13 + .87*Math.pow(rand(),.44))
    const offset = (rand()-.5)*96
    ctx.strokeStyle = foil[i%5]
    ctx.globalAlpha = .18+rand()*.6
    ctx.lineWidth = .4+rand()*2.4
    ctx.beginPath()
    for(let t=0;t<length;t+=.015){
      const a = start+t
      const r = 538+offset*(1.55-t*.22)+10*Math.sin(3*a)+rand()*1.9+t*6
      ctx.lineTo(r*Math.cos(a),r*Math.sin(a))
    }
    ctx.stroke()
  }
  for(let i=0;i<3200;i++){
    const angle = rand()*tau
    const r = 555 + (rand()-.48)*rand()*250
    const s = .5+Math.pow(rand(),6)*7
    ctx.fillStyle = foil[i%5]
    ctx.globalAlpha = .3+.6*rand()
    ctx.rotate(angle)
    ctx.fillRect(r,0,s,s*(rand()+.4))
  }
  ctx.globalAlpha=.7
  ctx.lineWidth=1.5
  ctx.beginPath()
  ctx.arc(0,0,625,0,tau)
  ctx.stroke()
}

// A few leaves describe a falling arc. Smaller particles follow each landscape.
function weather(setting){
  const sky = $('#sky')
  if(sky.dataset.setting === setting) return
  sky.dataset.setting = setting
  sky.replaceChildren()
  if(motion.matches) return
  const fire = setting === 'ember'
  const snow = setting === 'snow'
  const maple = setting === 'maple'
  const count = maple ? 34 : 54
  for(let i=0;i<count;i++){
    const leaf = maple && i<6
    const mote = document.createElement('i')
    const depth = Math.random()
    const size = leaf ? 20+depth*30 : 1+depth*(snow?3:2)
    const x = leaf ? [53,75,100,68,104,43][i] : Math.random()*100
    mote.style.left = x+'%'
    mote.style.width = size+'px'
    if(leaf) mote.innerHTML = '<svg viewBox="-53 -58 106 100"><use href="#leaf"/></svg>'
    else mote.className = 'speck'
    sky.append(mote)
    const period = (fire ? 6 : 14) * (1.45-depth*.75)*1000
    const start = leaf ? [.43,.14,.7,.89,.35,.64][i] : Math.random()
    const frames = []
    for(let k=0;k<=12;k++){
      const t = k/12
      const drift = (leaf ? -29*t : -9*t) + Math.sin(k*1.17+i)*(leaf?5:2)
      const height = fire || setting==='tide' ? 103-t*(40+depth*60) : 116*t-8
      const turn = leaf ? ' rotateZ('+(i*66+95*Math.sin(k*.93))+'deg) rotateX('+(k*36)+'deg)' : ' rotate(45deg)'
      const light = leaf ? .92 : (.35+depth*.55)*(.86+Math.sin(i+k*1.76)*.14)
      frames.push({transform:'translate3d('+drift+'vw,'+height+'dvh,0)'+turn,opacity:k===0 || k===12 ? 0 : light})
    }
    mote.animate(frames,{duration:period,iterations:Infinity,delay:-period*start})
  }
}

let audio, timer
function pluck(frequency, delay, volume){
  const t = audio.currentTime + delay
  for (const [harmonic,level] of [[1,1],[2.001,.32],[3.01,.1]]){
    const voice = audio.createOscillator()
    const gain = audio.createGain()
    voice.frequency.value = frequency * harmonic
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(volume*level,t+.012)
    gain.gain.exponentialRampToValueAtTime(.00001,t+4/harmonic)
    voice.connect(gain).connect(audio.destination)
    voice.start(t)
    voice.stop(t+4/harmonic)
  }
}
const notes = [196,220,261.63,293.66,329.63,392,440,523.25,587.33,659.26]
function cue(){
  if (!timer || document.hidden) return
  pluck(notes[chapter],0,.052)
  pluck(notes[(chapter+3)%8],.24,.024)
}
function startScene(){
  gild()
  motion.addEventListener('change',()=>{
    $('#sky').dataset.setting = ''
    weather(settings[chapter])
  })
  $('main').addEventListener('pointermove',event=>{
    if(motion.matches || event.pointerType !== 'mouse') return
    const dx = event.clientX/innerWidth-.5
    const dy = event.clientY/innerHeight-.5
    $('#halo').style.translate = (-dx*18)+'px '+(-dy*14)+'px'
    $('#dishes').style.translate = (dx*13)+'px '+(dy*11)+'px'
  })
  let beat = 0
  $('#music').onclick = () => {
    const play = !timer
    if(play){
      audio ??= new AudioContext()
      audio.resume()
      timer = setInterval(() => {
        if(document.hidden) return
        const key = [7,5,4,2,0,4,5,8,7,6,5,2,3,4,2,0][beat++%16]
        pluck(notes[key],0,.038)
        if(beat%4===1) pluck(notes[(key+3)%5]/2,0,.05)
        if(beat%4===3) pluck(notes[key+1],.46,.023)
      },1380)
      cue()
    }else{
      clearInterval(timer)
      timer = null
      audio.suspend()
    }
    $('#music').setAttribute('aria-pressed',play)
    $('#music').setAttribute('aria-label',play ? 'Mute music' : 'Play music')
  }
}
