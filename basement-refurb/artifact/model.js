const R=window.ROOM_SPEC, $=s=>document.querySelector(s), {W,D,H}=R
const area=([,,w,d])=>w*d, center=([x,z,w,d])=>[x+w/2,z+d/2]
const feet=n=>Math.floor(Math.round(n)/12)+'′ '+Math.round(n)%12+'″'
function segment(id,offset=0){
  const [x,z,length,side]=R.walls[id], vertical='EW'.includes(side)
  const nx=side==='W'?-1:side==='E'?1:0,nz=side==='N'?-1:side==='S'?1:0
  return {x:x+(vertical?0:offset),z:z+(vertical?offset:0),vertical,nx,nz,length}
}
function swings(){
  const list=R.doors.map(([id,o,w,h,end,out])=>{
    const {x,z,nx,nz,vertical}=segment(id,o+(end?w:0)),a=end?-1:1,b=out?1:-1
    return [x,z,vertical?0:a,vertical?a:0,nx*b,nz*b,w,id]
  })
  const [x,z]=R.cabinet
  for(let i=0;i<6;i++) list.push([x+R.drawerWidth+(i+i%2)*R.panel,z,i%2?-1:1,0,0,-1,R.panel,'cabinet'])
  return list
}
function pieces(s){
  return Object.keys(R.furniture).filter(k=>({bag2:s.seat===6,accent:s.seat===4,table:s.extra===1,ottoman:s.extra===2}[k]??true)).map(k=>{
    let [x,z,r]=s.pos[k], [,,w,d]=R.furniture[k],chaise=0
    if(k==='seat'||k==='bag2') [w,d,chaise]=s.dims
    const extension=k==='seat'&&s.seat===7&&s.bedOpen?R.pullout:0
    const rects=[[-w/2,-d/2,w,d]]
    if(extension)rects.push([6-w/2,-d/2-extension,w-12,extension])
    if(chaise>d) rects.push([s.seat===3?w/2-w/3:-w/2,d/2-chaise,w/3,chaise-d])
    const bounds=rects.map(([u,v,a,b])=>[[x+u,z+v,a,b],[x-v-b,z+u,b,a],[x-u-a,z-v-b,a,b],[x+v,z-u-a,b,a]][r])
    return {k,x,z,r,w,d,chaise,extension,bounds}
  })
}
const names={seat:'Seating',bag2:'Bag 2',bike:'Peloton',bed:'Dog bed',accent:'Accent chair',table:'Coffee table',ottoman:'Ottoman'}
const pieceName=(k,s)=>k==='seat'&&s.seat===6?'Bag 1':k==='seat'&&s.seat===7&&s.bedOpen?'Sleeper':names[k]
function checks(s){
  const parts=pieces(s),issues=new Set(),pad=R.bikeBuffer
  const hit=([x,z,w,d],[a,b,c,e])=>x<a+c&&x+w>a&&z<b+e&&z+d>b
  for(const p of parts) for(const rect of p.bounds){
    const [x,z,w,d]=rect, name=pieceName(p.k,s)
    if(hit(rect,R.tv))issues.add(name+' overlaps TV console')
    if(x<0||z<0||x+w>R.bathX||z+d>D||R.solids.some(b=>hit(rect,b))) issues.add(name+' overlaps a fixture or wall')
    if(hit(rect,R.hearth)) issues.add(name+' blocks hearth')
    for(const [a,b,u,v,m,n,r,id] of swings()){
      const dx=Math.max(0,u===1?x-a:u===-1?a-x-w:v===0?0:m===1?x-a:a-x-w)
      const dz=Math.max(0,v===1?z-b:v===-1?b-z-d:n===1?z-b:b-z-d)
      if(hit(rect,[a+Math.min(0,u+m)*r,b+Math.min(0,v+n)*r,r,r])&&Math.hypot(dx,dz)<r)
        issues.add(name+' in '+id+' swing')
    }
    for(const [a,b,c,e] of R.paths) if(hit(rect,[a,b,c,e])){
      const gap=Math.max(0,a+c-x-w)
      issues.add(name+' · '+Math.round(gap)+'″ east path '+(gap<30?'(under 30″)':'(aim for 36″)'))
    }
    for(const q of parts) if(p.k!==q.k){
      const margin=q.k==='bike'?pad:0
      if(q.bounds.some(b=>hit([x-margin,z-margin,w+2*margin,d+2*margin],b)))
        issues.add([name,pieceName(q.k,s)].sort().join(' / ')+' conflict')
    }
  }
  return [...issues]
}
const st=R.stairs, chaseInMain=Math.max(0,W-R.chase[0])*R.chase[3],
 mainArea=(area(R.carpet[0])+area(R.carpet[1])-area(R.chimney)-chaseInMain-area(R.hearth)-area(R.cabinet))/144,
 hallArea=area(R.carpet[2])/144,stairArea=width=>width*(st.rect[3]+st.steps*st.rise)/144
function estimate(s){
  const stairs=stairArea([st.rect[2],0,s.floorCat?st.rect[2]:st.runner][s.stairs]), net=mainArea+hallArea+stairs
  return [mainArea,hallArea,stairs,net*.1,net*1.1]
}
function viewing(s){
  const [x,z]=s.pos.seat,[tx,tz,tw,td]=R.tv
  return Math.hypot(x-tx-tw/2,z-(s.mount?2:tz+td/2))
}
// Texture tiles shared by samples and WebGL.
const finishesByFloor=[[],[['Natural blonde','#f2d399'],['Honey amber','#d59a50'],['Carbonized','#995f37']],
  [['White oak','#e3cdae'],['Natural oak','#cb955d'],['Smoked oak','#89634a'],['Walnut','#694333'],['Light ash','#eee0c9']]]
function floorSample(s){
  return s.floorCat?[s.floorCat+3,finishesByFloor[s.floorCat][s.plank][1]]:[s.type,s.carpet]
}
const samples=['berber','plush','herringbone','cherry','bamboo','wood','marble','linen'].map(id=>$('#tex-'+id))
