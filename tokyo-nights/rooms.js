'use strict';
const cream='#fff2ce',wood='#502032',crust='#a14429';
function box(x,y,w,h,r,color){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function lampShade(x,y,r){
 rect(x-2,-850,4,850+y,ink);
 rect(x-7,y-r*.76,14,16,'#bb7042');
 oval(x,y,r,r*.62,ink);
 rect(x-r,y,r*2,r*.3,ink);oval(x,y+r*.3,r,r*.23,'#ffb555');
 oval(x,y+r*.3,r*.72,r*.18,cream);glow(x,y+r*.3,r*3.3,'#ff882c',.72)
}
function face(x,y,baker,u){
 at(x,y);c.rotate(.08*sin(u*3)+.12);
 rect(-15,18,28,32,'#cf6242');
 oval(0,0,41,45,'#211429');
 box(-27,-32,66,71,27,'#ffad74');
 oval(37,10,7,6,'#ffad74');oval(19,16,8,4,'#ee7a58');
 if(u%3.5>.15)oval(28,4,3,5,ink);else line(23,4,31,4,ink,2);
 wire(23,-5,32,-6,-4,2,ink);wire(23,25,33,23,4,2,wood);
 for(let i=0;i<7;i++)oval(-30+i*10,-25+sin(i)*5,12,14,'#241329');
 oval(-20,-9,15,29,'#241329');oval(-13,6,9,10,'#ffac70');
 if(baker){
  for(let i=-1;i<2;i++)oval(i*26,-46+abs(i)*8,23,21,cream);
  box(-39,-43,79,18,6,'#ffe2b0');rect(-39,-32,78,3,'#de8552')
 }else{
  for(let i=0;i<2;i++){
   const X=24+i*20;
   oval(X,4,10,11,ink);oval(X,4,8,9,'#312640');line(X-6,5,X+1,-2,'#ffdfaa',2)
  }
  line(-12,1,18,3,ink,3);
  oval(-22,-1,17,22,'#ca7840');oval(-22,-1,14,19,ink);
  oval(-22,-1,9,14,'#4d4771');line(-21,-21,-13,-45,ink,7)
 }
 end()
}
function loaf(x,y,k){
 at(x,y);c.scale(k,k);
 oval(0,0,32,6,'#511b25aa');
 box(-28,-27,56,27,6,grad(-27,27,'#b64822','#ffb343','#c25e27'));
 for(let i=-1;i<2;i++){
  const a=i*17;
  oval(a,-23,11,13,grad(-36,26,'#ffce58','#de6525','#ffae39'));
  wire(a-7,-27,a+6,-31,-5,2,'#ffe294')
 }
 end()
}
function baguette(x,y,angle){
 at(x,y);c.rotate(angle);
 box(-11,-100,22,102,11,grad(-100,100,'#ffbd54','#de6525','#ab3f28'));
 for(let i=0;i<5;i++)line(-6,-83+i*15,6,-90+i*15,'#ffdb89',4);
 end()
}
function bakery(u){
 rect(-1300,-900,2600,1800,grad(-380,600,'#321426','#ad4c30','#37152a'));
 for(let row=-10;row<6;row++)for(let i=-13;i<13;i++)
  box(i*91+row%2*45,row*35,89,33,3,row%3?'#f3915133':'#69233235');
 for(const side of [-1,1]){
  at(side*402,0);
  rect(-165,-251,330,451,wood);rect(-152,-239,304,425,'#281126');
  for(let j=0;j<5;j++){
   const y=j*83-163;
   rect(-154,y,308,13,'#a84525');rect(-154,y,308,4,'#f79c4d');
   for(let i=-2;i<3;i++){
    if((j+side)%2===0){
     at(i*60,y-1);c.scale(.68,.63);baguette(-4,0,-.18);baguette(9,0,.14);end()
    }else loaf(i*60,y-2,.95+sin(i+j)*.2)
   }
  }
  end()
 }
 box(-167,-186,215,67,8,wood);box(-163,-182,207,59,6,'#f6b55f');
 text('星 の パ ン 屋',-59,-160,21,wood,'serif');text('H O S H I    B A K E R Y',-59,-138,10,wood);
 lampShade(-212,-132,32);lampShade(175,-173,38);
 // Tiled oven, glowing coals and brass thermometer.
 box(49,-105,181,226,15,'#471b26');
 box(54,-101,170,209,13,'#894125');
 box(60,-94,158,194,10,'#34202b');
 oval(139,-64,21,21,'#db9448');oval(139,-64,17,17,cream);
 line(139,-64,149,-74,wood,3);
 box(69,-33,142,117,17,'#ee9b44');box(74,-28,132,107,12,grad(-28,100,'#4b1421','#e34719','#ffb927'));
 for(let i=0;i<15;i++){
  const x=81+i*8;
  oval(x,57,6,14+sin(i*52+u*8)*10,'#ffb02b');oval(x,62,4,9,'#fff288')
 }
 const open=ease(.65,1.65,u),pull=ease(1.75,4.15,u);
 glow(139,47,156,'#ff6622',.41*open);
 const doorY=-32+open*103;
 box(69,doorY,142,115-open*98,6,ink);
 rect(75,doorY+6,130,7,'#e69143');
 // Haru leans toward the oven, then sets the tin on the bench.
 const x=-49+ease(.4,1.8,u)*41-pull*86;
 const y=19+sin(u*2)*2+9*sin(pull*PI);
 box(x-58,y-7,105,126,35,'#461e33');
 box(x-22,y+8,70,99,12,'#f3bb78');
 rect(x-19,y,10,65,cream);text('麦',x+15,y+43,25,crust);
 face(x,y-47,true,u);
 rect(-1300,103,2600,810,grad(103,300,'#fea951','#b35130','#45192a'));
 for(let i=0;i<28;i++){
  const y=104+i*32;rect(-1300,y,2600,2,'#66212499');
  for(let j=-10;j<11;j++)oval(j*80+sin(i+j)*39,y+15,36,1,'#952d2147')
 }
 rect(-1300,184,2600,8,'#581d28');rect(-1300,192,2600,8,'#d37c43');
 for(let i=-7;i<8;i++){
  const xx=i*176;
  box(xx-84,215,168,208,6,'#501d26');box(xx-77,222,154,194,4,'#863228');
  box(xx-21,236,42,9,4,'#eda15a')
 }
 const trayX=140-131*pull,trayY=46+88*pull-24*sin(pull*PI);
 const handX=x+52+(trayX-60-x-52)*ease(.4,1.75,u);
 const handY=doorY+10+(trayY-doorY-10)*ease(1.45,1.77,u);
 line(x-28,y+28,x-7,handY+9,'#f6c88d',32);line(x-7,handY+9,handX,handY,'#ffdba4',29);
 if(open>.65){
  box(trayX-65,trayY,130,11,5,ink);rect(trayX-62,trayY,124,4,'#ffd079');
  for(const d of [-1,1])loaf(trayX+31*d,trayY,1.1);
  for(let i=0;i<8;i++){
   const a=(u*.56+i/8)%1,xx=trayX+sin(i*17)*42+sin(a*7)*8;
   c.save();c.globalAlpha*=.32*sin(a*PI);
   oval(xx,trayY-43-a*60,4+a*9,9+a*11,cream);end()
  }
 }
 box(handX-17,handY-13,38,30,12,'#b63929');oval(handX+7,handY-11,8,9,'#d84c2a');
 for(let i=0;i<4;i++)line(handX-11+i*7,handY-8,handX-15+i*7,handY+9,'#ff9759',1);
 for(let i=-3;i<=3;i++)baguette(-218+i*7,134,i*.12);
 box(-270,96,101,73,12,'#a64c2d');
 for(let i=0;i<6;i++)rect(-270,104+i*10,101,4,'#f19c50');
 for(let i=0;i<15;i++){
  const a=sin(i*31),xx=202+a*34;
  line(202,146,xx,15+26*sin(i*11),'#d99331',2);
  for(let j=0;j<4;j++)oval(xx+(202-xx)*j*.066,15+26*sin(i*11)+j*7,4,6,'#ffca62')
 }
 box(162,69,83,96,18,'#f6cc97');rect(158,67,91,15,'#fff0c7');text('小麦',202,119,17,wood,'serif');
 glow(-116,14,283,'#ff6733',.13)
}
const melody=[63,67,70,74,72,70,67,65,62,65,69,72,74,77,74,70,60,63,67,70,74,72,70,67,58,62,65,69,72,70,67,65];
function jazz(u){
 const beat=floor(u*3.65),note=melody[beat%melody.length];
 if(beat!==lastBeat&&!storyPaused){
  lastBeat=beat;
  const play=(key,gain,duration)=>tone(440*2**((key-69)/12),gain,duration);
  play(note,.047,.82);
  if(beat%4===0){
   const root=[48,48,46,46,44,44,43,43][floor(beat/4)%8];
   play(root-12,.085,1.05);play(root+7,.028,1.4);play(root+15,.023,1.4)
  }
 }
 rect(-1400,-950,2800,1900,grad(-300,700,'#170d29','#4c235a','#18132f'));
 // Picture window above the piano.
 at(-48,-227);c.scale(.54,.54);c.translate(-1106,0);
 c.drawImage(backdrop,0,0,W,H);if(!late())train(t);drizzle();end();
 for(let x=-630;x<=630;x+=126)rect(x,-230,9,280,ink);
 rect(-1200,10,2400,720,'#24122d');rect(-1200,11,2400,5,'#905252');
 for(let i=0;i<60;i++)rect(-900+i*30,20,4,620,'#6e3043');
 for(const d of [-1,1]){
  for(let i=0;i<16;i++){
   const x=d*(225+i*35);
   rect(x,-245,40,420,'#4d173d');rect(x,-245,8,420,'#7e254c');
   rect(x+22,-245,10,420,'#2e1434')
  }
  lampShade(d*205,-135,29)
 }
 rect(-1200,-420,2400,205,'#140e27');
 c.save();c.shadowColor='#ff277c';c.shadowBlur=15;
 text('Jazz  灯',104,-140,42,'#ffb8c2','Georgia');end();
 glow(95,-140,116,'#ff2755',.31);
 const bounce=sin(u*PI*3.65);
 box(-181,121,118,23,9,'#120e21');rect(-155,139,12,176,ink);
 line(-109,120,-54,143,ink,36);line(-54,143,-31,248,ink,26);
 box(-47,235,61,22,9,ink);
 at(-98,29+bounce*3);
 box(-57,-23,99,154,28,ink);poly(cream,-20,-18,26,-15,38,70);
 poly('#3e365d',-40,-14,-10,-10,34,102,-38,52);
 poly('#c04453',-4,1,20,4,15,15,-4,14);face(0,-57+bounce*2,false,u);
 end();
 // Polished grand piano and keys.
 poly('#0f1023',46,19,48,-3,303,-89,356,-48,345,28);
 line(45,-4,303,-90,'#ffae79',4);line(99,-20,106,42,gold,4);
 box(38,12,325,120,22,ink);rect(41,20,306,4,'#b17c69');
 text('MINATO',156,51,13,gold,'serif');
 box(-86,85,401,69,8,'#111529');rect(-86,126,395,4,'#815169');
 rect(-8,151,19,250,ink);rect(199,151,27,280,ink);
 for(let i=0;i<19;i++){
  const pressed=i===(note-58)%6+5||i===beat%4;
  rect(-75+i*10,79+(pressed?4:0),9,17,pressed?'#eca471':cream)
 }
 for(let i=0;i<18;i++)if(![2,6].includes(i%7))rect(-69+i*10,79,5,11,ink);
 for(let j=1;j>=0;j--){
  const x=-70+(j?(note-58)%6+5:beat%4)*10,y=80-abs(bounce)*4;
  line(-119+j*39,37,-101+j*48,85,'#282348',23);
  line(-101+j*48,85,x-10,y-4,'#39345d',20);
  oval(x,y-3,15,7,'#ffac77');
  for(let i=0;i<3;i++)line(x+i*5,y-4,x+i*5+2,y+4,'#ffcd91',3)
 }
 for(let i=0;i<6;i++){
  const a=(i/6+u*.21)%1;
  c.save();c.globalAlpha*=sin(a*PI)*.9;
  text(i%2?'♪':'♫',15+22*sin(a*7+i)+a*103,49-a*146,17+i*2,gold);end()
 }
 for(let j=0;j<2;j++){
  const x=j?187:-186;
  oval(x,185,130,26,'#120e21');rect(x-7,186,14,350,ink);
  rect(x-15,147,30,34,'#ffd57e');oval(x,146,15,5,cream);glow(x,152,65,'#ff671a',.8)
 }
}
