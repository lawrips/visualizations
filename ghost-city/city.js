// SPDX-License-Identifier: MIT
import * as T from 'three'

export const length = 840
export const bend = s => 11*Math.sin(s*.016) + 5*Math.sin(s*.028)
export const yaw = s => -Math.atan(.176*Math.cos(s*.016)+.14*Math.cos(s*.028))

// All scene shaders use display colours, with headroom for emissive surfaces.
const air = `
uniform float time;
uniform sampler2D grain;
uniform float mirror;
float hash(vec2 p) {
  vec3 q = fract(p.xyx*.1031);
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){return texture2D(grain,p/256.).r;}
vec3 haze(vec3 col,vec3 p){
  vec3 ray=p-cameraPosition;
  float d=length(ray);
  float sun=pow(max(0.,dot(normalize(ray),normalize(vec3(.023,.118,-1.)))),7.);
  float height=clamp((p.y+18.)/130.,0.,1.);
  vec3 farColor=mix(vec3(.48,.32,.38),vec3(1.,.565,.29),sun);
  vec3 nearColor=mix(vec3(.24,.19,.30),vec3(.65,.32,.22),sun);
  vec3 fog=mix(nearColor,farColor,smoothstep(35.,550.,d));
  float density=.0038+(.0028*sun)-.0019*height;
  density*=1.-.57*smoothstep(20.,120.,abs(cameraPosition.y));
  return mix(col,fog,1.-exp(-d*density));
}`

