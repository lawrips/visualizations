// SPDX-License-Identifier: MIT
import * as T from 'three'
import {yaw} from './city.js'

export function makePack(scene){
  const limit=320
  const body=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.ShaderMaterial({
    vertexShader:`
      varying vec3 tint,n,v,p;
      void main(){
        tint=instanceColor;
        vec3 w=(instanceMatrix*vec4(position,1.)).xyz;
        p=position;
        v=cameraPosition-w;
        mat3 m=mat3(instanceMatrix);
        n=m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,
    fragmentShader:`
      varying vec3 tint,n,v,p;
      void main(){
        vec3 N=normalize(n);
        float rim=pow(1.-abs(dot(N,normalize(v))),2.6);
        float light=max(0.,dot(N,normalize(vec3(.4,.7,-.5))));
        float scan=.07*step(.74,fract(gl_FragCoord.y*.3));
        gl_FragColor=vec4(tint*(.28+scan+light*.42+rim*1.68)+vec3(.12,.053,.025)*light+rim*.28,1.);
      }`
  }),limit*18)
  body.frustumCulled=false
  body.name='runners'
  scene.add(body)
  const lines=new T.BufferGeometry()
  const verts=new T.BufferAttribute(new Float32Array(limit*3*6),3)
  const cols=new T.BufferAttribute(new Float32Array(limit*3*6),3)
  lines.setAttribute('position',verts)
  lines.setAttribute('color',cols)
  const trails=new T.LineSegments(lines,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  trails.frustumCulled=false
  scene.add(trails)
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
    let i=0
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
      for(const k of [-1,0,1]){
        const p=pt(k*.105,hip+.26*k,.12), tail=pt(k*.16,hip+.26*k-.32,run*(2.6+k*.75))
        verts.setXYZ(i,p.x,p.y,p.z)
        verts.setXYZ(i+1,tail.x,tail.y,tail.z)
        cols.setXYZ(i,color.r*run*.58,color.g*run*.58,color.b*run*.58)
        cols.setXYZ(i+1,0,0,0)
        i+=2
      }
      if(count>=limit*18)break
    }
    lines.setDrawRange(0,i)
    verts.needsUpdate=cols.needsUpdate=true
    body.count=count
    body.instanceMatrix.needsUpdate=true
    if(body.instanceColor)body.instanceColor.needsUpdate=true
  }
}
