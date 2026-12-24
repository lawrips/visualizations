// SPDX-License-Identifier: MIT
import * as T from 'three'
import {bend,yaw,length} from './city.js'

// Cross sections from tail to nose, with a glazed cockpit and outrigger thrusters.
export function makeTraffic(scene,uniforms,air){
  const vertices=[],colors=[]
  function face(points,color){
    for(let i=2;i<points.length;i++){
      for(const p of [points[0],points[i-1],points[i]]){
        vertices.push(...p)
        colors.push(...color)
      }
    }
  }
  const hull=[.135,.113,.156], roof=[.45,.26,.18], dark=[.049,.05,.084]
  const glass=[.065,.094,.157], chrome=[.55,.42,.32]
  const red=[3,.09,.045], white=[1.6,2,2], blue=[.13,1.06,2]
  function shell(sections,center,top,side){
    let prev
    for(const [z,w,y,b] of sections){
      const rim=[[center-w,y,z],[center+w,y,z],[center+w,b,z],[center-w,b,z]]
      if(!prev)face(rim,side)
      else for(let j=0;j<4;j++){
        const k=(j+1)%4
        face([prev[j],prev[k],rim[k],rim[j]],j===0?top:j===2?dark:side)
      }
      prev=rim
    }
    face(prev,side)
  }
  shell([[2.48,.89,.38,-.18],[1.2,1.13,.46,-.42],[-1.6,1.04,.26,-.36],[-2.82,.68,.06,-.1]],0,roof,hull)
  shell([[1.77,.83,.46,.4],[.71,.69,1.04,.4],[-.45,.64,1,.34],[-1.96,.83,.22,.18]],0,glass,dark)
  shell([[.75,.71,1.07,1],[-.46,.65,1.04,.99]],0,chrome,roof)
  for(const sign of [-1,1]){
    const x=sign*1.09
    shell([[2.16,.23,.09,-.38],[.95,.31,.24,-.42],[-1.48,.19,.04,-.37],[-1.95,.09,-.06,-.18]],x,hull,dark)
    shell([[2.17,.19,.025,-.20],[2.19,.19,.025,-.20]],x,blue,blue)
    shell([[1.93,.095,-.43,-.46],[-1.44,.09,-.4,-.43]],x,blue,blue)
    shell([[-2.45,.23,.15,.04],[-2.79,.15,.105,.026]],sign*.59,white,white)
    shell([[2.5,.32,.33,.13],[2.53,.32,.33,.13]],sign*.55,red,red)
    shell([[2.22,.05,.66,.22],[1.26,.055,.34,.2]],sign*.87,roof,hull)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const cars=new T.InstancedMesh(geo,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 p,tint,n;
      void main(){
        p=(instanceMatrix*vec4(position,1.)).xyz;
        tint=color;
        n=mat3(instanceMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:air+`varying vec3 p,tint,n;
      void main(){
        float shine=pow(1.-abs(dot(normalize(cameraPosition-p),normalize(n))),4.);
        vec3 col=tint+vec3(.42,.18,.06)*shine;
        gl_FragColor=vec4(haze(col,p),1.);
      }`
  }),34)
  cars.frustumCulled=false
  cars.name='traffic'
  scene.add(cars)
  const car=new T.Object3D()
  // Opposing express lanes follow the bends. Cross traffic uses gaps between blocks.
  return time=>{
    for(let i=0;i<cars.count;i++){
      const dir=i%2?1:-1
      if(i<28){
        const s=T.MathUtils.euclideanModulo(83*Math.floor(i/2)+time*dir*17+dir*29,length+320)-120
        car.position.set(bend(s)+dir*8,30+dir*3+Math.sin(s*.036),-s)
        car.rotation.set(.02,yaw(s)+(dir<0?Math.PI:0),.09*Math.sin(s*.017),'YXZ')
      }else{
        const s=[350,430,634][Math.floor((i-28)/2)]
        const x=((time*19+i*83)%232-116)*dir
        car.position.set(x,47+dir*4+Math.sin(x*.04),-s)
        car.rotation.set(0,-dir*Math.PI/2,.05*Math.sin(x*.05))
      }
      car.updateMatrix()
      cars.setMatrixAt(i,car.matrix)
    }
    cars.instanceMatrix.needsUpdate=true
  }
}
