'use strict';
const locals=[
 {name:'Nao',job:'Photographer',x:1080,color:'#ff6755',path:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'},
 {name:'Haru',job:'Baker',x:545,color:'#ffb952',path:'M4 19v-7C-3 1 27 1 20 12v7ZM9 6l1 4M14 6l1 4'},
 {name:'Ren',job:'Jazz pianist',x:1595,color:'#ad9bff',path:'M8 17V6l12-3v12M8 10l12-3M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
];
let elapsed=0,storyPaused=false,streetView,departure,photo,lastBeat,returnView;
function ease(a,b,v){
 const u=clamp((v-a)/(b-a),0,1);
 return u*u*(3-2*u)
}
function setupStories(){
 for(const [i,local] of locals.entries()){
  const button=document.createElement('button');
  button.innerHTML='<span class="badge" style="color:'+local.color+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+local.path+'"/></svg></span><span>'+local.name+'<em>'+local.job+'</em></span>';
  button.dataset.pcAnchor='local-'+i;button.onclick=()=>follow(i);
  $('#cast').append(button)
 }
 $('#locals').onclick=()=>story.hidden=!story.hidden;
 $('#close').onclick=()=>story.hidden=true;
 $('#back').onclick=()=>follow(null);
 $('#next').onclick=()=>{
  const next=(following+1)%locals.length;
  if(next!==streetView.first)return follow(next);
  const start={focusX,focusY,zoom,time:performance.now()};
  follow(null);
  returnView=start
 };
 $('#replay').onclick=()=>follow(following);
 $('#pauseStory').onclick=pauseTour;
 icon('replay')
}
function pauseTour(){
 storyPaused=!storyPaused;
 if(storyPaused)stopKeys();
 $('#pauseStory').ariaLabel=storyPaused?'Resume story':'Pause story';
 icon('pauseStory',storyPaused?'play':'pause')
}
function follow(id){
 returnView=null;
 if(following===2)stopKeys();
 if(id===2)loadPiano();
 story.hidden=true;
 $('#details').hidden=$('#back').hidden=id===null;
 document.body.classList.toggle('tour',id!==null);
 document.body.classList.toggle('club',id===2);
 if(following===null)streetView={focusX,focusY,zoom,first:id};
 else ({focusX,focusY,zoom}=streetView);
 following=id;elapsed=0;photo=null;lastBeat=-1;
 if(id===null)return;
 departure=offset(id,t);
 $('#details h2').textContent=locals[id].name;
 $('#details small').textContent=locals[id].job;
 storyPaused=true;pauseTour()
}
function zoomHome(now){
 const a=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1-ease(0,900,now-returnView.time);
 focusX=M+(returnView.focusX-M)*a;
 focusY=H/2+(returnView.focusY-H/2)*a;
 zoom=1+(returnView.zoom-1)*a;
 if(!a)returnView=null
}
function offset(id,now){
 return (id===1?1:-1)*(104+39*sin(now*.48+id))
}
function walker(local,id){
 const active=id===following,progress=active?min(1,elapsed/2.55):0;
 const x=local.x+(active?departure*(1-progress):offset(id,t));
 const y=street(x)-20-(id&&active?44*ease(2.4,3.2,elapsed):0);
 const dir=active?Math.sign(-departure):Math.sign(offset(id,t+.05)-offset(id,t));
 return {x,y,id,dir,still:progress===1}
}
function trackActor(p){
 const approach=ease(0,1.2,elapsed),enter=ease(2.55,3.95,elapsed);
 const target=following===0?3.4:2.5+enter*4;
 zoom=streetView.zoom+(target-streetView.zoom)*approach;
 focusX=streetView.focusX+(p.x-streetView.focusX)*approach;
 focusY=streetView.focusY+(p.y-30-streetView.focusY)*approach
}
function pinHeight(p){return (wet?54:43)+(22+sin(t*2+p.id)*3)/scale}
function pin(p){
 at(p.x,p.y-pinHeight(p));c.scale(1/scale,1/scale);
 const {color,path}=locals[p.id];
 oval(0,0,17,17,ink);oval(0,0,15,15,color);
 poly(color,-5,13,5,13,0,21);
 c.translate(-10,-10);c.scale(.83,.83);c.strokeStyle=ink;c.lineWidth=2;
 c.stroke(new Path2D(path));end()
}
function door(id){
 const x=locals[id].x;
 const open=following===id?ease(2.1,2.9,elapsed):0;
 at(x,street(x)-65,-.18);
 rect(-19,-66,38,66,ink);
 rect(-16,-63,32,61,grad(-63,61,id===1?'#fff6c4':'#b8afff','#ff9557'));
 rect(-16-29*open,-63,32,61,'#412033');
 rect(-13-29*open,-59,26,44,id===1?'#df9362':'#493767');
 text(id===1?'麦':'♫',-29*open,-39,16,gold);
 rect(9-29*open,-32,2,14,gold);end()
}
function cameraProp(p){
 const a=p.still?ease(2.55,3.25,elapsed):0;
 at(7,-19-a*13);c.rotate(-.32*a);
 line(-6,-5+a*12,0,3,'#ff6755',4);
 rect(-3,-4,10,8,ink);rect(-3,-4,10,2,'#efe3c9');rect(7,-3,4,6,ink);
 rect(10,-3,1,6,ice);oval(-1,2,2,2,'#ffc091');end()
}
function storyScene(actor){
 if(elapsed<3.45){
  if(elapsed<2.4)pin(actor);
  return
 }
 const reveal=ease(3.45,4.15,elapsed);
 c.save();c.setTransform(dpr,0,0,dpr,0,0);
 c.globalAlpha=reveal;
 if(following===0){
  if(elapsed<5.65)closeUp(elapsed-3.45);
  else photograph(elapsed-5.65)
 }
 else{
  rect(0,0,vw,vh,following===1?'#401827':'#100d2c');
  const size=min(vw/377,vh/485)*(1.08-.08*ease(3.45,5.1,elapsed));
  c.translate(vw/2,vh*.48);c.scale(size,size);
  if(following===1)bakery(elapsed-3.45);
  else jazz(elapsed-3.45)
 }
 end()
}
function photograph(u){
 const w=min(vw*.88,vh*.75),h=w*.95;
 const snap=2.35;
 if(!photo){
  // Compose the negative from the same lit buildings and weather as the street.
  const size=min(vw,vh*.92);
  const view=size/495;
  rect(0,0,vw,vh,'#0e0b1b');
  c.save();c.beginPath();c.rect((vw-size)/2,vh*.48-size/2,size,size);c.clip();
  at(vw/2,vh*.48);c.scale(view,view);c.translate(-1106, -280+ease(0,1.7,u)*24);
  c.drawImage(backdrop,0,0,W,H);
  train(10.9+min(snap,u));c.drawImage(front,0,0,W,H);drizzle();end();end();
  if(u>=snap){
   photo=document.createElement('canvas');photo.width=photo.height=Math.round(size*dpr);
   photo.getContext('2d').drawImage(screenCanvas,(vw-size)*.5*dpr,(vh*.48-size/2)*dpr,size*dpr,size*dpr,0,0,photo.width,photo.height);
   shutter()
  }
 }
 if(!photo){
  at(vw/2,vh*.48);
  const a=w*.22-ease(.7,1.7,u)*w*.12;
  for(const i of [-1,1])for(const j of [-1,1]){
   const color=u>1.6?'#78ff9a':'#fff9ea';
   line(i*a,j*a,i*(a-17),j*a,color,2);line(i*a,j*a,i*a,j*(a-17),color,2)
  }
  text('1/125     F 2.8     ISO 800',0,h*.38,13,'#ffffff','monospace');end();return
 }
 rect(0,0,vw,vh,'#0e0b1b');
 c.globalAlpha=.27;
 const side=max(vw,vh);
 c.drawImage(photo,(vw-side)/2,(vh-side)/2,side,side);c.globalAlpha=1;
 const slide=ease(snap,snap+1.2,u),s=min(vw*.79,(vh-164)*.8,520);
 at(vw/2,vh*.47+(1-slide)*vh);c.rotate(.15-.21*slide);
 c.shadowColor='#080318b0';c.shadowBlur=40;rect(-s*.54,-s*.57,s*1.08,s*1.17,'#fff6e6');c.shadowBlur=0;
 rect(-s*.5,-s*.53,s,s,'#392636');
 c.globalAlpha=ease(snap+.35,snap+2.3,u);c.drawImage(photo,-s*.5,-s*.53,s,s);
 text('東京   /   '+$('time').textContent+'     —   Nao',0,s*.532,s*.048,'#41283c','serif');end();
 c.globalAlpha=1-ease(snap,snap+.42,u);rect(0,0,vw,vh,'#fffbed')
}
