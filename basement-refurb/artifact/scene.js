const T=THREE, canvas=$('#room'), gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
const camera=new T.PerspectiveCamera(32,1,1,6000), orbit=new T.OrbitControls(camera,canvas)
let scene,cut=[],preset=0,anim=0,lastDesign
const views=['Dollhouse','From stairs','Seated → TV','Built-ins & Peloton','Fireplace angle']
const V=(...v)=>new T.Vector3(...v)
if(renderer){
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=2
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
}
function paint(){
  if(!renderer||!scene||!canvas.clientWidth)return
  for(const [group,show] of cut) group.visible=show(camera.position)
  renderer.render(scene,camera)
}
orbit.addEventListener('change',paint)
orbit.addEventListener('start',()=>cancelAnimationFrame(anim))
function resize3(){
  if(!renderer||!canvas.clientWidth)return
  camera.aspect=canvas.clientWidth/canvas.clientHeight
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  camera.updateProjectionMatrix()
  if(!preset)go(0,false)
  else paint()
}
function go(i,smooth=true){
  preset=i
  cancelAnimationFrame(anim)
  const [sx,sz]=lastDesign.pos.seat,{stairs,built,fire}=R.cameras
  const target=V(R.edge*.425,H*.28,D*.52), fov=i?68:26
  const offset=V(.49,.93,1).normalize().multiplyScalar(Math.max(D*(canvas.clientHeight<500?3.45:3.05),R.edge*3.12/camera.aspect))
  const [pos,aim]=[[target.clone().add(offset),target],stairs.map(a=>V(...a)),
    [V(sx,R.cameras.eye,sz-lastDesign.dims[1]*.24),V(center(R.tv)[0],R.cameras.screenTarget,R.tv[1])],
    built.map(a=>V(...a)),fire.map(a=>V(...a))][i]
  const p=camera.position.clone(),t=orbit.target.clone(),f=camera.fov,start=performance.now()
  orbit.maxPolarAngle=Math.PI*(i?.78:.49)
  function step(now){
    const a=smooth?Math.min(1,(now-start)/620):1,b=a*a*(3-2*a)
    camera.position.lerpVectors(p,pos,b);orbit.target.lerpVectors(t,aim,b)
    camera.fov=f+(fov-f)*b;camera.updateProjectionMatrix();orbit.update();if(a===1)paint()
    if(a<1)anim=requestAnimationFrame(step)
  }
  step(start)
}
function build(s){
  lastDesign=s
  if(!renderer)return
  if(scene) scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  scene=new T.Scene();cut=[]
  let parent=scene
  function group(show){
    const g=new T.Group();scene.add(g);parent=g
    if(show)cut.push([g,show])
    return g
  }
  const dark='#29272a',black='#16161b',gold='#b68a4e',trim=s.trim,wood=s.wood,wall=s.wall
  function tex(c,u=1,v=1){
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=4
    return t
  }
  function material(color,type,u=1,v=1){
    return new T.MeshStandardMaterial({color,map:type==null?null:tex(samples[type],u,v),roughness:.86})
  }
  function mesh(geo,c,x,y,z){
    const m=new T.Mesh(geo,c.isMaterial?c:material(c))
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
  }
  function box(x,y,z,w,h,d,c,r=0){
    return mesh(r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)
  }
  function slab(rect,y,h,c,r){
    const [x,z]=center(rect);return box(x,y+h/2,z,rect[2],h,rect[3],c,r)
  }
  function cyl(x,y,z,r,h,c){return mesh(new T.CylinderGeometry(r,r,h,32),c,x,y,z)}
  function ball(x,y,z,w,h,d,c){
    const m=mesh(new T.SphereGeometry(1,32,16),c,x,y,z);m.scale.set(w/2,h/2,d/2);return m
  }
  function rod(a,b,r,c){
    const v=V(...b).sub(V(...a)),m=cyl(...V(...a).lerp(V(...b),.5).toArray(),r,v.length(),c)
    m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m
  }
  const glow=new T.Color(['#ffbf79','#ffd697','#ffe6c5'][s.temp])
  function bulb(i){return new T.MeshBasicMaterial({color:i?glow.clone().multiplyScalar(1.32):new T.Color('#ece2cf')})}
  function light(x,y,z,i,power=1){
    const l=new T.PointLight(glow,i*8*power,160,1.65);l.position.set(x,y,z);parent.add(l)
  }
  // Feathered contact shading at floor level.
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#241709');grad.addColorStop(.55,'#241709aa');grad.addColorStop(1,'#24170900')
  g.fillStyle=grad;g.fillRect(0,0,128,128)
  function shade(x,z,w,d,y=.48,opacity=.48){
    const m=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,opacity}),x,y,z)
    m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=false
  }
  const ambient=[1.53,.93,.43,1.9][s.mood],sun=new T.DirectionalLight(0xfff2df,[1.98,.83,.32,2.2][s.mood])
  scene.add(new T.HemisphereLight(0xfff7ee,0xd1c7b9,ambient))
  sun.position.set(W*.65,H*4,D*.8);sun.target.position.set(W/2,0,D/2);scene.add(sun,sun.target)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-D,right:D,top:D,bottom:-D,far:H*8})
  sun.shadow.normalBias=.65;sun.shadow.bias=-.0002;sun.shadow.radius=4
  const flooring=(rect,t=s.type,color=s.carpet)=>material(color,t,rect[2]/24,rect[3]/24)
  for(const rect of [...R.carpet,...R.tile,st.rect]){
    slab(rect,-6,5.8,'#73695f',.5)
    shade(...center(rect),rect[2]*1.65,rect[3]*1.6,-6.1,.35)
    if(R.carpet.includes(rect))slab(rect,-.2,.2,flooring(rect))
    else {
      slab(rect,-.2,.2,'#454447')
      const [x,z,w,d]=rect
      for(let i=R.tileWidth;i<w;i+=R.tileWidth)box(x+i,.02,z+d/2,.22,.04,d,'#747273')
      for(let i=R.tileWidth;i<d;i+=R.tileWidth)box(x+w/2,.02,z+i,w,.04,.22,'#747273')
    }
  }
  const [bx,bz,bw,bd]=R.toilet
  const bowl=bx+bw/2
  box(bowl,15,bz+4,bw,30,8,'#f6f4ec',1.5)
  box(bowl,7,bz+bd*.59,bw*.69,14,bd*.57,'#f6f4ec',3)
  ball(bowl,14,bz+bd*.64,bw,8,bd*.73,'#f6f4ec')
  ball(bowl,17,bz+bd*.64,bw*.6,3,bd*.48,'#cccac5')
  const near=p=>!preset&&(p.z>D||p.x>W)
  group(()=>!!preset)
  for(const rect of [...R.carpet,...R.tile]){
    const top=slab(rect,H,1,s.ceiling);top.castShadow=false
  }
  slab(R.soffit,R.soffitHeight,H-R.soffitHeight,wall)
  parent=scene
  slab(R.chimney,0,H,wall);slab(R.chase,0,H,wall)
  for(const id in R.walls){
    const {vertical,nx,nz,length}=segment(id),wallDepth=id==='stringer'?st.partition:R.wall
    function along(a,y,b,h,c=wall,depth=wallDepth,off=-wallDepth/2){
      const {x,z}=segment(id,a+b/2)
      return box(x+nx*off,y+h/2,z+nz*off,vertical?depth:b,h,vertical?b:depth,c)
    }
    if(id==='stringer')continue
    const hide=p=>!preset&&((['south','breastS'].includes(id)&&p.z>D)||
      (['east','storage','stub','entry','entrySouth','outer','bathSide','hall','laundryBack','closet'].includes(id)&&near(p))|| (id==='print'&&p.x>R.bathX)||
      (['west','alcove','breast'].includes(id)&&p.x<0)||(id==='tv'&&p.z<0))
    parent=scene;along(0,0,length,4,trim)
    group(p=>!hide(p))
    function solid(a,b){
      if(b<=0)return
      along(a,0,b,H);along(a,0,b,5,trim,1,.5)
      along(a,H-.4,b,.5,trim)
    }
    const win=R.windows.find(v=>v[0]===id),door=R.doors.find(v=>v[0]===id)
    if(win||door){
      const [,o,w]=win||door,base=win?win[3]:0,h=win?win[4]:door[3]
      solid(0,o);solid(o+w,length-o-w)
      if(base){along(o,0,w,base);along(o,0,w,5,trim,1,.5)}
      along(o,base+h,w,H-h-base)
      for(const i of [o-2,o+w])along(i,base,2,h,trim,6,-2)
      along(o-2,base+h,w+4,2,trim,6,-2)
      if(win){
        along(o-2,base-2,w+4,2,trim,9,-1)
        const glass=new T.MeshBasicMaterial({color:['#b7d4e5','#6e869a','#2a3949','#cae7f5'][s.mood]})
        along(o,base,w,h,glass,.5,-4)
        for(let j=0;j<=win[5];j++)along(o+w*j/win[5]-.55,base,1.1,h,trim,2,-3)
      }else{
        along(o,0,w,h,trim,1.5,0)
        for(const y of [5,h*.5])along(o+4,y,w-8,h*.4,trim,.7,1)
        const {x,z}=segment(id,o+(door[4]?3:w-3))
        ball(x+nx*2,Math.min(35,h*.5),z+nz*2,3,3,3,dark)
        if(id==='entry')along(o+w-5,39,4,8,dark,2,1)
      }
    }else solid(0,length)
    if(id==='print'||id==='storage'){
      const px=id==='print'?R.bathX:W,z=id==='print'?R.bathStart+(R.landing-R.bathStart)/2:R.stairStart+72
      box(px-1,65,z,2,21,25,dark);box(px-2,65,z,1,19,23,trim);box(px-3,65,z,.5,12,14,'#9b7461')
    }
    if(id==='storage')vent(W,R.fixtures.vent)
    if(id==='hall'){
      for(const x of R.fixtures.hall)sconce(x,R.landing,0,1,s.hall)
      box(R.bathX+18,46,R.landing+1,7,5,1,trim);box(R.bathX+28,8,R.landing+1,3,5,1,trim)
    }
  }
  function vent(x,z){
    box(x-1,5,z,2,8,15,trim)
    for(let i=-5;i<=5;i++)box(x-2,5,z+i,.4,5,.45,dark)
  }
  parent=scene
  vent(R.chase[0],R.chase[3]/2)
  box(R.chase[0]-1,H-9,R.chase[3]/2,1,8,5,trim)
  box(1,R.fixtures.panel[1],R.fixtures.panel[0],2,17,13,'#aaa69d')
  slab(R.mat,0,.4,material('#c5ab8c',2,2,2))
  const [ax,az,aw,ad]=st.rect,run=ad/st.steps
  for(let j=0;j<st.steps;j++){
    const h=(j+1)*st.rise,z=az+run*(j+.5)
    box(ax+aw/2,h/2,z,aw,h,run,s.stairs===0?flooring(st.rect):s.stairs===1?material('#b2a38e',0):trim)
    if(s.stairs===2)box(ax+aw/2,h+.2,z,st.runner,.4,run,flooring(st.rect))
    if(s.stairs===1)box(ax+aw/2,h+.2,z,st.runner,.4,run*.8,material('#948474',2,3,1))
    box(ax+aw+st.partition/2,h/2+2,z,st.partition,h+4,run,trim)
  }
  rod([ax+aw+st.partition/2,st.rise+4,az],[ax+aw+st.partition/2,st.rise*(st.steps+1)+4,az+ad],2,trim)
  const [mx,mz]=center(R.washer)
  for(let j=0;j<2;j++){
    const y=17+34*j
    slab(R.washer,y-17,34,'#fffefa',1)
    for(const [r,c] of [[10,'#bbbaba'],[8,'#373b40']])cyl(mx,y-2,mz-14+(r-8),r,2,c).rotation.x=Math.PI/2
    box(mx+5,y+12,mz-13,9,3,1,dark)
  }
  function sconce(x,z,nx,nz,i){
    const y=R.fixtures.height
    ball(x+nx,y,z+nz,5,7,5,gold)
    const a=x+nx*5,b=z+nz*5
    if(s.modern)cyl(a,y,b,2.4,13,bulb(i))
    else{ball(a,y,b,9,7,9,bulb(i));cyl(a,y-3,b,3,.9,gold)}
    light(x+nx*12,y,z+nz*12,i)
  }
  const {mantel:m,width:fw,height:fh,depth:fd,opening:[ow,oh]}=R.fireplace,fx=R.chimney[2]
  slab(R.hearth,0,.6,dark)
  box(fx+1,fh/2,m,2,fh,fw-1,dark)
  box(fx+2,oh/2,m,2,oh,ow,black)
  for(const sign of [-1,1]){
    const z=m+sign*(fw/2-4)
    box(fx+3,fh/2,z,6,fh,8,trim);box(fx+4,4,z,8,8,10,trim)
    box(fx+6,fh/2,z,1,fh-12,5,'#d7d0c2')
  }
  box(fx+3,fh-5,m,6,10,fw,trim);box(fx+4,fh,m,fd+3,3,fw+6,trim,1)
  for(const z of R.fixtures.sconces)sconce(fx,z,1,0,s.fire)
  const [tx,tz,tw,td]=R.tv,[sw,sh]=R.screen,tc=tx+tw/2
  shade(tc,tz+td*.6,tw*1.5,td*2)
  slab(R.tv,1,R.consoleHeight,dark,1)
  for(let j=0;j<3;j++){
    box(tx+tw*(j+.5)/3,11,tz+td,tw/3-1,17,1,black)
    box(tx+tw*(j+.5)/3,16,tz+td+1,6,.45,.5,gold)
  }
  const sy=s.mount?H*.49:R.consoleHeight+sh/2+3,sz=s.mount?2:tz+td/2
  if(!s.mount)box(tc,R.consoleHeight+2,sz,25,3,9,black)
  box(tc,sy,sz,sw,sh,2,black,.8);box(tc,sy,sz+1,sw-2,sh-2,.4,'#252432')
  const [lx,lz]=center(R.lamp)
  cyl(lx,17,lz,1,34,gold);cyl(lx,1,lz,7,2,trim);cyl(lx,36,lz,8,11,bulb(s.lamps));light(lx,44,lz,s.lamps)
  const [cx,cz,cw,cd]=R.cabinet,ch=R.counterHeight
  const cherry=material(wood,wood==='#783e2a'?3:null,1,1)
  slab(R.cabinet,0,ch,cherry)
  slab([cx-1,cz-1,cw+2,cd+1],ch,1.6,dark)
  box(cx+cw/2,ch+3,D-1,cw,6,2,cherry)
  for(let i=0;i<9;i++){
    const drawer=i>=6,w=drawer?R.drawerWidth:R.panel,h=drawer?(ch-4)/3:ch-4,
      x=drawer?cx+w/2:cx+R.drawerWidth+(i+.5)*w,y=3+h/2+(drawer?(i-6)*h:0)
    box(x,y,cz-1,w-.6,h-.6,2,cherry,.6)
    box(x,y,cz-2,w-5,h-5,1,cherry,.4)
    ball(x+(drawer?0:(i%2?-1:1)*(w/2-2)),drawer?y:ch-6,cz-3,1.5,1.5,2,gold)
  }
  const px=cx+cw/2,pz=cz+cd*.56
  cyl(px,H-9,pz,.45,18,gold);ball(px,H-20,pz,9,10,9,bulb(s.pendant));light(px,H-24,pz,s.pendant)
  ball(px-R.fixtures.lampOffset,ch+8,pz,12,14,12,bulb(s.lamps));light(px-R.fixtures.lampOffset,ch+14,pz,s.lamps)
  for(let i=0;i<5;i++)box(px+22+i*3,ch+9,pz,2.9,15-i,9,[dark,trim,'#be8553'][i%3])
  for(let i=0;i<s.cans;i++){
    const x=W*(i%2?.72:.34),z=(D-R.cabinet[3])*(Math.floor(i/2)+.5)/(s.cans/2)
    group(()=>!!preset);cyl(x,H-1,z,3,1,bulb(1))
    parent=scene;light(x,H-5,z,100,1.6)
  }
  parent=scene
  if(s.rug){
    const [w,d]=R.rugs[s.rug],[x,z]=R.rugCenter
    box(x,.25,z,w,.45,d,material('#ac8666',2,w/18,d/18))
    box(x,.5,z,w-6,.15,d-6,material('#e0cfb4',2,w/18,d/18))
  }
  for(const p of pieces(s)){
    const {k,x,z,r,w,d,chaise}=p,g=group()
    g.position.set(x,.65,z);g.rotation.y=-r*Math.PI/2
    shade(0,0,w*1.5,d*1.6,.06)
    if(k==='bike'){
      box(0,.25,0,w,.5,d,black)
      for(const a of [-20,20])box(0,2,a,23,3,3,dark,1)
      for(const [a,b] of [[[0,3,-20],[0,3,20]],[[0,4,-20],[0,33,12]],[[0,4,1],[0,40,-17]],[[0,3,19],[0,24,-6]]])rod(a,b,1.8,dark)
      for(const [rad,col] of [[11,black],[10,'#ac3830'],[9,dark]])cyl(0,13,-15,rad,7-rad*.4,col).rotation.z=Math.PI/2
      box(0,34,13,9,4,12,dark,2);box(0,39,-14,20,2,2,dark);box(0,48,-18,21,14,2,black,1).rotation.x=-.28
    }else if(k==='bed'){
      box(0,4,0,w,8,d,material('#c5a99c',1),4);ball(0,8,0,w*.76,6,d*.75,'#edd9ce')
    }else if(k==='table'){
      box(0,16,0,w,2,d,cherry,1)
      for(const i of [-1,1])for(const j of [-1,1])cyl(i*(w/2-3),8,j*(d/2-3),1,16,dark)
    }else{
      const leather=s.cloth==='#a75930'
      const cloth=material(k==='accent'?'#b48b69':s.cloth,leather?null:s.cloth==='#ede1cb'?0:1,3,3),n=w>70?3:1
      if(leather)cloth.roughness=.43
      if(k==='ottoman'){box(0,9,0,w,17,d,cloth,4);continue}
      const width=(w-12)/n
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*width,l=i===(s.seat===3?n-1:0)&&chaise>d?chaise:d
        box(a,7,(d-l)/2,width,11,l,cloth,2)
        box(a,15,(d-l)/2-3,width-.4,8,l-6,cloth,3)
        box(a,25,d/2-7,width-.4,21,12,cloth,4).rotation.x=.14
        if(l>d)shade(a,d/2-l/2,width*1.6,l*1.4,.06)
      }
      for(const sign of [-1,1]){
        box(sign*(w/2-3),14,0,6,25,d,cloth,2)
        const pillow=box(sign*(w/2-14),24,d/2-17,14,15,7,sign>0?'#af603b':'#78806b',3)
        pillow.rotation.set(.32,sign*.29,sign*.22)
      }
      box(0,17,d/2-3,w-10,29,6,cloth,2)
    }
  }
  parent=scene
  const [wx,wz]=center(R.weights)
  for(const i of [-1,1]){
    cyl(wx+i*6,4,wz,1,12,dark).rotation.x=Math.PI/2
    for(const j of [-1,1])cyl(wx+i*6,4,wz+j*4,4,3,black).rotation.x=Math.PI/2
  }
  paint()
}
