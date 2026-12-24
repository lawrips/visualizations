// SPDX-License-Identifier: MIT
// Software preview for browsers without WebGL. Reuse the live camera, skyline and joint transforms.
import * as T from 'three'
import {bend,length} from './city.js'
let windows
function facade(){
  const tile=document.createElement('canvas')
  tile.width=256;tile.height=512
  const c=tile.getContext('2d')
  c.fillStyle='#161527';c.fillRect(0,0,256,512)
  for(let j=0;j<64;j++)for(let i=0;i<26;i++){
    const n=Math.sin(i*71+j*29)*79871
    c.fillStyle=n-Math.floor(n)>.78?(i%3?'#ff9453':'#74bce8'):'#292036'
    c.fillRect(i*10,j*8,7,3)
  }
  c.fillStyle='#ff7137';c.fillRect(8,0,2,213)
  return tile
}
export function drawCity(canvas,camera,scene,time){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  camera.updateMatrixWorld()
  const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements
  function project(x,y,z){
    const d=m[3]*x+m[7]*y+m[11]*z+m[15]
    return [(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/d)*w/2,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/d)*h/2,d]
  }
  function poly(color,...pts){
    if(pts.some(p=>p[2]<.02))return
    c.fillStyle=color
    c.beginPath()
    for(const p of pts)c.lineTo(p[0],p[1])
    c.closePath();c.fill()
  }
  function line(a,b,width,color){
    if(a[2]<.02||b[2]<.02)return
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
  }
  const sun=project(230,1180,-10000)
  const sx=T.MathUtils.clamp(sun[0],-w*.15,w*1.15)
  const sy=T.MathUtils.clamp(sun[1],0,h*.53)
  const sky=c.createRadialGradient(sx,sy,0,sx,sy,h*1.1)
  ;['#fffcd3','#ffac4a','#b65949','#572d46','#111023'].forEach((v,i)=>sky.addColorStop(i/4,v))
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  c.fillStyle='#fffbd9';c.beginPath();c.arc(sun[0],sun[1],h*.096,0,Math.PI*2);c.fill()
  const skyline=scene.getObjectByName('skyline')
  const blocks=skyline.instanceMatrix.array
  const towers=[]
  for(let i=0;i<blocks.length;i+=16){
    const height=blocks[i+5]
    if(height<78||blocks[i]<6)continue
    const x=blocks[i+12],z=blocks[i+14]
    const p=project(x,0,z)
    if(p[2]>3&&p[2]<560&&p[0]>-h&&p[0]<w+h)towers.push([p[2],x,z,blocks[i],height-75,blocks[i+10]])
  }
  windows??=facade()
  for(const [d,x,z,b,y,depth] of towers.sort((a,b)=>b[0]-a[0])){
    const left=x-b/2,right=x+b/2,front=z+depth/2,back=z-depth/2
    const a=project(left,y,front),u=project(right,y,front),v=project(right,y,back),o=project(left,y,back)
    c.globalAlpha=Math.min(1,1.22*Math.exp(-d*.0055))
    poly('#553342',a,u,v,o)
    function face(p,q,r,s,dark){
      if(Math.min(p[2],q[2])<1)return
      poly('#171528',p,q,r,s)
      c.save();c.clip()
      const x0=Math.min(p[0],q[0],r[0],s[0]),y0=Math.min(p[1],q[1])
      const width=Math.max(p[0],q[0],r[0],s[0])-x0
      const height=Math.max(r[1],s[1])-y0
      c.globalAlpha*=dark?.29:.86
      c.drawImage(windows,x0,y0,width,height)
      c.restore()
    }
    if(camera.position.z>front)face(a,u,project(right,-75,front),project(left,-75,front),false)
    const side=camera.position.x<x?left:right
    face(side===left?a:u,side===left?o:v,project(side,-75,back),project(side,-75,front),true)
    const top=project(x,y+13,z)
    line(top,project(x,y,z),1,'#241428')
    c.fillStyle='#ff5439';c.fillRect(top[0],top[1],2,2)
  }
  c.globalAlpha=1
  const cars=scene.getObjectByName('traffic')
  const {position,color}=cars.geometry.attributes
  const matrix=new T.Matrix4(),v=new T.Vector3(),faces=[]
  for(let j=0;j<cars.count;j++){
    cars.getMatrixAt(j,matrix)
    const [x,y,d]=project(...v.setFromMatrixPosition(matrix).toArray())
    if(d<3||d>340||x< -100||x>w+100||y< -100||y>h+100)continue
    for(let k=0;k<position.count;k+=3){
      const pts=[k,k+1,k+2].map(i=>project(...v.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray()))
      const rgb=[0,1,2].map(i=>Math.round(255*color.array[k*3+i]))
      faces.push([pts.reduce((total,p)=>total+p[2]/3,0),rgb,pts])
    }
  }
  for(const [d,rgb,pts] of faces.sort((a,b)=>b[0]-a[0])){
    c.globalAlpha=Math.min(1,1.1*Math.exp(-d*.005))
    poly('rgb('+rgb.join(',')+')',...pts)
  }
  c.globalAlpha=1
  const at=(s,x,y=0)=>project(bend(s)+x,y,-s)
  const from=-camera.position.z
  const pavement=c.createLinearGradient(0,h*.3,0,h)
  pavement.addColorStop(0,'#f59c61');pavement.addColorStop(.45,'#362434');pavement.addColorStop(1,'#121221')
  const lateral=Math.abs(camera.matrixWorld.elements[8])>.65
  if(lateral){c.fillStyle='#241d2e';c.fillRect(0,h*.49,w,h)}
  for(let s=Math.min(length+105,Math.floor(from+450));s>from-28;s--){
    c.globalAlpha=Math.min(1,Math.max(0,(from+450-s)/270))
    poly(pavement,at(s,-12),at(s,12),at(s-1.02,12),at(s-1.02,-12))
    for(const side of [-1,1]){
      const x=side*11.7
      poly('#201729',at(s,x),at(s,x,1),at(s-1,x,1),at(s-1,x))
      line(at(s,x,1),at(s-1,x,1),2,'#ff8943')
      line(at(s,x,.2),at(s-1,x,.2),1,'#86e7fa')
      if(s%21===0){
        line(at(s,x),at(s,x,8),2,'#19111e')
        line(at(s,x,8),at(s,x*.75,8),2,'#ffe2ae')
      }
      if(s%7===0)line(at(s,x/3),at(s-2,x/3),1.6,'#f6b18d80')
    }
    if(s===length)line(at(s,-12),at(s,12),5,'#ffffff')
  }
  c.globalAlpha=1
  const runners=scene.getObjectByName('runners'),parts=runners.instanceMatrix.array
  const distant=scene.getObjectByName('distant')
  if(distant.visible){
    const {position,color}=distant.geometry.attributes
    for(let i=0;i<distant.geometry.drawRange.count;i++){
      const [x,y,d]=project(position.getX(i),position.getY(i),position.getZ(i))
      if(d<=0)continue
      c.fillStyle='rgb('+[0,1,2].map(k=>Math.round(255*color.array[i*3+k])).join(',')+')'
      c.fillRect(x,y,2,3)
    }
  }
  const colors=runners.instanceColor?.array
  c.lineCap='round'
  const people=[]
  for(let i=0;i<runners.count;i+=18){
    const k=i*16
    const [x,y,d]=project(parts[k+12],parts[k+13],parts[k+14])
    if(d>.6&&x>-80&&x<w+80&&y>-60&&y<h+160)people.push([d,i,x,y])
  }
  for(const [d,i,x,y] of people.sort((a,b)=>b[0]-a[0])){
    const rgb=[0,1,2].map(j=>Math.min(255,Math.round(255*colors[i*3+j])))
    const unit=h*camera.projectionMatrix.elements[5]/(2*d)
    const reflection=c.createLinearGradient(x,y+unit,x,y+2.3*unit)
    reflection.addColorStop(0,'rgba('+rgb.join(',')+',.31)')
    reflection.addColorStop(1,'transparent')
    line([x,y+unit,1],[x,y+2.3*unit,1],unit*.24,reflection)
    const wake=runners.userData.wake
    const tail=project(parts[i*16+12]+wake.getX(i/18),parts[i*16+13],parts[i*16+14]+wake.getY(i/18))
    const tint='rgb('+rgb.join(',')+')'
    const core='rgb('+rgb.map(v=>v*(unit<14?.74:.31)).join(',')+')'
    let seed=i+37
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    for(let j=i;j<i+18;j++){
      const k=j*16
      const part=t=>project(parts[k+12]+parts[k+4]*t,parts[k+13]+parts[k+5]*t,parts[k+14]+parts[k+6]*t)
      const radius=unit*Math.hypot(parts[k],parts[k+1],parts[k+2])
      const half=j-i===3?.235:.67
      const a=part(-half),b=part(half)
      line(a,b,Math.max(.65,radius*1.88),core)
      c.globalCompositeOperation='lighter'
      c.fillStyle=tint
      const n=Math.min(98,Math.ceil(radius*(Math.hypot(a[0]-b[0],a[1]-b[1])+radius)*.28))
      for(let m=0;m<n;m++){
        const angle=rand()*6.283+time*.35,t=rand(),r=Math.sqrt(rand())*radius
        const age=rand()<.12?(t+time*1.45)%1:0
        const size=Math.max(.8,Math.min(3,unit*(.006+.011*rand())))
        c.globalAlpha=(.64+.33*Math.sin(time*7+angle*4))*(1-age)
        c.fillRect(a[0]+t*(b[0]-a[0])+r*Math.cos(angle)+age*(tail[0]-x),
          a[1]+t*(b[1]-a[1])+r*Math.sin(angle)+age*(tail[1]-y+unit*.18),size,size)
      }
      c.globalAlpha=1
      c.globalCompositeOperation='source-over'
    }
  }
}
