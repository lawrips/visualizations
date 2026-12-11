'use strict';
function road(){
 at(0,street(0),-.18);
 const asphalt=mix('#232341','#606781'),walk=mix('#474363','#9798a0');
 rect(-30,-99,W+60,510,asphalt);
 rect(-30,-99,W+60,99,walk);rect(-30,-7,W+60,7,ink);
 rect(-30,175,W+60,190,walk);
 for(let x=0;x<W;x+=28){
  line(x,-6,x-60,-86,ink+'55');line(x,175,x+60,255,ink+'55');
  rect(x,0,27,2,'#faeaff77');rect(x,174,27,3,'#faeaff77')
 }
 for(const y of [-53,-31,-8,196,217])rect(0,y,W,1,ink+'55');
 for(const y of [12,162])rect(0,y,W,2,'#c3bad5');
 for(let x=-10;x<W;x+=80)if(abs(x-M)>100)rect(x,86,41,3,'#ffa754');
 for(const x of [165,982,1800]){
  for(let j=0;j<10;j++){
   const y=15+j*15,a=x+y*.7;
   poly('#e3dbedb0',a,y,a+100,y,a+106,y+9,a+6,y+9)
  }
  for(const offset of [-21,120])line(x+offset+10,15,x+offset+114,162,'#e3dbedb0',4)
 }
 for(let i=0;i<5300;i++){
  let x=rand()*W,y=rand()*300-80;
  rect(x,y,rand()*25,rand()*2,rand()<.55?'#14153735':'#c2c6ff28')
 }
 end()
}
function lantern(x,y,r){
 rect(x-1,y-22,2,19,ink);rect(x-r*.55,y-r*1.6,r*1.1,3.2*r,ink);
 oval(x,y,r,r*1.4,'#fd4222');oval(x-1,y,r*.73,r*1.23,'#ff9b45');
 for(let i=-r;i<=r;i+=3)line(x-r*.85,y+i,x+r*.85,y+i,'#b31e1eaa');
 glow(x,y,r*4,'#ff5115',.66);text('酒',x,y,r*1.25,'#461124','serif')
}
function sign(x,y,str,size,col,bg=ink){
 const w=size*1.46,h=(str.length+.5)*size*1.19;
 at(x,y,.14);rect(-w/2-4,-3,w+9,h+9,ink);
 c.shadowBlur=16;c.shadowColor=col;
 rect(-w/2,0,w,h,col);rect(-w/2+2,2,w-4,h-4,bg);c.shadowBlur=0;
 [...str].forEach((ch,i)=>{
  const Y=(i+.77)*size*1.19;
  glow(0,Y,w*1.8,col,.32*(1-day));text(ch,0,Y,size,col)
 });end()
}
function ac(x,y){
 rect(x,y,40,25,'#15162d');rect(x+2,y,38,22,'#766781');oval(x+27,y+11,9,9,'#2b233c');
 for(let i=0;i<8;i++)rect(x+4,y+3+i*2,32,1,'#b0aac468')
}
function tree(x,y,r){
 rect(x-4,y-r*1.7,8,r*1.7,'#151626');
 for(let i=0;i<10;i++)line(x,y-20,x+(rand()-.5)*r*1.7,y-r*(1+rand()),ink,4);
 for(let i=0;i<90;i++){
  const a=rand()*PI*2,d=rand()*r,X=x+cos(a)*d,Y=y-1.65*r+sin(a)*d*.8;
  oval(X,Y,r*.29,r*.2,mix(pick(['#10142c','#14253a','#122132','#183139']),pick(['#355b4c','#4a7952','#659461'])));
  for(let j=0;j<12;j++)rect(X+(rand()-.5)*r*.46,Y-r*rand()*.23,rand()*5,2,'#91f9ab27')
 }
}
function shop(x,w,h,title,vertical,hue,style){
 const y=street(x)-65;
 at(x,y,-.18);
 const wall=mix(pick(['#39334f','#332a47','#3f3858','#302644']),pick(['#a69892','#c1bdb1','#808794']));
 // Receding wall and roof
 poly(mix('#191932','#53596a'),w-1,0,w+54,-51,w+54,-h-51,w-1,-h);
 poly(mix('#5b516d','#aaa6a7'),0,-h,54,-h-51,w+54,-h-51,w,-h);
 rect(0,-h,w,h,wall);rect(0,-h,w,6,'#766482');rect(0,-h+6,w,6,ink+'88');
 for(let j=-h+18;j<-110;j+=11)rect(0,j,w,1,'#15152744');
 for(let j=-h+20;j<-144;j+=55){
  for(let a=9;a<w-30;a+=43){
   const light=rand()<.53;
   rect(a-3,j-3,39,34,ink);
   rect(a,j,33,27,light?grad(j,27,'#ffe1a5','#e78b62'):mix('#393764','#8bb3c7'));
   if(light){
    glow(a+13,j,39,'#ff9966',.22);
    rect(a,j,rand()*14,27,'#871c2180');
    if(rand()<.7)apartments.push([x+a,y+j-.18*a]);
    for(let k=0;k<7;k++)rect(a+rand()*31,j+23,2,4,ink)
   }
   rect(a+15,j,2,27,ink);rect(a,j+7,33,2,ink)
  }
  rect(0,j+31,w,5,ink);rect(-4,j+30,w+8,2,'#776684');
  for(let k=0;k<w;k+=9)rect(k,j+18,2,14,ink);
  rect(-2,j+17,w+4,2,ink);
  for(let k=0;k<2;k++)rect(w+7+k*21,j-11-k*20,13,24,ink)
 }
 rect(6,-h,4,h,'#161933');rect(11,-h,1,h,'#877284');
 for(let a=18;a<w-20;a+=48)if(rand()<.7)ac(a,-h-23);
 if(h>180){
  rect(28,-h-70,2,60,ink);
  for(let j=0;j<4;j++)rect(17,-h-69+j*5,28-j*3,1,ink);
  ac(w-45,-135)
 }
 // Shop interior
 rect(0,-103,w,103,ink);
 const convenience=style===1;
 const light=convenience?'#bbffff':'#ffcc86';
 rect(5,-66,w-10,63,grad(-68,68,light,convenience?'#8fcedb':'#ff9848','#843b3a'));
 for(let a=10;a<w-10;a+=5){
  const k=rand()*9;
  rect(a,-33-k,4,k,pick(['#9c3936','#57343a','#e17437','#ffd690']));
  rect(a,-23-rand()*7,4,8,'#713331');
  if(rand()<.3)rect(a,-61,8,14,'#ffefd3')
 }
 rect(4,-34,w-8,3,'#612735');rect(4,-22,w-8,9,'#432032');
 for(let a=15;a<w-10;a+=30){
  oval(a,-58,5,4,'#fff9e0');glow(a,-58,24,light,.64);
  if(rand()<.72){
   oval(a,-31,5,6,'#2c1930');rect(a-6,-26,12,19,'#321e32');
   rect(a-8,-12,16,4,ink);rect(a-1,-8,3,8,ink)
  }
 }
 for(let a=4;a<w;a+=34)rect(a,-68,4,68,ink);
 rect(1,-8,w-2,9,ink);rect(-2,-4,w,2,'#a37a78');
 rect(-6,-104,w+12,34,style===2?'#b51c2d':light);
 rect(-8,-107,w+16,4,ink);
 if(convenience){
  rect(-6,-104,w+12,5,'#0cac88');rect(-6,-78,w+12,6,'#156ac2')
 }else{
  for(let a=8;a<w-13;a+=23){
   rect(a,-66,21,19,style===2?'#93232d':'#26233d');text('◉',a+11,-56,9,light)
  }
 }
 text(title,w/2,-87,min(22,(w-20)/title.length),style===2?'#fff0ca':convenience?'#174ea5':'#63212b',convenience?'sans-serif':'serif');
 rect(-10,-71,w+20,5,ink);
 glow(w/2,-85,w*.9,light,.2*(1-day));
 if(!convenience)for(let i=12;i<w-5;i+=w-31)lantern(i,-41,10);
 if(vertical)sign(style===2?12:w-4,-h+6,vertical,min(26,(h-80)/(vertical.length*1.24)),hue);
 glow(w/2,-39,w*.8,convenience?'#2ecfea':'#ff5422',.29*(1-day));
 if(style===1||style===2){
  rect(w-37,-50,32,52,'#a81936');rect(w-35,-48,28,26,'#ffecbf');
  for(let a=w-33;a<w-8;a+=5)for(let j=-46;j<-25;j+=8)rect(a,j,4,6,pick([pink,'#347acc','#ed8c2c']));
  rect(w-30,-8,19,4,ink);rect(w-17,-18,7,3,ice)
 }
 end()
}
function pole(x,y,h){
 rect(x-5,y-h,10,h,ink);rect(x+3,y-h,2,h,'#70607b');
 for(let j=0;j<3;j++){
  rect(x-29,y-h+j*28+5,58,4,ink);
  for(let k=-25;k<29;k+=12)rect(x+k,y-h+j*28,4,11,ink)
 }
 rect(x-19,y-h+71,16,32,ink);rect(x+8,y-h+71,14,32,ink);
 for(let j=0;j<4;j++)rect(x-5,y-34+j*7,10,3,gold)
}
function wire(x,y,X,Y,sag,w=1,color=ink){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,(y+Y)/2+sag,X,Y);c.stroke()
}
function lamp(x,y,d){
 rect(x-3,y-123,6,123,ink);rect(x-6,y-21,12,21,ink);
 line(x,y-120,x+d*20,y-133,ink,4);rect(x+d*25-14,y-136,28,6,ink);
 rect(x+d*25-12,y-131,24,4,'#ffefc8');
 glow(x+d*25,y-128,74,'#ffae6b',.66*(1-day))
}
function shops(){
 road();
 for(let x=850;x<1265;x+=51){
  at(x,street(x)-98,-.18);
  rect(0,-40,52,42,'#23203e');rect(3,-36,46,26,pick(['#ae6368','#c5a7a2','#e6a778']));
  for(let i=0;i<51;i+=8)rect(i,-37,3,31,ink);
  rect(0,-40,51,5,ink);end()
 }
 for(let x=900;x<1210;x+=16){
  const y=street(x)-65;
  rect(x,y-38,2,38,ink);line(x,y-37,x+16,y-40,ink,3)
 }
 tree(1130,street(1130)-67,42);
 const row=[
 [-70,172,292,'天 ぷ ら','ホテル',pink,2],[104,156,198,'すし処','寿司',ice,0],
 [266,209,267,'カラオケ','カラオケ',pink,2],[485,122,210,'星のパン屋','パン屋',gold,0],
 [615,160,328,'大 衆 酒 場','居酒屋',ice,2],[782,145,208,'ら ー め ん','ラーメン','#ff6954',0],
 [1190,162,205,'や き と り','酒場','#ff426b',2],[1357,175,278,'あおいマート','コンビニ',ice,1],
 [1536,123,165,'JAZZ 灯','ジャズ',gold,0],[1670,173,348,'歌 広 場','カラオケ',pink,2],
 [1850,152,189,'横 丁','焼肉',red,0],[2008,168,266,'しお寿司','すし',ice,2]
 ];
 row.forEach(args=>shop(...args));
 sign(1341,street(1341)-255,'ビール',22,ice);
 sign(641,street(641)-262,'焼鳥',24,gold);
 for(const x of [106,506,800,1212,1595,1933])lamp(x,street(x)-9,x<1000?1:-1);
 for(const x of [235,582,760,1230,1560,1750,2060])tree(x,street(x)-48,19+rand()*10);
 const poles=[[-35,370],[460,452],[783,324],[1361,364],[1770,350],[2200,307]];
 poles.forEach(([x,h],i)=>{
  const y=street(x)-50;pole(x,y,h);
  if(i){
   const [X,A]=poles[i-1];
   for(let j=0;j<8;j++){
    let z=j*10+rand()*10;
    wire(X,street(X)-50-A+z,x,y-h+z,35+rand()*98,j%3===0?2:1,'#11112ad9')
   }
  }
 });
 // Lantern string above the crossing
 wire(923,501,1190,453,60,2);
 for(let i=0;i<11;i++){
  const u=(i+.5)/11;lantern(923+267*u,501-48*u+120*u*(1-u)+13,6.3)
 }
 for(const x of [981,1144]){
  const y=street(x)-6;
  rect(x-2,y-94,5,94,ink);rect(x-13,y-96,28,14,ink);
 }
}
function reflections(stores){
 if(!wet)return;
 c.save();c.globalCompositeOperation='lighter';
 for(let y=0;y<219;y+=2){
  const d=y*.62;
  c.globalAlpha=(1-y/222)*.28*(1-day*.7);
  for(let x=0;x<W;x+=12){
   const Y=street(x),off=(rand()-.5)*(3+y*.06);
   c.drawImage(stores,x*quality,(Y-64-d)*quality,12*quality,4*quality,x+off,Y-45+y,13,3.5)
  }
 }
 c.restore();
 for(let i=0;i<1300;i++){
  const x=rand()*W,y=street(x)+rand()*214-45;
  rect(x,y,rand()*18,1,pick(['#f4baba40','#b9f3ff33','#ff896b55']))
 }
}
function foreground(){
 at(0,street(0),-.18);
 for(let x=0;x<W;x+=110){
  rect(x,168,5,35,ink);rect(x,169,5,4,'#dac4a8');
  rect(x,172,110,3,ink);rect(x,187,110,2,ink)
 }
 end()
 for(const x of [168,609,1378,1890])tree(x,street(x)+240,67);
 for(let x=-120;x<W;x+=264){
  const y=street(x)+316+rand()*74;
  at(x,y,-.18);
  poly('#232139',-10,0,58,-87,301,-87,255,0);
  for(let j=0;j<245;j+=9)line(j,0,j+60,-87,'#10152f',4);
  rect(-12,0,273,250,ink);rect(-12,-4,273,5,'#403859');
  rect(46,-90,255,7,ink);end()
 }
 for(let k=0;k<4;k++)wire(0,922+8*k,W,592+k*13,320+k*15,k%2+1)
}
