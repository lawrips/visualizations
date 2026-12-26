const icons={
 cube:'M3 7 12 2 21 7V17L12 22 3 17ZM3 7 12 12 21 7M12 12V22',
 stack:'M2 7 12 2 22 7 12 12ZM2 12 12 17 22 12M2 17 12 22 22 17',
 save:'M5 3H17L21 7V21H3V3ZM8 3V9H16V3M8 21V14H16V21',
 plan:'M3 3H21V21H3ZM3 13H9M14 13H21M14 3V8M14 13V21',
 compare:'M12 2V22M8 5H3V19H8M16 5H21V19H16',
 camera:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 ruler:'M2 16 16 2 22 8 8 22ZM7 11 10 14M11 7 14 10M15 3 18 6',
 reset:'M3 10A9 9 0 1 1 5 18M3 4V10H9'
}
document.querySelectorAll('i').forEach(i=>i.innerHTML='<svg viewBox="0 0 24 24"><path d="'+icons[i.dataset.icon]+'"/></svg>')
const floors=['#bcad96','#ddcdb4','#aea89e','#777d81','#50504e','#9ca68f','#475969'],
fabrics=['#ede1cb','#c6b496','#71755a','#595859','#34455a','#a75930'],
floorNames=['Current beige','Warm oatmeal','Greige','Slate','Charcoal','Soft sage','Muted navy'],
clothNames=['Bouclé','Oatmeal weave','Olive','Charcoal','Navy','Cognac leather'],
seatNames=['Current chair-and-a-half','3-seat sofa · 82″','L-sectional · Left chaise','L-sectional · Right chaise','Sofa + accent chair','Deep modular lounger','2× Muji beanbags','Fold-out sofa bed'],
palettes=[['#bda98e','#fffdf6','#f9f6ec','#783e2a'],['#e0d5c2','#fffcf0','#fffaf0','#783e2a'],['#4b554e','#c9c7bc','#3e4943','#38443f'],['#afbaad','#fffdf5','#f6f3e8','#718073']],
moods=[[40,50,35,30],[90,70,80,95],[20,15,0,15],[90,100,95,95]],lamps=['fire','hall','pendant','lamps'],finishes=['wall','ceiling','trim','wood']
const options=(keys,values)=>Object.fromEntries(keys.map((k,i)=>[k,values[i]]))
function starter(name,seat,type,cloth,mood,palette){
  return {name,seat,type,cloth,carpet:floors[palette],mood,palette,dims:R.seats[seat],stairs:seat?0:1,rug:0,extra:0,mount:0,cans:0,fixtureStyle:0,temp:0,
    floorCat:0,plank:0,bedOpen:0,
    ...options(finishes,palettes[palette]),...options(lamps,moods[mood]),
    pos:Object.fromEntries(Object.entries(R.furniture).map(([k,[x,z]])=>[k,[x,z,0]]))}
}
const starters=[starter('Current baseline',0,0,fabrics[3],1,0),starter('Warm oatmeal + L-sectional',2,1,fabrics[1],0,1),starter('Moody den + cognac',1,2,fabrics[5],1,2)]
starters[1].pos.seat=[80,126,0]
starters[2].carpet=floors[3]
starters[2].pos.seat=[78,130,0]
const copy=v=>structuredClone(v), current=()=>preview||design
const oak=starter('White oak + olive sleeper',7,0,fabrics[2],0,1)
Object.assign(oak,{floorCat:2,fixtureStyle:2,dims:[68,38,0]})
oak.pos.seat=[74,129,0]
starters.push(oak)
let design=copy(oak),preview=null,phase=1,isPlan=!gl,dirty=false
const images=samples.map(c=>'url('+c.toDataURL('image/jpeg',.91)+')')
function panel(){
  const s=current()
  let html=''
  function block(k,title){
    html+=(html?'</section>':'')+'<section class="block" aria-label="'+title+'" data-pc-anchor="'+k+'"><h2>'+title+'</h2>'
  }
  function row(title,control){html+='<div class="row"><h3>'+title+'</h3>'+control+'</div>'}
  function menu(key,title,items,wide=false){
    const tag='<select id="'+key+'" aria-label="'+title+'" class="'+(wide?'wide':'')+'">'+items.map((item,i)=>'<option '+(s[key]===i?'selected':'')+' value="'+i+'">'+item+'</option>').join('')+'</select>'
    if(wide)html+=tag
    else row(title,tag)
  }
  function colors(key,title,set,labels){
    const idx=set.indexOf(s[key])
    row(title,'<span>'+(labels[idx]||'Custom')+' <input class="hex" aria-label="Hex '+key+'" maxlength="7" size="7" id="'+key+'Hex" value="'+s[key]+'"></span>')
    html+='<div class="swatches">'+set.map((color,i)=>'<button aria-label="'+labels[i]+'" title="'+labels[i]+'" class="'+(i===idx?'chosen':'')+'" data-key="'+key+'" data-value="'+color+'" style="background-color:'+color+';background-image:'+images[key==='cloth'?1:s.type]+'"></button>').join('')+'<label title="Custom hex color">+<input type="color" id="'+key+'" aria-label="Custom '+title+'" value="'+s[key]+'"></label></div>'
  }
  if(phase===1){
    block('floor','Flooring')
    menu('floorCat','Material',['Carpet','Bamboo','Vinyl plank (LVP) & wood'])
    const hard=!!s.floorCat,key=hard?'plank':'type'
    if(!hard)colors('carpet','Colour',floors,floorNames)
    const choices=hard?finishesByFloor[s.floorCat]:['Berber loop','Plush pile','Herringbone'].map(v=>[v,s.carpet])
    html+='<div class="cards">'+choices.map(([v,color],i)=>'<button class="'+(i===s[key]?'chosen':'')+'" data-key="'+key+'" data-value="'+i+'"><b style="background-color:'+color+';background-image:'+images[hard?s.floorCat+3:i]+'"></b>'+v+'</button>').join('')+'</div>'
    menu('stairs','Stair treatment',['Match flooring','Keep current carpet','Carpet runner'])
    menu('rug','Area rug',['None','5 × 7 ft','6 × 8 ft','7 × 9 ft'])
    const areas=estimate(s),units=n=>n.toFixed(1)+' ft² · '+(n/9).toFixed(1)+' yd²'
    const total=hard?areas[4].toFixed(1)+' ft² · '+Math.ceil(areas[4]/20)+' boxes':units(areas[4])
    html+='<details '+($('#panel details')?.open?'open':'')+'><summary>Est. flooring <strong>'+total+'</strong></summary>'
    areas.forEach((n,i)=>row(['Main room','Hallway','New stair finish','10% waste','Total'][i],hard?n.toFixed(1)+' ft²':units(n)))
    if(hard)html+='<p>Assumes 20 ft² per box.'+(s.stairs===2?' Add a 24″ carpet runner over matching treads.':'')+'</p>'
    html+='</details>'
    block('seating','Seating & layout')
    menu('seat','Seating layout',seatNames,true)
    if(s.seat===7){
      menu('bedOpen','Mode',['Sofa (folded)','Bed (unfolded)'])
      html+='<p>Open depth '+(s.dims[1]+R.pullout)+'″ including a '+R.pullout+'″ extension.</p>'
    }
    if(s.seat===6)html+='<p>Size per bag. Drag and rotate each on the floor plan.</p>'
    html+='<div class="fields">'+['Width','Depth','Chaise'].slice(0,s.seat>=6?2:3).map((l,i)=>'<label>'+l+' (in)<input type="number" min="'+[24,22,0][i]+'" max="180" id="dim'+i+'" value="'+s.dims[i]+'"></label>').join('')+'</div>'
    colors('cloth','Upholstery',fabrics,clothNames)
    menu('extra','In front',['None','Coffee table','Ottoman'])
    menu('mount','Television',['On console','Wall-mounted'])
    row('Viewing distance',feet(viewing(s)))
    html+='<button id="layout" class="wide">Edit on floor plan ↗</button><p>Drag a piece, then use ↻ to rotate. Grid squares are 1 ft. Keep the east path 30–36″ clear.</p>'
  }else{
    block('paint','Paint & finishes')
    menu('palette','Palette',['Original khaki','Warm linen','Forest den','Soft sage','Custom'])
    finishes.forEach((k,i)=>row(['Walls','Ceiling','Trim, doors & mantel','Built-in finish'][i],'<input aria-label="'+k+' colour" id="'+k+'" type="color" value="'+s[k]+'">'))
    html+='<button class="wide" data-key="wood" data-value="#783e2a">Restore cherry wood</button>'
    block('lighting','Lighting & mood')
    menu('mood','Mood',['Daytime','Evening cozy','Movie night','Workout'])
    lamps.forEach((k,i)=>row(['Fireplace','Hallway','Pendant','Lamps'][i],'<input aria-label="Toggle '+k+'" id="'+k+'On" type="checkbox" '+(s[k]?'checked':'')+'><input aria-label="Dim '+k+'" type="range" id="'+k+'" value="'+s[k]+'">'))
    menu('fixtureStyle','Fixture style',['Original','Modern','deVOL Porcelain','deVOL Industrial'])
    menu('temp','Temperature',['2700 K','3000 K','3500 K'])
    menu('grid','Ceiling lights',['None','4 recessed','6 recessed'])
  }
  $('#panel').innerHTML=html+'</section>'
  if($('#grid'))$('#grid').value=[0,4,6].indexOf(s.cans)
  $('#panel').inert=!!preview
  $('#phase1').classList.toggle('on',phase===1);$('#phase2').classList.toggle('on',phase===2)
  anchor()
}
function anchor(){
  document.querySelectorAll('button,select,input,summary').forEach(el=>{
    if(el.closest('dialog')&&el.dataset.pcAnchor)return
    const name=el.getAttribute('aria-label')||el.textContent.trim()||el.id
    if(!el.hasAttribute('aria-label')&&el.tagName!=='SUMMARY'&&el.tagName!=='SELECT')el.setAttribute('aria-label',name)
    el.dataset.pcAnchor=el.id||(el.dataset.key?el.dataset.key+'-'+el.dataset.value:name)
  })
}
function report(){
  const issues=checks(current())
  $('#issues').hidden=!issues.length
  $('#issues').textContent='⚠  '+issues.length+' clearance '+(issues.length===1?'alert':'alerts')
  $('#issues').setAttribute('aria-label',$('#issues').textContent)
  $('#issues').title=issues.join('\n')
}
function refresh(edit=true){
  if(edit)dirty=true
  const s=current()
  if(!pieces(s).some(p=>p.k===selected))selected='seat'
  $('#scenarios b').textContent=s.name+(dirty&&!preview?' •':'')
  $('#scenarios').setAttribute('aria-label','Scenarios · '+s.name)
  $('#before').classList.toggle('active',!!preview)
  $('#before').innerHTML='<i><svg viewBox="0 0 24 24"><path d="'+icons.compare+'"/></svg></i>'+(preview?'Back to design':'Before')
  $('#before').setAttribute('aria-label',preview?'Back to design':'Before')
  $('#save').disabled=!!preview
  report();panel()
  if(isPlan)plan(s)
  else {build(s);if(preset===2)go(2,false)}
}
function change(k,v){
  if(k==='grid'){k='cans';v=[0,4,6][v]}
  if(k.startsWith('dim'))design.dims[+k[3]]=v
  else if(k.endsWith('On'))design[k.slice(0,-2)]=v?80:0
  else if(k.endsWith('Hex')){
    if(/^#[a-f0-9]{6}$/i.test(v))design[k.slice(0,-3)]=v
  }else design[k]=v
  if(k==='seat')design.dims=copy(R.seats[v])
  if(k==='floorCat')design.plank=0
  if(k==='palette'&&palettes[v])Object.assign(design,options(finishes,palettes[v]))
  if(finishes.includes(k))design.palette=4
  if(k==='mood')Object.assign(design,options(lamps,moods[v]))
  refresh()
}
$('#panel').onchange=e=>{
  const t=e.target
  change(t.id,t.type==='checkbox'?t.checked:['color','text'].includes(t.type)?t.value:t.type==='number'?Math.min(+t.max,Math.max(+t.min,+t.value)):+t.value)
}
$('#panel').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='layout')view(true)
  else change(b.dataset.key,['type','plank'].includes(b.dataset.key)?+b.dataset.value:b.dataset.value)
}
function tab(i){phase=i;panel();$('#panel').scrollTop=0;$('main').classList.remove('full')}
function view(planMode){
  isPlan=planMode||!gl
  $('#room').hidden=$('#cameras').hidden=$('#zoom').hidden=isPlan
  $('#plan').toggleAttribute('hidden',!isPlan);$('#tools').hidden=!isPlan
  $('#two').classList.toggle('active',isPlan);$('#three').classList.toggle('active',!isPlan)
  $('#hint').textContent=isPlan?'1 ft grid · Drag to move':'Drag to orbit · Scroll to zoom'
  refresh(false)
  if(!isPlan)resize3()
}
$('#phase1').onclick=()=>tab(1);$('#phase2').onclick=()=>tab(2)
$('#drawer').onclick=()=>$('main').classList.toggle('full')
$('#two').onclick=()=>view(true);$('#three').onclick=()=>gl?view(false):notify('3D needs WebGL 2. Floor plan is available.')
$('#before').onclick=()=>{preview=preview?null:starters[0];refresh(false)}
$('#camera').innerHTML=views.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')
function angle(i){go(i)}
$('#camera').onchange=e=>angle(+e.target.value)
$('#next').onclick=()=>angle((preset+1)%views.length)
$('#prev').onclick=()=>angle((preset+views.length-1)%views.length)
$('#reset').onclick=()=>go(preset)
function zoom(f){camera.position.sub(orbit.target).multiplyScalar(f).add(orbit.target);orbit.update()}
$('#plus').onclick=()=>zoom(.85);$('#minus').onclick=()=>zoom(1/.85)
new ResizeObserver(resize3).observe($('#studio'))
view(isPlan)
