// SPDX-License-Identifier: MIT
import * as T from 'three'
import {yaw} from './city.js'

export function makePack(scene,uniforms){
  const limit=400
  const body=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.ShaderMaterial({
    vertexShader:`
      varying vec3 tint,n,v;
      void main(){
        tint=instanceColor;
        vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
        v=cameraPosition-w;
        mat3 m=mat3(instanceMatrix);
        n=m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:`
      varying vec3 tint,n,v;
      void main(){
        vec3 N=normalize(n);
        float rim=pow(1.-abs(dot(N,normalize(v))),2.);
        float farView=smoothstep(6.,34.,length(v));
        gl_FragColor=vec4(tint*(.24+.52*farView+rim*(.49+.38*farView)),1.);
      }`
  }),limit*18)
  body.frustumCulled=false
  body.instanceColor=new T.InstancedBufferAttribute(new Float32Array(limit*18*3),3)
  body.name='runners'
  scene.add(body)
  // One cloud per articulated body part. Share the joint transforms with the
  // silhouette so sparks move with the stride until they peel off into the air.
  const cloud=new T.InstancedBufferGeometry()
  const seeds=new Float32Array(128*3)
  let seed=39
  for(let i=0;i<seeds.length;i++)seeds[i]=(seed=seed*16807%2147483647)/2147483647
  cloud.setAttribute('position',new T.BufferAttribute(seeds,3))
  cloud.setAttribute('joint',body.instanceMatrix)
  cloud.setAttribute('hue',body.instanceColor)
  const wake=new T.InstancedBufferAttribute(new Float32Array(limit*2),2,false,18)
  cloud.setAttribute('wake',wake)
  const sparks=new T.Points(cloud,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute mat4 joint;
      attribute vec3 hue;
      attribute vec2 wake;
      uniform float time;
      uniform vec2 resolution;
      varying vec3 light;
      void main(){
        float seed=fract(position.x+float(gl_InstanceID)*.618034);
        float age=fract(position.y+time*(.9+seed));
        float drift=step(.88,position.z)*age*length(wake);
        float a=seed*6.283+time*.19;
        float y=position.y*2.-1.;
        float r=sqrt(max(0.,1.-y*y));
        vec3 p=vec3(r*cos(a),y,r*sin(a))*(1.015+position.z*.15);
        vec3 w=(joint*vec4(p,1.)).xyz;
        w.xz+=wake*drift*(1.+seed);
        w.xy+=drift*vec2((position.x-.5)*.94,-.28+.2*sin(a*5.));
        vec4 mv=viewMatrix*vec4(w,1.);
        gl_Position=projectionMatrix*mv;
        float area=length(joint[0].xyz)*length(joint[1].xyz);
        float size=clamp(sqrt(area)*8.,.43,1.55);
        float px=resolution.y*projectionMatrix[1][1]*.5/max(.1,-mv.z);
        float diameter=px*(.009+.017*seed)*size;
        gl_PointSize=clamp(diameter,1.,6.);
        float flash=.7+.3*sin(7.*time+seed*62.);
        light=(hue*1.4+vec3(.36)*pow(seed,8.))*flash*min(1.,diameter*diameter)*(1.-drift);
      }`,
    fragmentShader:`
      varying vec3 light;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(light*(1.-smoothstep(.05,.5,d)),1.);
      }`
  }))
  sparks.frustumCulled=false
  scene.add(sparks)
  body.userData.wake=wake
  const matrix=new T.Matrix4(), rot=new T.Quaternion(), up=new T.Vector3(0,1,0)
  const dir=new T.Vector3(), center=new T.Vector3(), size=new T.Vector3()
  let count
  function part(a,b,w,d,color){
    dir.subVectors(b,a)
    const len=dir.length()
    matrix.compose(center.lerpVectors(a,b,.5),rot.setFromUnitVectors(up,dir.normalize()),size.set(w,len*.53+.025,d))
    body.setMatrixAt(count,matrix)
    body.setColorAt(count++,color)
  }
  // Distant ghosts in large imports keep a luminous marker and remain selectable.
  const dots=new T.BufferGeometry()
  const lights=new T.Points(dots,new T.PointsMaterial({size:1.25,vertexColors:true}))
  lights.frustumCulled=false
  lights.name='distant'
  scene.add(lights)
  return function pose(field,clock,focus,view,camera){
    count=0
    if(field.length>limit){
      const byDistance=field.slice().sort((a,b)=>a===focus?-1:b===focus?1:Math.abs(a.s-focus.s)-Math.abs(b.s-focus.s))
      const far=byDistance.splice(limit)
      if(!dots.attributes.position||dots.attributes.position.count<far.length){
        for(const name of ['position','color'])dots.setAttribute(name,new T.BufferAttribute(new Float32Array(far.length*3),3))
      }
      far.forEach((g,j)=>{
        dots.attributes.position.setXYZ(j,g.x,1,-g.s)
        dots.attributes.color.setXYZ(j,g.color.r,g.color.g,g.color.b)
      })
      dots.attributes.position.needsUpdate=dots.attributes.color.needsUpdate=true
      dots.setDrawRange(0,far.length)
      field=byDistance
      lights.visible=true
    }else lights.visible=false
    for(const g of field){
      if(g===focus&&(view==='first'||Math.hypot(camera.position.x-g.x,camera.position.z+g.s)<.65))continue
      // Keep the tracked athlete visible through a crowded field.
      if(g!==focus && camera.position.y<3.5){
        const p=new T.Vector3(g.x,1,-g.s).sub(camera.position)
        const axis=new T.Vector3(focus.x,1,-focus.s).sub(camera.position)
        const t=p.dot(axis)/axis.lengthSq()
        if(p.lengthSq()<1.4 || (t>0 && t<1 && p.addScaledVector(axis,-t).lengthSq()<.24))continue
      }
      const {x,s,color}=g, z=-s, a=yaw(s), ca=Math.cos(a), sa=Math.sin(a)
      const pt=(u,y,v)=>new T.Vector3(x+ca*u+sa*v,y,z+ca*v-sa*u)
      const phase=g.phase, run=clock>0&&g.moving?1:0
      const swing=Math.sin(phase)*run
      const hip=.951+run*(.083*swing*swing-.055)
      const neck=pt(0,hip+.59,-.112)
      part(pt(0,hip-.083,0),pt(0,hip+.4,-.074),.147,.122,color)
      part(pt(0,hip+.1,-.03),pt(0,hip+.56,-.11),.188,.124,color)
      part(pt(0,hip+.48,-.102),pt(0,hip+.68,-.14),.076,.073,color)
      part(neck,pt(0,hip+.825,-.166),.103,.122,color)
      for(const sign of [-1,1]){
        const t=sign*swing
        // Drive the foot through contact, heel lift and recovery. Solve the
        // knee from two equal bones, keeping the sole planted during stance.
        const heel=run*Math.max(0,sign*Math.cos(phase+.62)+.32)/1.32
        const ay=.097+.44*heel*heel
        const az=-.35*t+run*(.105*Math.sin(2*phase)+.134*(1+sign*Math.cos(phase)))
        const reach=Math.hypot(hip-ay,az)
        const kneeOffset=Math.sqrt(Math.max(0,.445**2-(reach/2)**2))/reach
        const ky=(ay+hip)/2-az*kneeOffset, kz=az/2-(hip-ay)*kneeOffset
        const knee=pt(sign*.093,ky,kz)
        const ankle=pt(sign*.09,ay,az)
        part(pt(sign*.086,hip+.067,0),knee,.092,.098,color)
        part(knee,ankle,.061,.072,color)
        part(knee,pt(sign*.092,(ky+ay)/2,(kz+az)/2+.018),.068,.08,color)
        part(pt(sign*.09,ay,az+.05),pt(sign*.09,Math.max(.057,ay-.04-.13*heel),az-.18+.061*heel),.056,.056,color)
        const arm=.32+t*.8
        const ey=hip+.49-.315*Math.cos(arm), ez=-.1+.315*Math.sin(arm)
        const elbow=pt(sign*.221,ey,ez)
        const hand=pt(sign*.16,ey-.273*Math.sin(arm-.49),ez-.27*Math.cos(arm-.49))
        part(pt(sign*.156,hip+.515,-.09),elbow,.069,.073,color)
        part(elbow,hand,.049,.055,color)
        part(hand,hand.clone().add(new T.Vector3(0,.054,-.038)),.046,.05,color)
      }
      wake.setXY(count/18-1,sa*run,ca*run)
      if(count>=limit*18)break
    }
    cloud.instanceCount=count
    cloud.setDrawRange(0,camera.position.y>24?8:camera.position.y>8?42:128)
    wake.needsUpdate=true
    body.count=count
    body.instanceMatrix.needsUpdate=true
    if(body.instanceColor)body.instanceColor.needsUpdate=true
  }
}
