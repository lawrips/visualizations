const modal=$('dialog'),body=$('#body'),key='basement-v1'
let saved=[],revision=null,storage='Loading scenarios…',timer,pending=false
function notify(text){
  clearTimeout(timer);$('#toast').textContent=text;$('#toast').hidden=false
  timer=setTimeout(()=>$('#toast').hidden=true,5500)
}
function show(title){
  body.replaceChildren()
  const h=document.createElement('h2');h.textContent=title;body.append(h)
  if(!modal.open)modal.showModal()
}
function note(message){
  const el=document.createElement('p');el.textContent=message;body.append(el)
}
function action(parent,title,fn,cls=''){
  const b=document.createElement('button')
  b.textContent=title;b.className=cls;b.onclick=fn
  b.setAttribute('aria-label',title);b.dataset.pcAnchor=(parent.dataset.pcAnchor||'dialog')+'-action-'+parent.childElementCount
  parent.append(b);return b
}
$('#close').onclick=()=>modal.close()
$('#issues').onclick=()=>{
  show('Clearance alerts')
  checks(current()).forEach(note)
  note('Estimated from footprints, door swings, an 8″ Peloton buffer and the east circulation path. Verify on site.')
  action(body,'Show floor plan',()=>{modal.close();view(true)},'wide active')
}
function valid(s){
  return s&&typeof s.name==='string'&&s.name.length<=60&&['carpet','cloth',...finishes].every(k=>/^#[a-f0-9]{6}$/i.test(s[k]))&&
  Object.keys(starters[0]).filter(k=>typeof starters[0][k]==='number').every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<=100)&&
  Object.entries({seat:7,type:2,rug:3,mood:3,extra:2,stairs:2,temp:2,fixtureStyle:3,mount:1,palette:4,
    bedOpen:1,floorCat:2,plank:[0,2,4][s.floorCat]}).every(([k,n])=>s[k]<=n)&&
  [0,4,6].includes(s.cans)&&Array.isArray(s.dims)&&s.dims.length===3&&s.dims.every((v,i)=>Number.isFinite(v)&&v>=[24,22,0][i]&&v<=180)&&
  Object.keys(R.furniture).every(k=>Array.isArray(s.pos?.[k])&&s.pos[k].length===3&&s.pos[k].every(Number.isFinite)&&[0,1,2,3].includes(s.pos[k][2]))
}
function decode(doc){
  if(![1,2,3].includes(doc?.version)||!Array.isArray(doc.items))throw Error('Unknown scenario format')
  return doc.items.map(item=>{
    const s={floorCat:0,plank:0,bedOpen:0,fixtureStyle:item?.modern??0,...item,
      pos:{bag2:[...starters[0].pos.bag2],...item?.pos}}
    delete s.modern
    if(!valid(s))throw Error('Unknown scenario format')
    return s
  })
}
async function read(){
  const res=await fetch('/_state',{cache:'no-store',signal:AbortSignal.timeout(5000)})
  if(!res.ok)throw Error()
  const data=await res.json()
  if(typeof data.exists!=='boolean'||!Number.isInteger(data.revision))throw Error()
  saved=data.exists?decode(data.document):[]
  revision=data.revision;storage='Shared scenarios · Revision '+revision
}
function load(s){
  preview=null;design=copy(s);dirty=false;modal.close();refresh(false)
}
const ready=read().catch(e=>{
  storage='Saved on this device'
  if(e.message==='Unknown scenario format')notify('Shared data is incompatible. Using local scenarios.')
  try{const data=localStorage.getItem(key);if(data)saved=decode(JSON.parse(data))}
  catch{storage='Session only'}
}).then(()=>{if(saved.length&&!dirty&&!preview&&!modal.open)load(saved.at(-1))})
async function write(items){
  if(pending)return false
  pending=true
  const doc={version:3,items}
  try{
    if(revision===null){
      saved=items
      try{localStorage.setItem(key,JSON.stringify(doc));storage='Saved on this device'}
      catch{storage='Session only'}
    }else{
      let res,rev
      try{
        res=await fetch('/_state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({expected_revision:revision,document:doc}),signal:AbortSignal.timeout(7000)})
        if(res.ok)rev=(await res.json()).revision
      }catch{}
      if(!Number.isInteger(rev)||rev<=revision){
        await read()
        if(res?.status===409||JSON.stringify(saved)!==JSON.stringify(items)){
          notify('Shared scenarios changed or save unconfirmed. Draft kept. Review and save again.')
          return false
        }
      }else{revision=rev;saved=items}
      storage='Shared scenarios · Revision '+revision
    }
    notify(storage);return true
  }catch{notify('Could not verify save. Draft kept. Try again.');return false}
  finally{pending=false}
}
function editName(index){
  const rename=index!==undefined, value=copy(rename?saved[index]:design)
  show(rename?'Rename scenario':'Save as new scenario')
  const input=document.createElement('input')
  input.value=value.name;input.maxLength=60;input.setAttribute('aria-label','Scenario name');input.dataset.pcAnchor='scenario-name'
  body.append(input);note(storage)
  const button=action(body,rename?'Rename':'Save scenario',async()=>{
    if(!input.value.trim())return
    button.disabled=true;value.name=input.value.trim()
    const next=saved.slice();next[rename?index:next.length]=value
    const ok=await write(next)
    if(ok&&!rename)load(value)
    else list()
  },'active wide')
  input.onkeydown=e=>{if(e.key==='Enter')button.click()};input.select()
}
function list(){
  show('Scenarios')
  note('Compare temporarily previews a design. Return with “Back to design”.')
  function row(s,i){
    const r=document.createElement('div');r.className='row';r.dataset.pcAnchor=i===undefined?'starter-'+starters.indexOf(s):'saved-'+i
    body.append(r)
    action(r,s.name,()=>load(s),'load')
    action(r,'Compare',()=>{preview=s;modal.close();refresh(false)})
    if(i!==undefined){
      action(r,'Rename',()=>editName(i))
      action(r,'Delete',()=>{
        show('Delete scenario?');note(s.name)
        action(body,'Delete',async()=>{await write(saved.filter((_,j)=>j!==i));list()},'wide active')
      })
    }
  }
  starters.forEach(s=>row(s));note(storage)
  saved.forEach(row)
}
$('#scenarios').onclick=async()=>{await ready;list()}
$('#save').onclick=async()=>{await ready;editName()}
import('/_basato/comments/v1.js').then(({comments})=>comments.setHost({
  getContext:()=>({phase,isPlan,preset}),
  applyContext:c=>{if(!c)return;tab(c.phase===2?2:1);view(!!c.isPlan);if(!isPlan&&views[c.preset])go(c.preset,false)},
  describeContext:c=>c?(c.isPlan?'Floor plan':views[c.preset])+' · Phase '+c.phase:'Basement',
  matchesContext:c=>c?.phase===phase&&c.isPlan===isPlan&&(isPlan||c.preset===preset),
  reveal:el=>{if(el.closest('aside'))$('main').classList.remove('full');el.scrollIntoView({block:'nearest'})}
})).catch(()=>{})
