// A quiet pentatonic score with the swell of filtered surf underneath.
const score = (() => {
  const button = document.querySelector('#sound')
  let audio, output, surf, enabled = false, timer
  function tone(time, frequency, length, volume, end = frequency) {
    const osc = audio.createOscillator()
    const env = audio.createGain()
    osc.frequency.setValueAtTime(frequency, time)
    osc.frequency.exponentialRampToValueAtTime(end,time+length)
    env.gain.setValueAtTime(0,time)
    env.gain.linearRampToValueAtTime(volume,time+.012)
    env.gain.exponentialRampToValueAtTime(.00001,time+length)
    osc.connect(env).connect(output)
    osc.start(time)
    osc.stop(time+length)
  }
  function sync(at, running) {
    if (!audio) return
    clearInterval(timer)
    const now = audio.currentTime
    if (output) {
      const old = output
      old.gain.cancelScheduledValues(now)
      old.gain.setTargetAtTime(0,now,.045)
      surf.stop(now+.35)
      setTimeout(() => old.disconnect(),350)
      output = null
    }
    if (!enabled || !running) return
    output = audio.createGain()
    output.gain.setValueAtTime(0,now)
    output.gain.linearRampToValueAtTime(.54,now+.45)
    output.connect(audio.destination)
    const buffer = audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i=0; i<samples.length; i++) samples[i]=Math.random()*2-1
    surf = audio.createBufferSource()
    surf.buffer = buffer
    surf.loop = true
    const filter = audio.createBiquadFilter()
    filter.frequency.value = 630
    filter.Q.value = -.5
    const swell = audio.createGain()
    surf.connect(filter).connect(swell).connect(output)
    surf.start()
    let beat
    const notes = [0,7,14,12, 3,10,15,19, -5,2,10,7, -2,5,12,10]
    function update() {
      const t = audio.currentTime
      const elapsed = at + intro + t-now
      const i = Math.floor(elapsed/(period/4))
      swell.gain.setTargetAtTime(.095+.06*Math.cos(elapsed*.84)+(elapsed < intro ? .14 : 0),t,.25)
      if (beat === i) return
      beat = i
      const f = 196 * 2**(notes[i%notes.length]/12)
      tone(t,f,4,.13)
      tone(t,f*2.003,1.3,.035)
      tone(t+.27,f,2,.022)
      if (i%4 === 0) {
        tone(t,f/2,6,.085)
        tone(t,1470,1.2,.017)
        tone(t,2320,.8,.008)
      }
      if (i===1 || i===40) {
        tone(t+.33,1680,.17,.011,2350)
        tone(t+.58,2110,.24,.008,1580)
      }
    }
    update()
    timer = setInterval(update,80)
  }
  button.onclick = () => {
    audio ??= new AudioContext()
    audio.resume()
    enabled = !enabled
    button.setAttribute('aria-pressed',String(enabled))
    sync(position,playing)
  }
  return { sync }
})()
