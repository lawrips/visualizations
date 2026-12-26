const T=THREE, canvas=$('#room'), gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
const renderer=gl&&new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
const camera=new T.PerspectiveCamera(32,1,1,6000), orbit=new T.OrbitControls(camera,canvas)
let scene,cut=[],preset=0,anim=0,lastDesign
const wallGroups={}
const views=['Dollhouse','From stairs','Seated → TV','Built-ins & Peloton','Fireplace angle','Floor close-up']
const V=(...v)=>new T.Vector3(...v)
function roomLight(){
  const studio=new T.Scene(),pmrem=new T.PMREMGenerator(renderer)
  studio.background=new T.Color('#897c6e')
  function panel(x,y,z,w,h,color,intensity){
    const light=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
      color:new T.Color(color).multiplyScalar(intensity)
    }))
    light.position.set(x,y,z);light.lookAt(0,0,0);studio.add(light)
  }
  panel(0,6,0,9,12,'#fff1df',1.8)
  panel(-6,3,0,9,3,'#e6efff',3)
  panel(0,2,8,5,3,'#ffe0b4',3)
  const env=pmrem.fromScene(studio,.04)
  pmrem.dispose()
  studio.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
  return env.texture
}
const environment=renderer&&roomLight()
// Cache one set per swatch. Use wrapped Sobel samples at the tile boundaries.
const surfaces=[]
function surface(type){
  const img=samples[type],n=img.naturalWidth
  function context(){
    const c=document.createElement('canvas')
    c.width=c.height=n
    return c.getContext('2d')
  }
  const normal=context(),rough=context()
  normal.drawImage(img,0,0)
  const src=normal.getImageData(0,0,n,n).data
  const heights=new Float32Array(n*n)
  for(let i=0;i<heights.length;i++)heights[i]=(src[4*i]+2*src[4*i+1]+src[4*i+2])/1020
  const height=(x,y)=>heights[((y+n)%n)*n+(x+n)%n]
  const rgb=normal.createImageData(n,n),gray=rough.createImageData(n,n)
  const strength=[1.35,1.6,1,.22,.42,.45,.09,.95][type]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=height(x-1,y-1),b=height(x+1,y-1),c=height(x-1,y+1),d=height(x+1,y+1)
    const dx=strength*(a+c-b-d+2*(height(x-1,y)-height(x+1,y)))
    const dy=strength*(c+d-a-b+2*(height(x,y+1)-height(x,y-1)))
    const scale=127/Math.hypot(dx,dy,1),i=4*(y*n+x)
    rgb.data[i]=128+dx*scale;rgb.data[i+1]=128+dy*scale;rgb.data[i+2]=128+scale;rgb.data[i+3]=255
    gray.data[i+1]=255-64*height(x,y);gray.data[i+3]=255
  }
  normal.putImageData(rgb,0,0);rough.putImageData(gray,0,0)
  const [map,normalMap,roughnessMap]=[img,normal.canvas,rough.canvas].map(source=>{
    const t=new T.CanvasTexture(source)
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
    return t
  })
  if(type===3||type===6)map.colorSpace=T.SRGBColorSpace
  return {map,normalMap,roughnessMap}
}
orbit.minDistance=12
if(renderer){
  renderer.toneMapping=T.ACESFilmicToneMapping??4 // r169's trimmed bundle omits the enum
  renderer.toneMappingExposure=1.06
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=2
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
}
// Intersect the finite eye-to-focus segment with each solid in a cutaway group.
// Cache static world bounds once. Openings and the space above steps stay clear.
function crosses(bounds,eye,delta,pad){
  let start=0,end=1
  for(const axis of ['x','y','z']){
    const a=bounds.min[axis]-eye[axis]-pad,b=bounds.max[axis]-eye[axis]+pad,d=delta[axis]
    if(Math.abs(d)<1e-7){if(a>0||b<0)return false;continue}
    start=Math.max(start,(d>0?a:b)/d)
    end=Math.min(end,(d>0?b:a)/d)
    if(start>=end)return false
  }
  return true
}
function updateCuts(){
  const eye=camera.position,focus=orbit.target,delta=focus.clone().sub(eye)
  const nearDelta=delta.clone().multiplyScalar(.84),margin=Math.min(12,delta.length()*.08)
  for(const {group,face,bounds,roof,prop,anchors,nearWall} of cut){
    if(prop){
      // Wall groups precede their fixtures. Keep movable pieces behind the focus.
      group.visible=!anchors.some(w=>!w.visible)&&!bounds.some(b=>{
        if(crosses(b,eye,delta,0))return true
        if(b.getCenter(V()).sub(focus).dot(delta)>=0)return false
        return b.distanceToPoint(eye)<40||(nearWall&&!nearWall.visible&&crosses(b,eye,nearDelta,margin))
      })
      continue
    }
    let hide=roof&&eye.y>=H
    if(face){
      const {nx,nz,x,z}=face
      const side=p=>(p.x-x)*nx+(p.z-z)*nz
      if(side(eye)<0&&side(focus)>=0)hide=true
    }
    // Clear nearby jambs and edges too, without cutting beyond the target.
    group.visible=!hide&&!bounds.some(b=>{
      if(crosses(b,eye,delta,0))return true
      if(!face||!crosses(b,eye,nearDelta,margin))return false
      const front=V(...['x','y','z'].map(axis=>delta[axis]>0?b.min[axis]:b.max[axis]))
      return front.sub(focus).dot(delta)<0
    })
  }
  if(eye.x<0&&!wallGroups.breast.visible){
    wallGroups.breastN.visible=wallGroups.breastS.visible=false
  }
}
function paint(){
  if(!renderer||!scene||!canvas.clientWidth)return
  // Interior orbits can otherwise dip through the slab while looking up.
  orbit.target.y=Math.max(6,Math.min(H-2,orbit.target.y))
  camera.position.y=Math.max(6,camera.position.y)
  camera.lookAt(orbit.target)
  updateCuts()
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
  $('#camera').value=i
  cancelAnimationFrame(anim)
  const [sx,sz]=lastDesign.pos.seat,{stairs,built,fire}=R.cameras
  const target=V(R.edge*.425,H*.28,D*.52), fov=i?[0,68,58,61,56,60][i]+Math.max(0,1.24-camera.aspect)*34:26
  const offset=V(.83,1.38,-1).normalize().multiplyScalar(Math.max(D*(canvas.clientHeight<500?3.66:3.16),R.edge*3.08/camera.aspect))
  const [pos,aim]=[[target.clone().add(offset),target],stairs.map(a=>V(...a)),
    [V(sx,R.cameras.eye,sz-lastDesign.dims[1]*.24),V(center(R.tv)[0],R.cameras.screenTarget,16)],
    built.map(a=>V(...a)),fire.map(a=>V(...a)),R.cameras.floor.map(a=>V(...a))][i]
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
  if(scene){
    scene.userData.shadowMap.dispose()
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose()})
  }
  scene=new T.Scene();cut=[]
  scene.environment=environment
  scene.environmentIntensity=[.42,.26,.13,.5][s.mood]
  let parent=scene
  function group(id){
    const g=new T.Group();scene.add(g);parent=g
    if(id){
      g.name=id
      cut.push({group:g,face:R.walls[id]&&segment(id),roof:id==='ceiling'||id==='soffit',bounds:[]})
    }
    return g
  }
  function prop(name,anchors=[],nearWall){
    const g=group()
    g.name=name
    cut.push({group:g,prop:true,anchors,nearWall,bounds:[]})
    return g
  }
  const dark='#29272a',black='#16161b',gold='#b68a4e',trim=s.trim,wood=s.wood,wall=s.wall
  function material(color,type,u=1,v=1,x=0,y=0){
    if(type==null||!samples[type].naturalWidth)return new T.MeshStandardMaterial({color,roughness:.81})
    const maps=surfaces[type]??=surface(type)
    const mat=new T.MeshStandardMaterial({color,...maps,roughness:[1,1,1,.47,.49,.56,.29,1][type]})
    mat.userData.tile={u,v,x,y}
    return mat
  }
  function mesh(geo,c,x,y,z){
    const tile=c.userData?.tile
    if(tile){
      const uv=geo.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*tile.u+tile.x,uv.getY(i)*tile.v+tile.y)
    }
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
  const brass=new T.MeshStandardMaterial({color:'#ae854e',roughness:.37,metalness:.38})
  function bulb(i){return new T.MeshBasicMaterial({color:i?glow.clone().multiplyScalar(.75+i*.03):new T.Color('#ece2cf')})}
  function light(x,y,z,i,power=1){
    const l=new T.PointLight(glow,i*6*power,158,1.72);l.position.set(x,y,z);scene.add(l)
  }
  // Feathered contact shading at floor level.
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#241709');grad.addColorStop(.55,'#241709aa');grad.addColorStop(1,'#24170900')
  g.fillStyle=grad;g.fillRect(0,0,128,128)
  const shadowMap=new T.CanvasTexture(c)
  scene.userData.shadowMap=shadowMap
  function shade(x,z,w,d,y=.48,opacity=.48){
    const m=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,opacity}),x,y,z)
    m.rotation.x=-Math.PI/2;m.castShadow=m.receiveShadow=false
  }
  const ambient=[1.65,.91,.48,1.9][s.mood],sun=new T.DirectionalLight(0xfff2df,[1.32,.57,.24,1.68][s.mood])
  scene.add(new T.HemisphereLight(0xfffaf4,0xd3c4b1,ambient))
  sun.position.set(W*.65,H*4,D*.8);sun.target.position.set(W/2,0,D/2);scene.add(sun,sun.target)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-D,right:D,top:D,bottom:-D,far:H*8})
  sun.shadow.normalBias=.65;sun.shadow.bias=-.0002;sun.shadow.radius=4
  const [floorType,floorColor]=floorSample(s)
  function flooring([x,z,w,d]){
    const width=s.floorCat?42:14,depth=s.floorCat?96:14
    return material(floorColor,floorType,w/width,d/depth,x/width,-(z+d)/depth)
  }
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
  group('ceiling')
  for(const rect of [...R.carpet,...R.tile]){
    const top=slab(rect,H,1,s.ceiling);top.castShadow=false
  }
  group('soffit')
  slab(R.soffit,R.soffitHeight,H-R.soffitHeight,wall)
  for(const id in R.walls){
    const {vertical,nx,nz,length}=segment(id),wallDepth=id==='stringer'?st.partition:R.wall
    function along(a,y,b,h,c=wall,depth=wallDepth,off=-wallDepth/2){
      const {x,z}=segment(id,a+b/2)
      return box(x+nx*off,y+h/2,z+nz*off,vertical?depth:b,h,vertical?b:depth,c)
    }
    if(id==='stringer')continue
    parent=scene
    if(!R.doors.some(d=>d[0]===id))along(0,0,length,4,trim)
    wallGroups[id]=group(id)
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
        const glass=new T.MeshBasicMaterial({color:['#add5fb','#627ba5','#2a3949','#cae7f5'][s.mood],toneMapped:false})
        along(o,base,w,h,glass,.5,-4)
        for(let j=0;j<=win[5];j++)along(o+w*j/win[5]-.55,base,1.1,h,trim,2,-3)
        const daylight=new T.PointLight(0xc6dfff,[1100,170,35,1500][s.mood],128,1.8)
        const mid=segment(id,o+w/2)
        daylight.position.set(mid.x+nx*12,base+h/2,mid.z+nz*12);scene.add(daylight)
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
      const y=id==='print'?56:72,w=id==='print'?13:21
      box(px-1,y,z,2,18,w,dark);box(px-2,y,z,1,16,w-2,trim)
      box(px-3,y,z,.5,11,w-7,'#9b7461');box(px-3.4,y-2,z,.4,5,w-7,'#394d53')
    }
    if(id==='hall'){
      prop('hall fixtures',[wallGroups.hall])
      for(const x of R.fixtures.hall)sconce(x,R.landing,0,1,s.hall)
      box(R.bathX+18,46,R.landing+1,7,5,1,trim);box(R.bathX+28,8,R.landing+1,3,5,1,trim)
    }
  }
  function vent(x,z){
    box(x-1,5,z,2,8,15,trim)
    for(let i=-5;i<=5;i++)box(x-2,5,z+i,.4,5,.45,dark)
  }
  prop('storage vent',[wallGroups.storage])
  vent(W,R.fixtures.vent)
  prop('toilet',[],wallGroups.bathSide)
  const [bx,bz,bw,bd]=R.toilet
  const bowl=bx+bw/2
  box(bowl,15,bz+4,bw,30,8,'#f6f4ec',1.5)
  box(bowl,7,bz+bd*.59,bw*.69,14,bd*.57,'#f6f4ec',3)
  ball(bowl,14,bz+bd*.64,bw,8,bd*.73,'#f6f4ec')
  ball(bowl,17,bz+bd*.64,bw*.6,3,bd*.48,'#cccac5')
  prop('chase fixtures',[wallGroups.tv,wallGroups.chaseW])
  vent(R.chase[0],R.chase[3]/2)
  box(R.chase[0]-1,H-9,R.chase[3]/2,1,8,5,trim)
  prop('panel',[wallGroups.tv,wallGroups.alcove])
  box(1,R.fixtures.panel[1],R.fixtures.panel[0],2,17,13,'#aaa69d')
  parent=scene
  slab(R.mat,0,.4,material('#c5ab8c',2,2,2))
  const [ax,az,aw,ad]=st.rect,run=ad/st.steps
  for(let j=0;j<st.steps;j++){
    const h=(j+1)*st.rise,z=az+run*(j+.5)
    prop('step',[],wallGroups.storage)
    const tread=[ax,z-run/2,aw,run]
    box(ax+aw/2,h/2,z,aw,h,run,s.stairs===1?material('#b2a38e',0):s.stairs===2&&!s.floorCat?trim:flooring(tread))
    if(s.stairs===2)box(ax+aw/2,h+.2,z,st.runner,.4,run,s.floorCat?material(s.carpet,s.type):flooring(tread))
    if(s.stairs===1)box(ax+aw/2,h+.2,z,st.runner,.4,run*.8,material('#948474',2,3,1))
    // Leave the drywall and stub clear even at the cap's half-inch overhang.
    const backing=W+R.wall+1
    for(const [x,width] of [[ax+aw,st.partition],[backing,ax-backing]]){
      const edge=x+width/2,inset=x===backing&&j===0?R.wall+.1:0
      box(edge,h/2+3,z+inset/2,width,h+6,run-inset,trim)
      box(edge,h+6,z+inset/2,width+1,1,run-inset,trim)
    }
  }
  prop('washer',[],wallGroups.closet)
  const [mx,mz]=center(R.washer)
  for(let j=0;j<2;j++){
    const y=17+34*j
    slab(R.washer,y-17,34,'#fffefa',1)
    for(const [r,c] of [[10,'#bbbaba'],[8,'#373b40']])cyl(mx,y-2,mz-14+(r-8),r,2,c).rotation.x=Math.PI/2
    box(mx+5,y+12,mz-13,9,3,1,dark)
  }
  function shadeLight(x,y,z,i,scale){
    const porcelain=s.fixtureStyle===2
    const shell=new T.MeshStandardMaterial({color:porcelain?'#fff8e9':'#292b29',
      emissive:glow,emissiveIntensity:porcelain?i*.009:0,roughness:porcelain?.32:.53,side:T.DoubleSide})
    const geo=new T.SphereGeometry(1,96,20,0,Math.PI*2,0,Math.PI/2)
    const pos=geo.attributes.position
    for(let j=0;j<pos.count;j++){
      const a=pos.getX(j),b=pos.getY(j),c=pos.getZ(j)
      const radius=scale*(porcelain?(1-.35*b)*(1+.045*Math.cos(24*Math.atan2(c,a))):1)
      pos.setXYZ(j,a*radius,b*scale*(porcelain?1.05:.68),c*radius)
    }
    geo.computeVertexNormals()
    mesh(geo,shell,x,y,z)
    cyl(x,y+scale*(porcelain?1.06:.68),z,scale*.28,1.6,brass)
    cyl(x,y,z,scale,.32,porcelain?shell:brass)
    ball(x,y-.4,z,scale*.69,scale*.68,scale*.69,bulb(i))
    light(x,y-4,z,i,.6)
  }
  function sconce(x,z,nx,nz,i){
    const y=R.fixtures.height
    ball(x+nx,y,z+nz,nx?2:5,5,nz?2:5,brass)
    const a=x+nx*6,b=z+nz*6
    if(s.fixtureStyle>=2){
      rod([x,y,z],[a,y+4,b],.45,brass)
      shadeLight(a,y-1,b,i,4.6)
    }else if(s.fixtureStyle)cyl(a,y,b,2.4,13,bulb(i))
    else{
      mesh(new T.CylinderGeometry(5,1,6,32),bulb(i),x+nx*2,y,z+nz*2)
      cyl(x+nx*2,y+1,z+nz*2,4.1,.35,brass)
    }
    light(x+nx*12,y,z+nz*12,i)
  }
  const {mantel:m,width:fw,height:fh,depth:fd,opening:[ow,oh]}=R.fireplace,fx=R.chimney[2]
  parent=scene
  const marble=material('#ffffff',6)
  slab(R.hearth,0,.6,marble)
  prop('mantel',[wallGroups.breast])
  box(fx+1,fh/2,m,2,fh,fw-1,marble)
  box(fx+2,oh/2,m,2,oh,ow,black)
  for(const y of [2,oh-2])for(let j=0;j<4;j++)box(fx+3.1,y+j*.47,m,.4,.22,ow-1,'#403f3c')
  for(const sign of [-1,1]){
    const z=m+sign*(fw/2-4)
    box(fx+3,fh/2,z,6,fh,8,trim);box(fx+4,4,z,8,8,10,trim)
    box(fx+6,fh/2,z,1,fh-12,5,'#d7d0c2')
  }
  box(fx+3,fh-5,m,6,10,fw,trim);box(fx+4,fh,m,fd+3,3,fw+6,trim,1)
  box(fx+4,fh-3,m,8,1.6,fw+3,trim,.5)
  box(fx+4,fh-9,m,7,1,fw,trim,.4)
  for(const z of R.fixtures.sconces)sconce(fx,z,1,0,s.fire)
  prop('console',[wallGroups.tv])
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
  prop('floor lamp',[wallGroups.tv,wallGroups.alcove])
  const [lx,lz]=center(R.lamp)
  cyl(lx,17,lz,1,34,gold);cyl(lx,1,lz,7,2,trim);cyl(lx,36,lz,8,11,bulb(s.lamps));light(lx,44,lz,s.lamps)
  prop('credenza',[wallGroups.south])
  const [cx,cz,cw,cd]=R.cabinet,ch=R.counterHeight
  const cherry=wood==='#783e2a'?material('#cadeed',3):material(wood)
  slab(R.cabinet,0,ch,cherry)
  slab([cx-1,cz-1,cw+2,cd+1],ch,1.6,marble)
  box(cx+cw/2,ch+3,D-1,cw,6,2,cherry)
  for(let i=0;i<9;i++){
    const drawer=i>=6,w=drawer?R.drawerWidth:R.panel,h=drawer?(ch-4)/3:ch-4,
      x=drawer?cx+w/2:cx+R.drawerWidth+(i+.5)*w,y=3+h/2+(drawer?(i-6)*h:0)
    box(x,y,cz-1,w-.6,h-.6,2,cherry,.6)
    box(x,y,cz-2,w-5,h-5,1,cherry,.4)
    ball(x+(drawer?0:(i%2?-1:1)*(w/2-2)),drawer?y:ch-6,cz-3,1.5,1.5,2,dark)
  }
  const px=cx+cw/2,pz=cz+cd*.56
  cyl(px,H-9,pz,.32,18,brass);cyl(px,H-1,pz,2.6,1.6,brass)
  if(s.fixtureStyle>=2)shadeLight(px,H-22,pz,s.pendant,7)
  else if(s.fixtureStyle)cyl(px,H-20,pz,3,10,bulb(s.pendant))
  else ball(px,H-20,pz,9,10,9,bulb(s.pendant))
  light(px,H-26,pz,s.pendant)
  ball(px-R.fixtures.lampOffset,ch+8,pz,12,14,12,bulb(s.lamps));light(px-R.fixtures.lampOffset,ch+14,pz,s.lamps)
  for(let i=0;i<5;i++)box(px+22+i*3,ch+9,pz,2.9,15-i,9,[dark,trim,'#be8553'][i%3])
  for(const [x,h] of [[px-39,25],[px+12,19]]){
    box(x,ch+2+h/2,D-4,17,h,1,dark)
    box(x,ch+2+h/2,D-5,15,h-2,1,'#f4e4ce')
    for(let i=0;i<6;i++)box(x,ch+6+i*2,D-6,11-i,.8,.4,i%2?'#988657':'#607575')
  }
  for(let i=0;i<s.cans;i++){
    const x=W*(i%2?.72:.34),z=(D-R.cabinet[3])*(Math.floor(i/2)+.5)/(s.cans/2)
    group('ceiling');cyl(x,H-1,z,3,1,bulb(1))
    parent=scene;light(x,H-5,z,100,1.6)
  }
  parent=scene
  if(s.rug){
    const [w,d]=R.rugs[s.rug],[x,z]=R.rugCenter
    box(x,.25,z,w,.45,d,material('#ac8666',2,w/18,d/18))
    box(x,.5,z,w-6,.15,d-6,material('#e0cfb4',2,w/18,d/18))
  }
  for(const p of pieces(s)){
    const {k,x,z,r,w,d,chaise}=p,g=prop(k,[],k==='bike'?wallGroups.west:null)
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
      const cloth=material(k==='accent'?'#b48b69':s.cloth,leather?1:7,3,3),n=w>70?3:1
      if(leather)cloth.roughness=.43
      if(k==='ottoman'){box(0,9,0,w,17,d,cloth,4);continue}
      if(s.seat===6){
        // Pull the back up and pinch the front into a soft seat well.
        const geo=new T.SphereGeometry(1,72,48),pos=geo.attributes.position
        const round=v=>Math.sign(v)*Math.abs(v)**.65
        for(let i=0;i<pos.count;i++){
          const u=round(pos.getX(i)),v=round(pos.getY(i)),a=round(pos.getZ(i))
          const dip=Math.exp(-4*u*u-5*(a+.22)**2)
          const height=10+v*10+Math.max(0,v)*(11*a-8*dip+1.1*Math.cos(14*u+5*a)*a)
          pos.setXYZ(i,u*w*.5,height,a*d*.5)
        }
        geo.computeVertexNormals()
        mesh(geo,cloth,0,0,0)
        continue
      }
      if(p.extension){
        const foot=-d/2-p.extension,length=d+p.extension-10
        box(0,18,d/2-5,w,32,10,cloth,3)
        box(0,6,0,w,11,d,cloth,2)
        for(const sign of [-1,1]){
          box(sign*(w/2-3),14,0,6,25,d,cloth,2)
          cyl(sign*(w/2-9),5,foot+5,.9,10,dark)
          box(sign*(w-14)/4,21,d/2-19,(w-16)/2,7,16,'#fff9eb',3).rotation.x=.14
        }
        box(0,10,foot+length/2,w-13,2,length,dark,1)
        box(0,14,foot+length/2,w-12,7,length,'#ede6d8',3)
        box(0,18,foot+23,w-10,4,48,material('#82947e',1,3,2),2)
        box(0,20,foot+43,w-10,3,9,material('#abb7a7',0,3,1),1)
        shade(0,foot+24,w*1.4,80,.06)
        continue
      }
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
  prop('weights',[wallGroups.breast])
  const [wx,wz]=center(R.weights)
  for(const i of [-1,1]){
    cyl(wx+i*6,4,wz,1,12,dark).rotation.x=Math.PI/2
    for(const j of [-1,1])cyl(wx+i*6,4,wz+j*4,4,3,black).rotation.x=Math.PI/2
  }
  scene.updateMatrixWorld(true)
  for(const {group,bounds} of cut)group.traverse(o=>{
    if(!o.isMesh||o.material.transparent)return
    o.geometry.computeBoundingBox()
    bounds.push(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))
  })
  paint()
}
Promise.allSettled(samples.map(img=>img.decode())).then(()=>{
  if(lastDesign)build(lastDesign)
})