export function makeCity(scene, uniforms){
  let seed=351
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const tex=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  uniforms.grain={value:tex}
  const sky=new T.Mesh(new T.SphereGeometry(2500,32,20),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:air+`
    varying vec3 dir;
    void main(){
      vec3 v=normalize(dir);
      float h=v.y;
      float d=distance(v,normalize(vec3(.023,.118,-1.)));
      vec2 p=vec2(atan(v.x,-v.z)*3.,h*18.)+vec2(time*.009,0.);
      float n=.49*noise(p)+.28*noise(p*2.3)+.15*noise(p*5.)+.08*noise(p*13.);
      vec3 col=mix(vec3(1.,.52,.24),vec3(.23,.16,.29),smoothstep(-.08,.58,h+n*.12));
      col=mix(col,vec3(.035,.046,.11),smoothstep(.48,1.,h));
      col+=vec3(.26,.18,.13)*(n-.52);
      col+=vec3(.55,.38,.14)*exp(-d*4.);
      col+=vec3(.48,.54,.8)*(1.-smoothstep(.085,.087,d))*(.65+smoothstep(.01,.18,h));
      col+=vec3(.18,.09,.035)*exp(-22.*abs(d-.085));
      col=mix(col,vec3(.31,.19,.28),smoothstep(0.,.33,-h));
      gl_FragColor=vec4(col,1.);
    }`
  }))
  sky.renderOrder=5
  scene.add(sky)

  // One batched skyline. Each facade gets its own window rhythm, setbacks and service core.
  const blocks=[], v=new T.Vector3(), q=new T.Quaternion(), scale=new T.Vector3(), up=new T.Vector3(0,1,0)
  function box(x,y,z,w,h,d,kind=0,angle=0){
    blocks.push([new T.Matrix4().compose(v.set(x,y,z),q.setFromAxisAngle(up,angle),scale.set(w,h,d)),kind,rand()])
  }
  function tower(x,z,w,h,d){
    const kind=rand()<.55?0:1
    box(x,(h-75)/2,z,w,h+75,d,kind)
    box(x,h-.7,z,w+.45,1.4,d+.45,2)
    box(x,h+1.8,z,w*.7,3.6,d*.65,kind)
    if(rand()<.65){
      const spire=5+rand()*24
      box(x,h+spire*.5,z,.41,spire,.41,2)
      box(x,h+spire,z,.65,.72,.65,3)
      box(x+2,h+spire*.3,z,.25,spire*.6,.25,2)
    }
    if(rand()<.7){
      box(x+w*.29,h*.5,z+d*.5,w*.19,h+2,1.3,2)
      box(x+w*.29,h*.69,z+d*.5+.69,.37,h*.53,.12,rand()<.55?4:5)
    }
    if(kind===1) for(let k=1;k<4;k++) box(x,h*k*.25,z,w+.5,.67,d+.5,2)
  }
  for(const sign of [-1,1]){
    for(let row=0;row<12;row++){
      const pitch=row===0?32:49
      for(let s=-185;s<length+760;s+=pitch){
        const w=row===0?14+rand()*10:20+rand()*21
        const x=row===0?bend(s)+sign*(26+w/2+rand()*6):sign*(80+row*48+rand()*9)
        const gap=(s>275&&s<435)||(s>615&&s<725)
        const h=row===0?(gap?-14:12+rand()**2*88):10+rand()**3*(row>3?260:156)
        if(h>0) tower(x,-s,w,h,pitch*(.52+rand()*.42))
        else box(x,-40,-s,w,50,26)
      }
    }
  }
  // A distant horizon of narrow towers beneath the sun.
  for(let i=0;i<86;i++) tower(rand()*660-330,-length-360-rand()*460,9+rand()*20,20+rand()**3*106,20)

  const deck=new T.Group()
  scene.add(deck)
  const road=new T.PlaneGeometry(24,length+220,1,530).rotateX(-Math.PI/2).translate(0,0,-length/2)
  const pos=road.attributes.position
  for(let i=0;i<pos.count;i++) pos.setX(i,pos.getX(i)+bend(-pos.getZ(i)))
  deck.add(new T.Mesh(road,new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec3 p;varying vec2 st;
      void main(){p=position;st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:air+`
    varying vec3 p;varying vec2 st;
    uniform sampler2D reflection;
    uniform vec2 resolution;
    void main(){
      float x=abs(st.x-.5)*24.;
      float z=-p.z;
      vec2 uv=gl_FragCoord.xy/resolution;
      float dist=distance(p,cameraPosition);
      float grit=noise(p.xz*66.);
      float puddle=noise(p.xz*vec2(.66,1.8));
      float ripple=noise(p.xz*vec2(5.,39.))-.5;
      vec2 shift=vec2(.018,.06)*ripple*(.45+puddle)*min(1.,22./dist);
      vec3 refl=texture2D(reflection,vec2(uv.x,1.-uv.y)+shift).rgb;
      float fresnel=1.-abs(cameraPosition.y)/dist;
      vec3 col=vec3(.047,.042,.081)+refl*(.09+.58*fresnel)*(.55+.7*puddle);
      col+=grit*.039;
      float fw=max(.016,fwidth(x));
      float stripe=1.-smoothstep(.048,.048+fw,abs(mod(x+1.9,3.8)-1.9));
      col+=vec3(.26,.21,.18)*stripe*step(mod(z,7.),2.7)*(1.-smoothstep(.12,.6,fw));
      col+=vec3(.88,.42,.16)*(1.-smoothstep(.04,.04+fw,abs(x-10.65)));
      col+=vec3(.41,.12,.04)*smoothstep(8.,11.8,x)*(.6+grit);
      float line=min(abs(z),abs(z-${length}.));
      col+=vec3(.8,.74,.59)*step(line,1.2)*mod(floor(x*2.)+floor(z*2.),2.);
      gl_FragColor=vec4(haze(col,p),1.);
    }`
  })))
  for(let s=-110;s<length+110;s+=4){
    const x=bend(s), a=yaw(s), l=4.1/Math.cos(a)
    box(x,-1.55,-s,24,3,l,2,a)
    if(s%32===2) box(x,-37,-s,6,70,6,2)
    for(const side of [-1,1]){
      const edge=x+side*11.6
      box(edge,.47,-s,.55,1.03,l,2,a)
      box(edge-side*.3,.78,-s,.12,.115,l,4,a)
      box(edge-side*.3,.14,-s,.1,.08,l*.75,5,a)
      if((s+110)%24===0){
        box(edge,4,-s,.15,8,.15,2)
        box(edge-side*1.4,8,-s,3,.14,.22,2)
        box(edge-side*2,7.88,-s,1.7,.12,.2,6)
        box(edge-side*.1,6,-s,.07,3,.14,4)
      }
    }
  }
  // Twin cable-stayed spans.
  for(const s of [318,396,668]) for(const side of [-1,1]){
    const x=bend(s)+side*13
    box(x,-8,-s,2.2,100,3,2)
    box(x,40,-s,2.3,1,3.1,3)
    box(x-side*1.12,22,-s,.13,35,.2,6)
    for(let j=-7;j<=7;j++) if(j){
      const end=s+j*5
      const start=new T.Vector3(x,41-Math.abs(j)*1.9,-s)
      const b=new T.Vector3(bend(end)+side*12,1,-end)
      const delta=b.clone().sub(start)
      blocks.push([new T.Matrix4().compose(start.lerp(b,.5),q.setFromUnitVectors(up,delta.clone().normalize()),scale.set(.115,delta.length(),.115)),2,0])
    }
  }
  for(const s of [178,519,752]){
    box(0,21,-s,180,2,7,2)
    box(0,20.6,-s+3.55,180,.18,.1,6)
    for(const sign of [-1,1])box(bend(s)+sign*17,-10,-s,2,60,6,2)
    for(let j=0;j<7;j++)box(0,23.6,-s,13.8,3.2,3.7,10+j)
  }
  for(let i=0;i<88;i++){
    const s=rand()*1100
    const h=rand()*63+31
    const w=2+rand()*5
    box(0,h,-s,w,1.2,2.25,20+i)
  }
  // Light boxes along the viaduct, printed on procedural canvas textures.
  function sign(s,side,text,accent){
    const finish=side===0
    const canvas=document.createElement('canvas')
    canvas.width=finish?1024:256
    canvas.height=finish?128:768
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#0e0b18'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle=accent
    ctx.textAlign='center'
    if(finish){
      ctx.font='bold 75px monospace'
      ctx.fillText('F I N I S H',512,90)
      for(const x of [64,840])for(let i=0;i<3;i++)ctx.fillRect(x+i*38,24,19,80)
      for(const a of [-1,1]){
        box(bend(s)+a*11.6,4,-s,.68,8,.6,2)
        box(bend(s)+a*11.6,4,-s+.32,.14,8,.1,6)
      }
    }else{
      ctx.fillRect(0,0,256,6)
      ctx.beginPath();ctx.arc(128,163,96,0,Math.PI*2);ctx.fill()
      ctx.fillStyle='#0e0b18'
      for(let y=0;y<9;y++)ctx.fillRect(0,155+y*13,256,y+2)
      ctx.fillStyle=accent
      ctx.font='bold 160px Arial'
      ctx.fillText(text,128,458)
      ctx.font='bold 28px monospace'
      ctx.fillText('S O L A R',128,520)
      for(let j=0;j<35;j++)ctx.fillRect(27+j*6,668,rand()*5,45)
      ctx.fillRect(0,761,256,7)
    }
    const map=new T.CanvasTexture(canvas)
    const board=new T.Mesh(new T.PlaneGeometry(finish?24:7,finish?3:21),new T.ShaderMaterial({
      uniforms:{...uniforms,printMap:{value:map}},
      vertexShader:`varying vec3 p;varying vec2 st;
        void main(){st=uv;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:air+`
        varying vec3 p; varying vec2 st;uniform sampler2D printMap;
        void main(){
          vec3 rgb=texture2D(printMap,st).rgb*(1.42+.18*sin(st.y*690.+time*5.));
          gl_FragColor=vec4(haze(rgb,p),1.);
        }`
    }))
    board.position.set(bend(s)+side*19,finish?8:16,-s)
    board.rotation.y=-side*.66
    scene.add(board)
    if(!finish)box(board.position.x,-3,-s-1.9,1,37,1,2)
  }
  ;[49,128,232,274,458,564,612,787].forEach((s,i)=>sign(s,i%2?1:-1,'0'+(i+1),i%3?'#ff6339':'#73c9ff'))
  sign(length,0,'','#ffe6a6')
  const geo=new T.BoxGeometry()
  geo.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(blocks.flatMap(b=>b.slice(1))),2))
  const skyline=new T.InstancedMesh(geo,new T.ShaderMaterial({
    uniforms,
    vertexShader:`attribute vec2 info;uniform float time;
      varying vec2 id; varying vec3 p,n,local;
      void main(){
        local=position;
        id=info; p=(instanceMatrix*vec4(position,1.)).xyz;
        if(id.x>=20.)p.x+=mod(time*(9.+id.y*15.)+id.y*517.,310.)-155.;
        else if(id.x>=10.)p.x+=mod(time*28.+abs(p.z),270.)-180.+(id.x-10.)*14.;
        n=normalize(mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:air+`
      varying vec2 id;varying vec3 p,n,local;
      void main(){
        if(mirror>.5&&p.y<0.)discard;
        vec3 col=vec3(.039,.037,.072)+vec3(.04,.025,.019)*id.y;
        col+=vec3(.16,.066,.017)*max(0.,dot(n,normalize(vec3(.37,.48,-1.))));
        col+=vec3(.09,.062,.06)*max(0.,n.y);
        if(id.x<1.5 && abs(n.y)<.5){
          vec2 coord=vec2(abs(n.x)>.5?p.z:p.x,p.y);
          vec2 w=coord/vec2(.75+id.y*1.55,1.65+id.y*1.65);
          vec2 cell=floor(w);
          vec2 f=fract(w);
          float r=hash(cell+id.y);
          float room=hash(floor(cell/vec2(4.,1.))+id.y);
          float lit=step(.71,.58*r+.59*room);
          vec2 border=abs(f-.5);
          float opening=step(border.x,.37)*step(border.y,mix(.245,.095,id.x));
          float aa=smoothstep(.38,1.6,max(fwidth(w.x),fwidth(w.y)));
          float light=mix(lit*opening,.055,aa);
          col+=mix(vec3(.33,.64,.82),vec3(1.,.57,.215),step(.32,id.y))*light*(.14+room*room*.94);
          col+=vec3(.037,.029,.031)*step(.84,f.x);
          col*=.8+.2*noise(coord*.2);
          if(id.x>.5 && mod(cell.y,11.)<.5 && f.y>.86)col+=vec3(.8,.24,.07);
        }
        if(id.x>2.5&&id.x<10.) col=id.x<3.5?vec3(2.,.066,.01):id.x<4.5?vec3(2.,.55,.105):id.x<5.5?vec3(.21,1.12,1.7):vec3(2.,1.39,.79);
        if(id.x>=10.){
          if(abs(local.y-.08)<.16 && fract(local.x*8.)>.13)col=vec3(1.32,.76,.32);
          if(abs(local.y+.29)<.042)col=vec3(.24,1.2,1.92);
          if(local.x<-.43&&local.y<-.14)col=vec3(2.,.09,.012);
        }
        if(id.x>=20.&&abs(local.x)>.35&&local.y>.19)discard;
        gl_FragColor=vec4(haze(col,p),1.);
      }`
  }),blocks.length)
  blocks.forEach(([matrix],i)=>skyline.setMatrixAt(i,matrix))
  skyline.name='skyline'
  scene.add(skyline)
  return deck
}
