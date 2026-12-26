const svg=$('#plan')
let selected='seat',tape=false,points=[],drag=null
function plan(s){
  const pad=30
  svg.setAttribute('viewBox',[-pad,-pad,R.edge+2*pad,D+2*pad].join(' '))
  let out='<defs><pattern id="footGrid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" stroke="#544532" stroke-opacity=".24" fill="none" stroke-width=".7"/></pattern></defs>'
  function rect([x,z,w,d],fill,stroke='none',attributes=''){
    out+='<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+d+'" fill="'+fill+'" stroke="'+stroke+'" '+attributes+'/>'
  }
  function line(x,z,a,b,color='#534e47',width=1,dash=''){
    out+='<path d="M'+x+' '+z+'L'+a+' '+b+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
  }
  function label(x,z,t,c='#332f29',size=6){
    out+='<text x="'+x+'" y="'+z+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle" dominant-baseline="middle">'+t+'</text>'
  }
  for(const r of R.carpet){rect(r,floorSample(s)[1]);rect(r,'#ffffff72');rect(r,'url(#footGrid)')}
  for(const r of R.tile)rect(r,'#bfbfbc')
  rect(st.rect,'#d5cbbb')
  for(let i=0;i<st.steps;i++){
    const [x,z,w,d]=st.rect,b=z+d*i/st.steps
    line(x,b,x+w,b)
  }
  if(s.rug){
    const [x,z]=R.rugCenter,[w,d]=R.rugs[s.rug]
    rect([x-w/2,z-d/2,w,d],'#f7f0e496','#916844')
  }
  for(const r of R.paths)rect(r,'#42796129','#487963','stroke-dasharray="3 3"')
  for(const r of [R.chase,R.chimney,R.weights,R.lamp])rect(r,'#aaa59e')
  rect(R.hearth,'#755645');rect(R.tv,'#413f3e');rect(R.cabinet,s.wood)
  label(...center(R.tv),'TV','#fff');label(...center(R.cabinet),'Built-ins','#fff')
  label(...center(R.tile[1]),'Bath');label(...center(R.tile[2]),'Laundry')
  label(...center(st.rect),'↓ Up');label(...center(R.tile[0]),'Entry')
  label(R.chimney[2]+R.hearth[2]/2,R.fireplace.mantel,'Fire','#fff',5)
  for(const id in R.walls){
    const a=segment(id),b=segment(id,a.length)
    line(a.x,a.z,b.x,b.z,'#413f3b',R.wall)
  }
  for(const [id,o,w] of [...R.windows,...R.doors]){
    const a=segment(id,o),b=segment(id,o+w)
    line(a.x,a.z,b.x,b.z,'#fff',R.wall+.5)
    if(R.windows.some(t=>t[0]===id))line(a.x,a.z,b.x,b.z,'#518eae',2)
  }
  for(const [x,z,u,v,m,n,r] of swings()){
    out+='<path d="M'+(x+r*u)+' '+(z+r*v)+'A'+r+' '+r+' 0 0 '+(u*n-v*m>0?1:0)+' '+(x+m*r)+' '+(z+n*r)+'L'+x+' '+z+'Z" stroke="#ae7031" stroke-width=".8" fill="#e9ab4635"/>'
  }
  const [x,z]=s.pos.seat,tx=center(R.tv)[0],tz=s.mount?2:center(R.tv)[1]
  line(tx,tz,x,z,'#315947',1,'3 2')
  label((x+tx)/2+14,(z+tz)/2,feet(viewing(s)),'#244838')
  line(0,-9,R.tvW,-9);line(-10,0,-10,D);line(0,D+9,W,D+9)
  label(R.tvW/2,-17,feet(R.tvW)+'   ·   N ↑')
  label(W/2,D+17,feet(W)+' credenza wall')
  out+='<text x="-19" y="'+(D/2)+'" font-size="6" fill="#333" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 -19 '+(D/2)+')">'+feet(D)+'</text>'
  out+='<text x="'+(R.edge+14)+'" y="'+((R.landing+R.stairStart)/2)+'" font-size="6" fill="#333" text-anchor="middle" dominant-baseline="middle" transform="rotate(90 '+(R.edge+14)+' '+((R.landing+R.stairStart)/2)+')">'+feet(R.stairStart-R.landing)+'</text>'
  for(const {k,x,z,w,d,r,chaise,extension,bounds} of pieces(s)){
    const b=R.bikeBuffer
    if(k==='bike')for(const [a,h,u,v] of bounds)rect([a-b,h-b,u+2*b,v+2*b],'#cf834b27','#b46631','stroke-dasharray="2 2"')
    out+='<g data-id="'+k+'" data-pc-anchor="plan-'+k+'" aria-label="'+pieceName(k,s)+'" transform="translate('+x+' '+z+') rotate('+r*90+')">'
    const c=k==='bike'?'#4b4a49':k==='bed'?'#bc9f8e':k==='table'?'#885b3f':s.cloth
    const border=k===selected&&!tape?'#146c4b':'#60594f'
    const bag=s.seat===6&&(k==='seat'||k==='bag2')
    rect([-w/2,-d/2,w,d],c,border,'rx="'+(bag?15:3)+'" stroke-width="2"')
    if(bag)rect([-w*.36,-d*.38,w*.72,d*.6],'#ffffff25',border,'rx="11"')
    if(extension){
      rect([6-w/2,-d/2-extension,w-12,extension],'#ede5d7',border,'rx="2" stroke-width="2"')
      rect([6-w/2,-d/2-extension,w-12,28],'#889a86',border)
      label(0,-d/2-extension/2,'+48″')
    }
    if(chaise>d)rect([s.seat===3?w/6:-w/2,d/2-chaise,w/3,chaise-d+1],c,border,'rx="2" stroke-width="2"')
    if(k==='seat'||k==='accent'||bag)line(-w/2+4,d/2-8,w/2-4,d/2-8,border)
    rect([-15,-5,30,10],'#fffcf4e8','none','rx="2"')
    label(0,0,pieceName(k,s),'#292e26',5)
    out+='</g>'
  }
  if(points.length){
    for(const [a,b] of points)rect([a-2,b-2,4,4],'#b53621')
    if(points.length===2)line(...points[0],...points[1],'#b53621',1.4)
  }
  svg.innerHTML=out
  $('#distance').textContent=tape?(points.length===2?feet(Math.hypot(...points[0].map((n,i)=>n-points[1][i]))):'Tap '+(points.length?'end':'start')):'TV  '+feet(viewing(s))
  $('#rotate').textContent='↻ '+pieceName(selected,s)
  $('#rotate').setAttribute('aria-label','Rotate '+pieceName(selected,s));$('#rotate').disabled=tape||!!preview
  $('#measure').classList.toggle('active',tape)
}
function point(e){
  const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
  return [Math.round(x),Math.round(y)]
}
svg.onpointerdown=e=>{
  const [x,z]=point(e)
  if(tape){
    if(points.length===2)points=[]
    points.push([x,z]);plan(current());return
  }
  const k=e.target.closest('[data-id]')?.dataset.id
  if(!k||preview)return
  selected=k
  const [a,b]=design.pos[k]
  drag=[a-x,b-z];svg.setPointerCapture(e.pointerId);plan(design)
}
svg.onpointermove=e=>{
  if(!drag)return
  const [x,z]=point(e),p=design.pos[selected]
  p[0]=Math.max(0,Math.min(R.bathX,x+drag[0]));p[1]=Math.max(0,Math.min(D,z+drag[1]))
  plan(design);report()
}
svg.onlostpointercapture=()=>{if(drag){drag=null;refresh()}}
$('#measure').onclick=()=>{tape=!tape;points=[];plan(current())}
$('#rotate').onclick=()=>{const p=design.pos[selected];p[2]=(p[2]+1)%4;refresh()}
