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
// Deterministic texture tiles shared by samples and WebGL.
const finishesByFloor=[[],[['Natural blonde','#f2d399'],['Honey amber','#d59a50'],['Carbonized','#995f37']],
  [['White oak','#e3cdae'],['Natural oak','#cb955d'],['Smoked oak','#89634a'],['Walnut','#694333'],['Light ash','#eee0c9']]]
function floorSample(s){
  return s.floorCat?[s.floorCat+3,finishesByFloor[s.floorCat][s.plank][1]]:[s.type,s.carpet]
}
function fabric(type){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  const size=type>=4?512:256
  c.width=c.height=size
  let seed=4321
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const frame=g.createImageData(size,size),pixels=frame.data
  const sin=Math.sin,p=Math.PI*2/size,strip=type===4?32:64
  const boards=Array.from({length:size/strip},()=>[Math.floor(rand()*size),rand()*27,rand()*27])
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let tone=224+74*(rand()-.5)
    if(type===0)tone+=sin(x*p*40)*22+sin(y*p*40)*23
    if(type===1)tone+=10*sin(x*p*9+sin(y*p*14))+10*sin(y*p*11+sin(x*p*18))
    if(type===2)tone+=sin((y+(x%64<32?x:-x))*p*24)*25
    if(type>=3&&type<=5){
      const [offset,a,b]=boards[Math.floor(x/strip)],v=(y+offset)%size,u=x%strip
      const bend=type===4?.45:1
      const grain=(type===3?x:u)+bend*(sin(v*p*2+a)*2+5*sin(v*p+a)+.46*sin(v*p*5))
      tone=203+(v<size/2?a:b)*1.3+sin(grain*.58)*10+sin(grain*2.5)*6+rand()*14
      if(type!==3&&(u===0||v%(size/2)===0))tone-=92
      if(type===4&&u%8===0)tone-=17
    }
    if(type===6){
      const vein=sin(p*(x*3+y*2)+sin(y*p*5)+.32*sin(p*13*x)+.16*rand())
      tone=95+rand()*38+105*Math.pow(Math.abs(vein),35)
    }
    const l=Math.min(255,tone),i=(y*size+x)*4
    pixels[i]=pixels[i+1]=pixels[i+2]=l;pixels[i+3]=255
  }
  g.putImageData(frame,0,0)
  return c
}
const samples=Array.from({length:7},(_,i)=>fabric(i))
