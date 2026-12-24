// SPDX-License-Identifier: MIT
import * as T from 'three'
import {buildRaces,parseRunsText} from '../ghost-race/src/runs.js'
import {sampleRunner} from '../ghost-race/src/sample.js'
import {makeCity,bend,length,yaw} from './city.js'
import {makePack} from './runners.js'
import {drawCity} from './canvas.js'
import {progress,standings} from './pace.mjs'

const $=id=>document.getElementById(id)
const canvas=$('stage')
function message(text){
  $('msg').textContent=text
  $('msg').hidden=false
  $('msg').onclick=()=>$('msg').hidden=true
}
const renderer=canvas.getContext('webgl2',{antialias:false}) ? new T.WebGLRenderer({canvas,antialias:false}) : null
const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.08,3300)
const mirrorCam=camera.clone()
const mirror=new T.WebGLRenderTarget(1,1)
const frame=new T.WebGLRenderTarget(1,1,{
  type:renderer?.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
  generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
})
const uniforms={reflection:{value:mirror.texture},resolution:{value:new T.Vector2()},mirror:{value:0},time:{value:0},image:{value:frame.texture}}
const {deck,traffic}=makeCity(scene,uniforms), pose=makePack(scene,uniforms)
const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position,1.);}`,
  fragmentShader:`
    varying vec2 st; uniform sampler2D image,grain; uniform float time;
    void main(){
      vec3 c=textureLod(image,st,0.).rgb;
      vec3 glow=vec3(0.);
      for(int j=1;j<7;j++){
        float k=float(j);
        vec3 b=textureLod(image,st,k).rgb;
        glow+=b*max(0.,max(b.r,max(b.g,b.b))-.24)*.118;
      }
      c+=glow;
      c*=1.085-.66*dot(st-.5,st-.5);
      c+=.029*(texture2D(grain,(gl_FragCoord.xy+floor(time*13.)*71.)/256.).r-.5);
      gl_FragColor=vec4(c,1.);
    }`
})))
function resize(){
  const w=innerWidth,h=innerHeight
  const ratio=Math.min(1.75,devicePixelRatio,Math.sqrt(2300000/(w*h)))
  const W=Math.round(w*ratio), H=Math.round(h*ratio)
  if(renderer)renderer.setSize(W,H,false)
  else {canvas.width=W;canvas.height=H}
  frame.setSize(W,H)
  mirror.setSize(Math.ceil(W*.45),Math.ceil(H*.45))
  uniforms.resolution.value.set(W,H)
  camera.aspect=w/h
  camera.fov=w<h?71:57
  camera.updateProjectionMatrix()
  mirrorCam.copy(camera)
}
resize()
addEventListener('resize',resize)

const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const pretty=g=>new Date(g.iso+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const demo=sampleRunner({level:'regular',years:3,seed:42,today:new Date('2026-12-01')})
const efforts=JSON.parse($('efforts').textContent)
let adjusted=false
let races,race,field,order,focus,latest,clock=0,end=1,playing=true,view='city',intro=0
const palette=['58e6ff','7b9bff','c896ff','ff6495','ffab48','ff794a']
function dataset(data){
  const list=data===efforts ? efforts : buildRaces(data.runs,{includeIndoor:true})
  if(!list.length)return message('Include at least three runs within 12% of the same race distance.')
  races=list
  $('race').replaceChildren(...races.map(r=>new Option(r.label,r.key)))
  $('race').value=(races.find(r=>r.key==='5k')||races[0]).key
  $('demo').hidden=data===(efforts||demo)
  $('demo').textContent=efforts?'My runs':'Demo'
  $('pace').hidden=data!==efforts
  $('load').textContent=efforts?'Load ↑':'Load runs ↑'
  setup()
}
function setup(){
  race=races.find(r=>r.key===$('race').value)
  field=race.ghosts.map((g,i)=>{
    const col=palette[Math.min(5,Math.floor(i*6/race.ghosts.length))]
    const color=new T.Color().setRGB(...col.match(/../g).map(c=>parseInt(c,16)/215))
    const splits=adjusted?g.gap:g.raw
    return {...g,color,phase:i*4.78,dateText:pretty(g),splits,finish:splits?.at(-1)??g.finish}
  })
  latest=field.at(-1)
  latest.color.setRGB(1.08,1.18,1.26)
  field.sort((a,b)=>a.finish-b.finish)
  order=field.slice()
  field.forEach((g,i)=>{
    g.rank=i+1
    g.lane=(((i*13)%19)-9)*.94
    g.row=Math.floor(i/19)
  })
  end=field.at(-1).finish
  focus=latest
  $('timeline').max=end
  $('ranks').replaceChildren(...field.map(g=>{
    const btn=document.createElement('button')
    btn.dataset.pcAnchor='run-'+g.id
    btn.innerHTML='<b>'+g.rank+'</b><span>'+g.dateText+(g===latest?' •':'')+'</span><span></span>'
    btn.onclick=()=>follow(g)
    g.rowButton=btn
    return btn
  }))
  reset()
}
function play(on){
  playing=on
  $('play').textContent=on?'Ⅱ':'▶'
  $('play').ariaLabel=on?'Pause':'Play'
}
function reset(){
  clock=0
  tracking=null
  rig.splice(0,rig.length,...cityShot)
  board(false)
  play(true)
  setMode('city')
  intro=5
}
function setMode(name){
  intro=0
  view=name
  for(const b of document.querySelectorAll('[data-view]'))b.ariaPressed=String(name===b.dataset.view)
}
function follow(g){
  focus=g
  setMode('chase')
  board(false)
}
function board(on){
  $('panel').hidden=!on
  $('board').setAttribute('aria-expanded',String(on))
}
$('board').onclick=()=>board($('panel').hidden)
$('play').onclick=()=>{if(clock>=end)return reset();play(!playing)}
$('reset').onclick=reset
$('timeline').oninput=e=>{clock=+e.target.value}
$('race').onchange=setup
$('leader').onclick=()=>follow(order[0])
$('latest').onclick=()=>follow(latest)
$('next').onclick=()=>follow(order[focus.rank%order.length])
$('load').onclick=()=>$('file').click()
$('demo').onclick=()=>dataset(efforts||demo)
$('pace').onclick=()=>{
  adjusted=!adjusted
  $('pace').textContent=adjusted?'Adjusted':'Raw pace'
  $('pace').ariaPressed=String(adjusted)
  setup()
}
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  if(file.size>25e6)return message('Choose a runs file under 25 MB.')
  const parsed=parseRunsText(await file.text())
  if(parsed.errors)return message('Choose a Ghost Race JSON file. '+parsed.errors[0])
  dataset(parsed.data)
}
$('clean').onclick=$('restore').onclick=()=>document.body.classList.toggle('clear')
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>setMode(b.dataset.view)
addEventListener('keydown',e=>{
  if(e.key==='Escape'){board(false);document.body.classList.remove('clear');$('msg').hidden=true}
  if(e.key==='h')$('clean').click()
  if(e.target.closest('input,select,button'))return
  if(e.code==='Space'){e.preventDefault();$('play').click()}
  if(e.key==='r')reset()
})
const point=new T.Vector3()
canvas.onclick=e=>{
  if(!$('panel').hidden)return board(false)
  let best=Infinity,pick=null
  for(const g of field){
    point.set(g.x,1.12,-g.s).project(camera)
    if(Math.abs(point.z)>1)continue
    const x=(point.x+1)*innerWidth/2, y=(1-point.y)*innerHeight/2
    const diff=Math.hypot(x-e.clientX,y-e.clientY)
    const dy=Math.abs(y-(1-point.set(g.x,1.86,-g.s).project(camera).y)*innerHeight/2)
    const score=diff/(Math.max(12,dy)+4)
    if(score<best&&score<1.5){best=score;pick=g}
  }
  if(pick)follow(pick)
  else if(view==='city')follow(focus)
}
const cityShot=[0,52,118,0,-.2,0]
const rig=[...cityShot]
let tracking=null
const target=new T.Vector3()
function direct(dt){
  const narrow=camera.aspect<1
  // Lateral offset, height, setback, heading, pitch and lane weight.
  const shot={
    city:cityShot,
    chase:[0,2.32,narrow?5.6:5.9,0,-.12,1],
    first:[0,1.665,-.18,0,-.033,1],
    drone:[0,13,23,0,-.51,.42],
    side:[focus.lane>0?-7:7,1.24,1,focus.lane>0?1.43:-1.43,-.03,1]
  }[view]
  const rate=view==='city'||rig[1]>15?.94:2.45
  rig.forEach((v,i)=>rig[i]+=(shot[i]-v)*(1-Math.exp(-dt*rate)))
  const [offset,h,back,angle,pitch,lane]=rig
  if(!tracking || tracking.id!==focus.id){
    const old=tracking?tracking.runner:focus
    tracking={id:focus.id,runner:focus,ds:old.s-focus.s,dx:old.lane-focus.lane}
  }
  tracking.ds*=Math.exp(-dt*3.2)
  tracking.dx*=Math.exp(-dt*3.2)
  const s=focus.s-back+tracking.ds
  const bob=clock>0&&clock<focus.finish?.024*Math.sin(focus.phase*2)*lane:0
  // Dip beneath the transit lines when changing altitude directly over a crossing.
  const underpass=Math.min(...[178,519,752].map(z=>Math.abs(z-s)))
  const dip=1-T.MathUtils.smoothstep(underpass,5,32)
  const height=h-Math.max(0,h-16)*dip*(1-T.MathUtils.smoothstep(h,26,40))
  camera.position.set(bend(s)+(focus.lane+tracking.dx)*lane+offset,height+bob,-s)
  const heading=angle-yaw(s)*Math.max(0,1-h/38)*(1-Math.abs(angle)/1.43)
  target.set(Math.sin(heading),Math.tan(pitch),-Math.cos(heading)).add(camera.position)
  camera.lookAt(target)
}
function hud(){
  $('timeline').value=clock
  $('timeline').style.setProperty('--pct',clock/end*100+'%')
  $('timer').textContent=format(clock)
  $('status').textContent=(clock>=end?'Results':races===efforts?'Best efforts':$('demo').hidden?'Demo':'Race')+' / '+field.length+' ghosts'
  $('focus').textContent=focus.dateText
  $('tag').textContent=(focus===latest?'Latest':focus.rank===1?'Leader':'Following')+'   /   #'+focus.rank
  const done=clock>=focus.finish
  $('gap').textContent=format(Math.round(done?focus.finish/race.km:focus.pace))+' /km  ·  '+(done?'Finished '+format(focus.finish):(race.km*focus.fraction).toFixed(2)+' km')
  $('hint').style.opacity=(view==='city'||view==='drone')&&clock<end ? .95 : 0
  if(!$('panel').hidden)for(const g of order){
    const btn=g.rowButton
    if($('ranks').children[g.rank-1]!==btn)$('ranks').insertBefore(btn,$('ranks').children[g.rank-1])
    btn.firstChild.textContent=g.rank
    btn.lastChild.textContent=clock>=g.finish?format(g.finish):g.rank===1?format(Math.round(g.pace))+'/km':'−'+Math.round((order[0].fraction-g.fraction)*race.km*1000)+' m'
    btn.ariaPressed=String(g===focus)
  }
}
let previous=null,lastUpdate=-1000
document.addEventListener('visibilitychange',()=>{previous=null})
function tick(now){
  const dt=(now-(previous??now))/1000
  previous=now
  if(playing){
    if(intro>0 && (intro-=dt)<=0)setMode('drone')
    uniforms.time.value+=dt
    clock=Math.min(end,clock+dt*parseInt($('speed').value))
    if(clock>=end){play(false);board(true)}
  }
  for(const g of field){
    progress(g,clock,race.km)
    const fraction=g.fraction
    const rollout=27-1.55*(g.row%15)
    const beyond=Math.max(0,clock-g.finish)*length/g.finish
    g.moving=beyond<rollout
    g.s=length*fraction-g.row*1.72*Math.max(0,1-fraction*5)+Math.min(rollout,beyond)
    g.x=bend(g.s)+g.lane
    // Two steps per stride, 90 strides per real minute at every playback speed.
    if(playing)g.phase+=dt*3*Math.PI
  }
  if(races===efforts){
    order.sort(standings)
    order.forEach((g,i)=>{g.rank=i+1})
  }
  direct(dt)
  traffic(uniforms.time.value)
  pose(field,clock,focus,view,camera)
  if(renderer)renderScene()
  else drawCity(canvas,camera,scene,uniforms.time.value)
  if(now-lastUpdate>90){hud();lastUpdate=now}
  requestAnimationFrame(tick)
}
function renderScene(){
  deck.visible=false
  uniforms.mirror.value=1
  mirrorCam.position.copy(camera.position)
  mirrorCam.position.y*=-1
  mirrorCam.lookAt(target.x,-target.y,target.z)
  renderer.setRenderTarget(mirror)
  renderer.render(scene,mirrorCam)
  deck.visible=true
  uniforms.mirror.value=0
  renderer.setRenderTarget(frame)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(screen,ortho)
}
dataset(efforts||demo)
requestAnimationFrame(tick)

import('/_basato/comments/v1.js').then(({comments})=>comments.setHost({
  getContext:()=>({race:race.key,mode:view,clock,id:focus.id,adjusted}),
  matchesContext:c=>c.race===race.key&&c.mode===view&&c.id===focus.id&&!!c.adjusted===adjusted,
  describeContext:c=>c.race+' · '+c.mode+' · '+format(c.clock),
  applyContext:c=>{
    if(!races.some(r=>r.key===c.race))return
    if(!!c.adjusted!==adjusted)$('pace').click()
    $('race').value=c.race;setup();play(false)
    focus=field.find(g=>g.id===c.id)||latest
    clock=Math.min(end,c.clock);setMode(c.mode==='auto'?'city':c.mode)
  },
  reveal:anchor=>{if(anchor?.startsWith?.('run-')||anchor==='standings')board(true)}
})).catch(()=>{})
