'use strict';
const locals=[
 ['Yui','Florist','She buys the first ranunculus at the market before the trains fill up.','She’s delivering a bouquet to the tiny coffee shop. The owner orders one every Friday.','The last bouquet didn’t sell. She’s taking it to her grandmother.','She’s on her way to catch the first train to the flower market.'],
 ['Ren','Jazz pianist','He’s headed home after the last set. A melody is still circling in his head.','He’s looking for a secondhand record he spotted in a shop window.','His trio plays upstairs at nine. There’s just enough time for a bowl of ramen.','The encore ran long. He’s walking home with the drummer’s umbrella.'],
 ['Aoi','Station attendant','She’s heading to the platform for the morning rush.','A passenger left a little red backpack. She’s taking it to lost property.','She’s off duty and meeting her sister for yakitori under the tracks.','The last train has gone. She’s checking the street for stranded passengers.'],
 ['Haru','Baker','He’s taking a tray of warm milk bread to the café next door.','He’s off to watch his daughter rehearse for her first recital.','Tomorrow’s dough is resting. He’s heading to karaoke with his old classmates.','The street is quiet. His shift starts in ten minutes.'],
 ['Nao','Photographer','She’s looking for a rooftop with a clear view of the tower.','She’s getting a roll of film developed across the street.','She has one frame left and is waiting for a train to pass between the neon signs.','Her night walk always ends with a canned coffee from the vending machine.'],
 ['Sora','Line cook','He’s picking up scallions for the lunch rush.','He’s dropping off a bowl of noodles for the barber two doors down.','The soup sold out early. He’s headed to the station to surprise his partner.','He’s bringing the spare keys back to the ramen shop.'],
 ['Emi','Illustrator','She’s sketching the commuters on her way to the studio.','She’s taking a stack of freshly printed postcards to a bookstore.','She’s drawing the lanterns from memory on the way home.','A deadline kept her up. She’s looking for something sweet at the corner store.'],
 ['Kota','Bike mechanic','He’s hunting for a replacement bell at the flea market.','He’s walking to lunch with a friend from the repair shop.','He has tickets to a show in Shibuya and a train to catch.','He’s headed home on foot. His own bike has a flat.']
];
const umbrellas=['#ff344a','#ffc949','#68dfe8','#c789f9','#f5ecdc','#3d71be','#ff9376','#57b481'];
let minutes=21*60+8,t=17.7,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,rate=1;
const late=()=>minutes>=60&&minutes<300;
const apartments=[];
let following=null,people=[],focusX=M,focusY=H/2,zoom=1,scale=1,vw,vh,dpr;
const clamp=(x,a,b)=>min(max(x,a),b);
function person(p){
 const {x,y,id,dir}=p;
 const color=umbrellas[id%8],coat=['#e65747','#25335b','#dcd4bf','#2e4871','#c88247','#132238'][id%6];
 const stride=sin(t*8+id)*5;
 at(x,y);c.scale(dir,1);
 oval(0,0,11,3,'#0e0c26aa');
 if(wet){
  c.globalAlpha=.21;rect(-4,2,9,21,ink);
  for(let i=0;i<5;i++)rect(sin(i*2+t*4)*4-13,22+3*i,26-i,2,color);
  c.globalAlpha=1
 }
 for(const d of [-1,1]){
  line(d*2,-16,d*stride,-2,ink,4);rect(d*stride-2,-3,6,3,'#111026')
 }
 c.translate(0,abs(stride)*.25);
 poly(coat,-5,-28,4,-28,7,-12,-7,-12);
 rect(-6,-27,2,14,'#ffffff4a');rect(-6,-25,5,10,ink);
 oval(1,-32,5,6,'#e6a477');oval(-1,-34,5.5,5,ink);rect(-6,-33,5,id%2?5:10,ink);
 line(3,-25,6,-20,coat,4);
 if(wet){
  rect(6,-41,1,22,'#251936');rect(5,-23,3,3,gold);
  rect(2,-52,2,5,ink);
  c.fillStyle=color;c.beginPath();c.moveTo(-16,-36);c.bezierCurveTo(-13,-54,18,-54,22,-36);
  for(let i=22;i>-16;i-=9.5)c.quadraticCurveTo(i-5,-40,i-9.5,-36);c.fill();
  poly('#10103255',3,-49,13,-36,22,-36);line(3,-49,-6,-37,'#ffffff77');
  line(-9,-44,-13,-40,'#fff7de',1.5)
 }
 end();
}
function pedestrians(){
 people=[];
 for(let i=0;i<38;i++){
  if(late()&&i>9&&following!==i)continue;
  const speed=17+i%7*1.9;
  const nearSide=i%5===4,left=nearSide?590:50,length=W-50-left;
  const pos=(i*787+sin(i*71)*42+815)%length;
  const path=((i%2?pos:2*length-pos)+(t-16)*speed)%(2*length);
  const dir=path<length?1:-1,x=left+(dir===1?path:2*length-path);
  const y=street(x)+(nearSide?218+i%3*10:-21-i%4*9);
  people.push({x,y,id:i,dir})
 }
 for(let i=0;i<4;i++){
  if(late()&&following!==38+i)continue;
  const seconds=t+52-11-i*1.15,phase=seconds%26;
  const d=(floor(seconds/26)+i)%2?-1:1;
  const z=-34+250*(d===1?min(1,phase/8):max(0,1-phase/8));
  const side=i<2?-1:1;
  const x=1007+z*.7+i*17+side*max(0,9-abs(phase-17))*26;
  people.push({x,y:street(x)+z,id:38+i,dir:phase<8?d:phase<17?side:-side})
 }
 people.sort((a,b)=>a.y-b.y)
}
function car(x,y,dir,id){
 const color=['#14172c','#e0d9cf','#f8a13a','#194550','#723951'][id%5],taxi=id%2===0;
 at(x,y,-.18);c.scale(dir,1);
 oval(0,0,62,8,'#06081abb');
 if(wet){
  oval(0,7,47,8,'#120f2688');
  for(let i=0;i<8;i++){
   const a=sin(i*2+t*5)*4;
   rect(a-51,6+i*3,9,2,'#ff382856');rect(a+43,6+i*3,16,2,'#ffe6a870')
  }
 }
 poly(color,-54,-4,-56,-24,-38,-28,-22,-46,15,-46,36,-28,56,-23,58,-5);
 poly('#364161',-34,-28,-21,-43,13,-43,29,-28);
 poly('#71668a',-33,-28,-20,-43,-1,-43,-16,-28);
 rect(-6,-44,3,17,color);oval(10,-35,4,5,ink);rect(6,-31,12,4,ink);
 line(-54,-24,54,-24,'#ffe6cfaa',1.5);
 if(taxi){
  rect(-54,-21,109,3,'#f8cc6e');rect(-12,-52,19,6,'#fff0bc');glow(-3,-50,13,'#ffca70',.4);
  c.scale(dir,1);text('TAXI',-dir,-12,8,gold);c.scale(dir,1)
 }
 for(const a of [-34,34]){
  oval(a,-6,10,10,ink);oval(a,-6,5,5,'#8f8b9b');oval(a,-6,3,3,'#424360')
 }
 rect(-56,-22,8,8,red);glow(-54,-17,30,'#ff210e',.74);
 rect(46,-21,12,6,'#fffbd0');glow(55,-18,44,'#ffc77a',.62);
 poly('#ffe7af22',55,-21,159,-6,142,12,56,-13);end()
}
function traffic(){
 const phase=t%26,signal=phase<9?0:phase<10?1:2;
 for(const x of [981,1144]){
  const y=street(x)-95;
  for(let j=0;j<3;j++)oval(x-7+j*9,y,3,3,j===signal?['#39ffe8',gold,red][j]:'#524257');
  glow(x-7+signal*9,y,19,['#2effbd',gold,red][signal],.65)
 }
 for(const d of [1,-1]){
  const lane=d===1?54:133,stop=1033+.7*lane;
  for(const elapsed of [phase,phase-26]){
   // Approach the red light, wait at the stop line, then accelerate.
   const moving=elapsed<0?min(0,elapsed+8):elapsed<1?elapsed*elapsed/2:elapsed-.5;
   for(let i=0;i<(late()?2:7);i++){
    const distance=-144-i*168+moving*170;
    const x=stop+d*distance;
    const cycle=Math.round((t-elapsed)/26);
    if(x>-100&&x<W+100)car(x,street(x)+lane,d,i+(d===1?0:3)+cycle)
   }
  }
 }
}
function drizzle(){
 if(!wet)return;
 c.lineWidth=1;c.strokeStyle='#def2ff50';c.beginPath();
 for(let i=0;i<1450;i++){
  const x=(i*733+W-(t*64)%W)%W,y=(i*59+t*(400+i%13*19))%H;
  c.moveTo(x,y);c.lineTo(x-1.5,y+8+i%10)
 }
 c.stroke();
 for(let i=0;i<120;i++){
  const a=t*2.3+i,x=(i*883+floor(a)*87)%W,y=street(x)+i*29%190;
  c.strokeStyle='rgba(255,235,241,'+(1-a%1)*.48+')';c.beginPath();c.ellipse(x,y,7*(a%1),2*(a%1),-.18,0,PI*2);c.stroke()
 }
}
const story=$('article'),slider=$('input');
function storyText(){
 if(following===null)return;
 const [name,job,...chapters]=locals[following%locals.length];
 story.querySelector('h2').textContent=name+' · '+job;
 story.querySelector('p').textContent=chapters[minutes<300||minutes>=1380?3:minutes<660?0:minutes<1020?1:2]
}
function follow(id){
 following=id;story.hidden=id===null;
 if(id!==null){storyText();zoom=max(zoom,1.55)}
 else zoom=1
}
function next(){
 const ids=people.filter(p=>p.id<38&&abs(p.x-focusX)<vw/scale*.48).sort((a,b)=>abs(a.x-focusX)-abs(b.x-focusX));
 const target=following===null?ids[0]:people.filter(p=>p.id<38&&p.id%8===(following+1)%8)
  .sort((a,b)=>abs(a.x-focusX)-abs(b.x-focusX))[0];
 follow(target?.id??0)
}
function resize(){
 stillFrame=null;
 vw=innerWidth;vh=innerHeight;dpr=min(devicePixelRatio,2);
 screenCanvas.width=vw*dpr;screenCanvas.height=vh*dpr
}
let backdrop,front,near,lightKey;
function scenery(){
 const sun=clamp((min(minutes-285,1175-minutes))/125,0,1);
 const level=Math.round(sun*16)/16;
 const key=level+'-'+wet+'-'+late();
 if(lightKey===key)return;
 day=level;dusk=4*day*(1-day);lightKey=key;seed=22;
 backdrop=layer(backdrop);skyline();bridge();
 apartments.length=0;front=layer(front);shops();
 if(wet){
  // Use the foreground buffer as scratch space before drawing the roofs.
  near=layer(near);c.drawImage(front,0,0,W,H);
  c=front.getContext('2d');reflections(near)
 }
 near=layer(near);foreground()
}
function neighborhood(){
 // Window light and silhouettes sit behind the balcony railings.
 for(const [x,y] of apartments){
  at(x,y,-.18);
  const cycle=sin(x*28+t*.47);
  const shade=late()?.85:day*.39+max(0,cycle-.88)*4;
  c.globalAlpha=shade;rect(0,0,33,27,ink);c.globalAlpha=1;
  if(shade<.4){
   const a=16+sin(y+t*.7)*13;
   oval(a,15,3.5,4.5,'#281832');rect(a-4,19,8,8,'#281832');
   rect(15,0,2,27,ink);rect(0,17,33,2,ink)
  }
  end()
 }
 // Steam drifts up beyond the ramen counter.
 for(let i=0;i<16;i++){
  const a=(t*.31+i/16)%1;
  c.globalAlpha=sin(a*PI)*.075;
  oval(877+sin(7*a+t)*10+a*14,514-a*71,4+a*16,4+a*9,'#fff1d6')
 }
 c.globalAlpha=1
}
function render(dt){
 scenery();pedestrians();
 scale=max(vw/W,vh/H)*zoom;
 const actor=people.find(p=>p.id===following);
 if(following!==null&&!actor)follow(null);
 if(actor){
  story.classList.toggle('above',actor.y>695);
  const a=1-Math.exp(-dt*6);
  focusX+=(actor.x-focusX)*a;focusY+=(actor.y+vh*.08/scale-focusY)*a
 }
 const dx=vw/(scale*2),dy=vh/(scale*2);
 focusX=clamp(focusX,dx,W-dx);focusY=clamp(focusY,dy,H-dy);
 if(zoom===1&&dy>388)focusY=min(focusY,dy+12);
 c=screenCtx;const s=scale*dpr;
 c.setTransform(s,0,0,s,(dx-focusX)*s,(dy-focusY)*s);
 c.drawImage(backdrop,0,0,W,H);if(!late())train(t);
 c.drawImage(front,0,0,W,H);neighborhood();
 for(const p of people)if(p.y<street(p.x))person(p);
 traffic();
 for(const p of people)if(p.y>=street(p.x))person(p);
 c.drawImage(near,0,0,W,H);drizzle();
 const midnight=max(0,1-abs((minutes+570)%1440-720)/240);
 if(midnight){c.globalAlpha=midnight*.53;rect(0,0,W,H,'#080c33');c.globalAlpha=1}
 if(day){
  c.globalAlpha=day*.18;
  rect(0,0,W,H,grad(0,810,minutes<720?'#adebff':'#fff2d6','#ffddad00'));
  c.globalAlpha=1
 }
 if(actor){
  const {x,y}=actor;
  glow(x,y-69,28,'#ff6439',.6);
  oval(x,y-75,10,10,'#fff5da');poly('#fff5da',x-9,y-71,x+9,y-71,x,y-58);
  oval(x,y-75,6,6,'#ff493c')
 }
}
const icons={
 play:'M6 4L19 12 6 20Z',pause:'M6 5H10V19H6Z M14 5H18V19H14Z',
 audio:'M11 5L6 9H3V15H6L11 19Z M16 9Q19 12 16 15 M19 6Q25 12 19 18',
 mute:'M11 5L6 9H3V15H6L11 19Z M16 10L21 15M21 10L16 15',
 rain:'M6 14a4 4 0 0 1 0-8A6 6 0 0 1 17 7a3.5 3.5 0 0 1 1 7M10 13l-2 5m7-5-3 8m6-4-1 3',
 full:'M4 9V4H9M15 4H20V9M4 15V20H9M15 20H20V15',
 in:'M5 12H19M12 5V19',out:'M5 12H19',close:'M6 6L18 18M18 6L6 18',
 locals:'M9 4a3.5 3.5 0 1 0 .01 0M2 20v-2a7 5 0 0 1 14 0v2M16 4a3.5 3.5 0 0 1 0 7M18 14q4 1 4 6'
};
function icon(id,key=id){
 const button=$('#'+id);
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>'+(id==='locals'?'Meet a local':'');
 button.title=button.ariaLabel||button.textContent
}
function playback(){
 $('#play').ariaLabel=playing?'Pause':'Play';icon('play',playing?'pause':'play')
}
for(const id of ['rain','full','in','out','locals','close'])icon(id);
icon('audio','mute');playback();
$('#play').onclick=()=>{playing=!playing;playback()};
$('#speed').onclick=()=>{rate=rate===1?10:rate===10?60:1;$('#speed').textContent=rate+'×'};
$('#rain').onclick=()=>{$('#rain').ariaPressed=String(wet=!wet)};
$('#locals').onclick=$('#next').onclick=next;
$('#close').onclick=()=>follow(null);
$('#full').hidden=!document.fullscreenEnabled;
if(!document.fullscreenEnabled)$('#full').style.display='none';
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
function magnify(k){zoom=clamp(zoom*k,1,3.6)}
$('#in').onclick=()=>magnify(1.3);$('#out').onclick=()=>magnify(1/1.3);
slider.oninput=()=>{minutes=+slider.value;clock()};
function clock(){
 const time=[floor(minutes/60),floor(minutes%60)].map(n=>String(n).padStart(2,'0')).join(':');
 $('time').textContent=time;slider.value=floor(minutes);slider.ariaValueText=time;storyText()
}
let pointers=new Map(),moved=false,start;
function span(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
screenCanvas.onpointerdown=e=>{
 screenCanvas.setPointerCapture(e.pointerId);
 if(!pointers.size){start=e;moved=false}
 pointers.set(e.pointerId,e)
};
screenCanvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);
 if(!old)return;
 if(pointers.size===2){
  const d=span();pointers.set(e.pointerId,e);
  if(d)magnify(span()/d);moved=true
 }else{
  if(Math.hypot(start.x-e.x,start.y-e.y)>5)moved=true;
  if(moved){if(following!==null){following=null;story.hidden=true}
   focusX-=(e.x-old.x)/scale;focusY-=(e.y-old.y)/scale}
  pointers.set(e.pointerId,e)
 }
};
screenCanvas.onpointercancel=e=>{pointers.delete(e.pointerId);moved=true};
screenCanvas.onpointerup=e=>{
 pointers.delete(e.pointerId);
 if(moved)return;
 const x=focusX+(e.x-vw/2)/scale,y=focusY+(e.y-vh/2)/scale;
 const dist=p=>Math.hypot(x-p.x,y-p.y+24);
 const p=people.slice().sort((a,b)=>dist(a)-dist(b))[0];
 if(dist(p)<max(36,35/scale))follow(p.id);
 else if(following!==null)follow(null)
};
screenCanvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))};
window.onresize=resize;
window.onkeydown=e=>{if(e.key==='Escape')follow(null)};
let sound,rainVolume,rumble;
function ambience(){
 sound=new AudioContext();
 const noise=sound.createBuffer(1,sound.sampleRate*3,sound.sampleRate);
 const data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 function band(freq){
  const src=sound.createBufferSource(),filter=sound.createBiquadFilter(),gain=sound.createGain();
  src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.value=freq;
  gain.gain.value=0;src.connect(filter).connect(gain).connect(sound.destination);src.start();return gain.gain
 }
 rainVolume=band(2650);rumble=band(145)
}
$('#audio').onclick=async()=>{
 if(!sound)ambience();
 const enabled=$('#audio').ariaPressed!=='true';
 if(enabled)await sound.resume();else await sound.suspend();
 $('#audio').ariaPressed=String(enabled);icon('audio',enabled?'audio':'mute')
};
let last=0,stillFrame;
function animate(now){
 const dt=min(.08,(now-last)/1000);last=now;
 const prev=floor(minutes);
 if(playing){minutes=(minutes+dt*.42*rate)%1440;t+=dt}
 if(floor(minutes)!==prev||slider.value!=floor(minutes))clock();
 const frame=playing?null:[vw,vh,minutes,wet,following,zoom,focusX.toFixed(2),focusY.toFixed(2),t].join('/');
 if(playing||frame!==stillFrame)render(dt);
 stillFrame=frame;
 if(sound&&sound.state==='running'){
  const trainX=(t*115)%(W+1450)-610;
  rainVolume.setTargetAtTime(wet?.078:.008,sound.currentTime,.25);
  rumble.setTargetAtTime(late()?.04:.1+.39*max(0,1-abs(trainX-focusX)/810),sound.currentTime,.2)
 }
 requestAnimationFrame(animate)
}
resize();clock();requestAnimationFrame(animate);
import('/_basato/comments/v1.js').then(({comments})=>comments.setHost({
 getContext:()=>({minutes,t,following,wet,focusX,focusY,zoom,label:$('time').textContent}),
 describeContext:view=>view?.label||'Tokyo',
 applyContext:view=>{
  if(!view||![view.minutes,view.t,view.focusX,view.focusY,view.zoom].every(Number.isFinite))return;
  minutes=clamp(view.minutes,0,1439);t=max(0,view.t);playing=false;playback();
  $('#rain').ariaPressed=String(wet=!!view.wet);
  follow(Number.isInteger(view.following)&&view.following>=0&&view.following<42?view.following:null);
  focusX=view.focusX;focusY=view.focusY;zoom=clamp(view.zoom,1,3.6);clock()
 }
})).catch(()=>{});
