'use strict';
// Window Seat · a 16-bar waltz. Bass, left-hand voicing and treble entries in beats.
const bars=[
 [39,[55,58,62],[[0,70],[.67,75],[1,77],[2,74],[2.66,70]]],
 [43,[53,59,65],[[0,68],[1.67,67],[2,65]]],
 [36,[51,58,62],[[0,63],[.67,67],[1,70],[2.33,74]]],
 [34,[50,55,60],[[0,72],[1,70],[1.67,67]]],
 [44,[55,60,63],[[0,67],[.67,70],[1,75],[2,79]]],
 [37,[53,59,63],[[0,77],[1.33,75],[1.67,74],[2,71]]],
 [43,[53,58,62],[[0,70],[2,65],[2.67,67]]],
 [36,[52,58,61],[[0,68],[1,67],[1.67,64],[2.67,67]]],
 [41,[51,56,60],[[0,68],[1.67,72],[2,75],[2.67,79]]],
 [34,[50,56,60],[[0,77],[1,74],[1.67,72],[2,70]]],
 [39,[50,55,58],[[0,67],[.67,70],[1,75],[2,77],[2.67,74]]],
 [36,[52,58,63],[[0,75],[1,73],[2,70]]],
 [41,[51,56,60],[[0,68],[.67,67],[1,65],[2.33,63]]],
 [34,[50,56,62],[[0,62],[.67,65],[1,68],[1.67,72],[2,77]]],
 [39,[55,58,62],[[0,75],[1.67,70],[2,67]]],
 [34,[50,56,60],[[0,65],[2.33,62],[2.67,65]]]
];
const beatLength=60/88,period=bars.length*3*beatLength,score=[];
for(const [bar,[bass,chord,melody]] of bars.entries()){
 function add(beat,key,length,volume,hand){
  score.push({time:(bar*3+beat)*beatLength,key,length:length*beatLength,volume,hand})
 }
 add(0,bass,2.7,.36,0);
 chord.forEach((key,i)=>{
  add(.91+i*.043,key,1.86,.18+i*.025,0);
  if(bar%4===1)add(2.1+i*.025,key,.61,.102,0)
 });
 melody.forEach(([beat,key],i)=>{
  const length=(melody[i+1]?.[0]??3)-beat;
  add(beat+.015,key,length+.18,.42+.042*cos(i*3+bar),1)
 })
}
score.sort((a,b)=>a.time-b.time);
let samples,master,verb,scheduledTo=-1,noiseBuffer,pianoInput;
function roomAudio(){
 master=sound.createGain();master.gain.value=1.35;
 const warmth=sound.createBiquadFilter();warmth.type='lowpass';warmth.frequency.value=4900;
 const comp=sound.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;
 pianoInput=warmth;master.connect(warmth).connect(comp).connect(sound.destination);
 verb=sound.createConvolver();
 const impulse=sound.createBuffer(2,sound.sampleRate*1.8,sound.sampleRate);
 for(let ch=0;ch<2;ch++){
  const a=impulse.getChannelData(ch);
  for(let i=0;i<a.length;i++)a[i]=i<900?0:(Math.random()*2-1)*(1-i/a.length)**4
 }
 verb.buffer=impulse;
 const send=sound.createGain();send.gain.value=.23;
 warmth.connect(verb).connect(send).connect(comp)
}
function loadPiano(){
 if(samples||!sound)return;
 samples=[];
 // Decode in small groups to bound temporary memory on phones.
 async function decode(i){
  const s=pianoSamples[i];
  const bytes=Uint8Array.from(atob(s),v=>v.charCodeAt(0));
  const decoded=await sound.decodeAudioData(bytes.buffer);
  // The longest sustained chord lasts under two seconds.
  const sample=sound.createBuffer(decoded.numberOfChannels,min(decoded.length,decoded.sampleRate*4),decoded.sampleRate);
  for(let channel=0;channel<sample.numberOfChannels;channel++)sample.copyToChannel(decoded.getChannelData(channel),channel);
  samples[i]=sample;
  if(i+3<pianoSamples.length)decode(i+3)
 }
 for(let i=0;i<3;i++)decode(i)
}
function playKey(ctx,bus,buffers,n,when){
 const index=clamp(Math.round((n.key-36)/3),0,14);
 if(!buffers[index])return;
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buffers[index];source.playbackRate.value=2**((n.key-36-index*3)/12);
 gain.gain.setValueAtTime(n.volume,when);
 gain.gain.setTargetAtTime(0,when+n.length,.12);
 source.connect(gain).connect(bus);source.start(when);source.stop(when+n.length+.84)
}
function stopKeys(){
 scheduledTo=-1;
 if(!master)return;
 const old=master;
 old.gain.setTargetAtTime(0,sound.currentTime,.022);
 master=sound.createGain();master.gain.value=1.35;master.connect(pianoInput);
 setTimeout(()=>old.disconnect(),250)
}
function perform(u){
 if(storyPaused||sound?.state!=='running')return;
 loadPiano();
 const start=scheduledTo<0?u-.18:scheduledTo;
 // Schedule ahead on the audio clock to preserve the swing between frames.
 const limit=u+.165;
 for(const n of score){
  const event=n.time+Math.ceil((start-n.time)/period)*period;
  if(event>=start&&event<limit)playKey(sound,master,samples,n,sound.currentTime+max(0,event-u))
 }
 scheduledTo=limit
}
function clickSound(delay,frequency,duration,volume){
 if(sound?.state!=='running')return;
 const src=sound.createBufferSource(),filter=sound.createBiquadFilter(),gain=sound.createGain();
 src.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.9;
 const now=sound.currentTime+delay;
 gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
 src.connect(filter).connect(gain).connect(sound.destination);src.start(now,Math.random());src.stop(now+duration)
}
function shutter(){
 for(const [i,hz] of [2400,590,3600,850].entries())clickSound([0,.013,.113,.126][i],hz,.092,.8)
}
function bell(hz,volume){
 if(sound?.state!=='running')return;
 for(const harmonic of [1,2.02,3.95]){
  const ring=sound.createOscillator(),gain=sound.createGain(),now=sound.currentTime;
  ring.frequency.value=hz*harmonic;
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.linearRampToValueAtTime(volume/harmonic,now+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,now+1.6/harmonic);
  ring.connect(gain).connect(sound.destination);ring.start();ring.stop(now+1.7)
 }
}
let lastStreetBeat=-1;
function streetSound(trainX){
 const step=floor(t*4);
 if(step===lastStreetBeat||following!==null||late())return;
 lastStreetBeat=step;
 const close=max(0,1-abs(trainX-focusX)/530);
 if(close>0&&step%3===0){
  clickSound(0,182,.17,.17*close);clickSound(.09,360,.12,.1*close)
 }
 if(step%104===44)bell(1046,.009);
 if(step%104===46)bell(784,.008)
}
function kitchenSound(u){
 const index=u<.7?0:u<1.6?1:u<4.07?2:3;
 if(index!==lastBeat&&!storyPaused&&index>0){
  clickSound(0,index===1?820:320,.17,.55);
  clickSound(.046,1600,.24,.26);
  if(index===3)clickSound(.14,275,.35,.38)
 }
 lastBeat=index
}
