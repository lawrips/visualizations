'use strict';
const W=2160,H=960,M=W/2, PI=Math.PI, {sin,cos,floor,abs,min,max}=Math;
const $=q=>document.querySelector(q), screenCanvas=$('canvas'), screenCtx=screenCanvas.getContext('2d');
let c,seed,day=0,dusk=0,wet=false;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function pick(a){return a[floor(rand()*a.length)]}
function mix(a,b,t=day){
 const channel=i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t);
 return 'rgb('+[1,3,5].map(channel)+')';
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
function line(x,y,X,Y,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(color,...a){c.fillStyle=color;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function glow(x,y,r,color,alpha=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.32,color+'60');g.addColorStop(1,color+'00');
 rect(x-r,y-r,2*r,2*r,g);c.restore()
}
function text(str,x,y,size,color,font='sans-serif'){
 c.fillStyle=color;c.font='bold '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}
function at(x,y,slope=0){c.save();c.transform(1,slope,0,1,x,y)}
function end(){c.restore()}
function layer(canvas){
 if(!canvas){
  canvas=document.createElement('canvas');canvas.width=W*quality;canvas.height=H*quality;
 }
 c=canvas.getContext('2d');c.setTransform(quality,0,0,quality,0,0);c.clearRect(0,0,W,H);return canvas
}
const quality=innerWidth<700?1.25:1.5;
const rail=x=>402-(x-M)*.075,street=x=>629-(x-M)*.18;
const ink='#0c1026',gold='#ffd398',ice='#88f5ff',pink='#ff4d78',red='#ff503a';
function sky(){
 const skyColors=['#101336','#303379','#a76299','#ff9c87'].map((a,i)=>mix(a,['#4388cc','#75bdea','#bce3ee','#ffedde'][i]));
 rect(0,0,W,365,grad(0,365,...skyColors));
 rect(0,365,W,H,skyColors[3]);
 c.globalAlpha=dusk*.65;rect(0,0,W,370,grad(0,370,'#693184','#ff7164','#ffbf79'));c.globalAlpha=1;
 for(let i=0;i<620;i++)rect(rand()*W,rand()*260,rand()*1.7,1,'#ffffff55');
 for(let i=0;i<80;i++){
  let x=rand()*W,y=rand()*275;
  c.globalAlpha=rand()*.17;
  for(let k=0;k<12;k++)oval(x+rand()*195,y+rand()*12,rand()*138,rand()*7,mix('#19173f','#ffffff'));
 }
 c.globalAlpha=1;
 const x=1240,y=119;
 glow(x,y,100,'#ffbf84',.32);oval(x,y,29,29,day>.5?'#fffbd9':'#fff1cc');
 for(let i=0;i<14;i++)rect(x-150+rand()*180,y-35+rand()*73,95+rand()*130,rand()*4,'#bea7cc38');
}
function block(x,y,w,h,depth){
 const shade=mix(['#755687','#4a4074','#292956','#161a39'][depth],['#afc2d3','#819eb9','#5d7d99','#345270'][depth]);
 rect(x,y,w,h,shade);rect(x,y,w*.26,h,'#070e302f');
 rect(x+w*.32,y-6,w*.48,6,shade);
 if(rand()<.5){
  rect(x+w*.65,y-28,1,29,shade);rect(x+w*.65-1,y-28,3,2,'#ff574b')
 }
 const grid=pick([5,7,9])+depth*2;
 const hue=pick([gold,'#ff9990','#8edaff','#b3afff','#fff0c1']);
 for(let j=5;j<h;j+=grid*1.27){
  if(rand()<.2)rect(x,y+j-2,w,grid,'#0a113026');
  for(let i=3;i<w-grid*.6;i+=grid){
   const lit=rand()<.43;
   c.globalAlpha=lit?.22+rand()*.78:.25;
   rect(x+i,y+j,grid*.58,grid*.6,lit?mix(hue,'#d3f4fa'):ink)
  }
 }
 c.globalAlpha=1;
}
function tower(){
 at(1106,46);
 const orange=mix('#ff642b','#c54539'),white=mix('#fff0bd','#f5eeed');
 glow(0,163,123,'#ff4620',.29*(1-day));
 for(let i=0;i<16;i++){
  const y=i*5;rect(-1-i*.19,y,2+i*.38,6,i%4<2?orange:white)
 }
 for(let j=0;j<26;j++){
  const y=76+j*11, radius=k=>5+k*.65+max(0,k-10)**2*.25;
  const a=radius(j),b=radius(j+1),color=j<8&&j%6<3?white:orange;
  for(const d of [-1,1]){
   line(a*d,y,b*d,y+11,color,3.6);
   line(a*d,y,b*d*.6,y+11,orange,1.4);
   line(a*d*.6,y,b*d,y+11,white,1);
   line(a*d*.6,y,b*d*.6,y+11,orange,1.4);
   if(j<20)line(a*d*.6,y,-b*d*.6,y+11,color,1.6)
  }
  if(j<20)line(-a,y,a,y,color,1.6);
  if(j>19)line(-a,y,-a*.6,y,color,1.5),line(a,y,a*.6,y,color,1.5)
 }
 for(const [y,w] of [[103,13],[201,28]]){
  poly(orange,-w,y,w,y,w*.75,y+18,-w*.75,y+18);
  rect(-w,y,w*2,10,ink);rect(-w,y,w*2,2,white);
  for(let i=-w+1;i<w;i+=4)rect(i,y+4,3,4,gold);
  rect(-w-2,y+10,w*2+4,2,white);glow(0,y,46,'#ff5a22',.55*(1-day))
 }
 glow(0,0,18,'#ff3027');oval(0,0,2,2,'#ffffee');end()
}
function skyline(){
 sky();
 for(let d=0;d<4;d++){
  for(let x=-20;x<W;){
   const w=28+rand()*(36+d*16),y=169+d*42+rand()*84-abs(x-1060)*.14;
   block(x,y,w,530-y,d);
   x+=w-3
  }
  if(d===1)tower();
  c.globalAlpha=.18;rect(0,110,W,425,grad(110,320,'#ffa48900',mix('#ed92da','#fffadc')));c.globalAlpha=1;
 }
}
function bridge(){
 at(0,rail(0),-.075);
 for(let x=-20;x<W;x+=181){
  rect(x,-88,5,88,ink);rect(x-8,-85,42,3,ink);
  line(x,-65,x+23,-85,ink,2);
  for(let y=-83;y<-61;y+=7)rect(x+24,y,3,4,ink);
  rect(x,-3,18,150,'#191933');rect(x+17,-3,8,150,'#40355a');
  poly('#201f3c',x-25,14,x+48,14,x+22,52,x,52)
 }
 for(const y of [-84,-73,-60])rect(0,y,W,1,ink);
 rect(0,-3,W,27,'#11142d');rect(0,0,W,10,mix('#403b59','#717a8b'));
 for(let x=0;x<W;x+=18)rect(x,1,2,13,ink);
 rect(0,14,W,2,'#71647c');
 for(let x=0;x<W;x+=90){
  rect(x,18,21,3,gold);glow(x+9,21,34,'#ff7646',.48)
 }
 end()
}
function train(t){
 const x=(t*115)%(W+1450)-1150;
 at(x,rail(x)-5,-.075);
 for(let i=0;i<7;i++){
  const a=i*154;
  rect(a,-41,150,39,grad(-41,39,'#9796af','#e5dbcd','#8b8b9a'));
  rect(a+5,-45,125,4,'#626079');rect(a,-11,150,5,'#90ca45');rect(a,-35,150,21,'#393949');
  for(let j=0;j<10;j++){
   let X=a+j*15+3;
   if(j%4===0){rect(X-2,-37,15,34,'#9a9baa');rect(X+4,-36,1,31,ink)}
   rect(X,-33,11,16,'#ffebb4');rect(X,-20,11,3,'#faab78');
   const y=-24+sin(j*i+5*j)*3;oval(X+5,y,2.8,3,'#43384c');rect(X+1,y+3,8,-17-y-3,'#43384c')
  }
  if(i===6){rect(a+132,-38,18,33,ink);rect(a+134,-33,13,15,'#8e8299');rect(a+140,-13,9,5,'#fffbd4');glow(a+150,-10,63,'#ffd895',.8)}
 }
 end()
}
