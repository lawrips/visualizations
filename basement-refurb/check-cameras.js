// Run with page.evaluate(checkCameras) on the loaded planner. Sample the
// sightline in world space independently of scene.js's segment intersection.
function checkCameras(){
  const previous=preset
  const solids=[]
  scene.traverse(o=>{
    if(!o.isMesh||!o.parent.name)return
    o.geometry.computeBoundingBox()
    solids.push([o.parent,o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)])
  })
  let count=0
  function check(){
    const eye=camera.position,focus=orbit.target
    for(const [group,box] of solids){
      if(!group.visible)continue
      const pt=eye.clone()
      for(let i=1;i<512;i++){
        pt.lerpVectors(eye,focus,i/512)
        if(box.containsPoint(pt))throw Error(group.name+' blocks '+eye.toArray()+' to '+focus.toArray())
      }
    }
    const ceiling=cut.find(c=>c.group.name==='ceiling')
    if(ceiling.group.visible!==(eye.y<H))throw Error('Ceiling visibility')
    count++
  }
  try{
    for(let i=0;i<views.length;i++){
      go(i,false)
      check()
      const radius=camera.position.distanceTo(orbit.target)
      for(let degree=0;degree<360;degree+=5){
        const a=degree*Math.PI/180
        camera.position.set(radius*Math.cos(a),i?12:radius*.8,radius*Math.sin(a)).add(orbit.target)
        updateCuts()
        check()
      }
    }
    return count
  }finally{go(previous,false)}
}
module.exports=checkCameras
