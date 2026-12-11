'use strict';
const cream='#fff2ce',wood='#502032',crust='#a14429';
function box(x,y,w,h,r,color){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function lampShade(x,y,r){
 rect(x-2,-850,4,850+y,ink);
 at(x,y);c.scale(r/30,r/30);
 box(-8,-27,16,17,4,'#84352c');
 for(let i=0;i<4;i++)rect(-8,-25+i*3,16,1,gold);
 shape('M-31 6 Q-29 -9 -9 -20 H9 Q29 -9 31 6Z',across(-30,60,'#481a2b','#ed9656','#99452e','#3d172e'),ink,1.5);
 oval(0,6,31,7,gold);oval(0,6,28,5,cream);glow(0,9,98,'#ff882c',.69);
 poly(grad(9,200,'#ffb76726','#ffbf6400'),-27,9,27,9,116,209,-116,209);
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
function steam(x,y,u){
 for(let j=0;j<3;j++){
  const a=(u*.37+j/3)%1;
  const X=x+sin(5*a+u)*6,Y=y-54*a;
  c.save();c.globalAlpha*=.45*sin(PI*a);c.lineCap='round';
  wire(X,Y,X+sin(j+u)*10,Y-10,4,1+a*2,cream);
  oval(X,Y,2+a*6,7+a*7,'#fff4d53b');end()
 }
}
function garland(x,y,X,Y,sag){
 wire(x,y,X,Y,sag,2);
 for(let i=0;i<20;i++){
  const a=(i+.5)/20,xx=x+(X-x)*a,yy=y+(Y-y)*a+2*a*(1-a)*sag;
  rect(xx-2,yy,4,7,ink);oval(xx,yy+9,4,5,cream);
  glow(xx,yy+9,29,'#ff8726',.67)
 }
}
function cat(u){
 oval(0,3,62,7,'#4d1021aa');
 oval(-7,-15,45,23+sin(u*3),cream);oval(-25,-20,25,17,'#ce6b37');
 shape('M4 -16 L7 -51 22 -40 35 -40 49 -51 51 -22 Q55 0 27 0 Q6 0 4 -16',cream,wood,1.5);
 poly('#e98c68',11,-34,10,-45,19,-39);poly('#e98c68',37,-39,46,-45,46,-32);
 for(let i=0;i<3;i++)poly(crust,19+6*i,-40,24+6*i,-40,23+5*i,-29);
 for(const d of [-1,1]){
  const X=28+11*d;
  wire(X-5,-23,X+5,-23,u%6<5?5:-5,2,wood);
  oval(X,-3,9,5,cream);
  for(let i=0;i<3;i++)line(X+5*d,-14+i*2,X+22*d,-16+i*5,wood,.7)
 }
 poly(wood,25,-18,31,-18,28,-15);
 wire(-43,-21,-6,0,21,12,crust);oval(-6,0,6,6,crust)
}
function bakery(u){
 kitchenSound(u);
 rect(-1300,-900,2600,1800,grad(-380,600,'#321426','#ad4c30','#37152a'));
 for(let row=-10;row<6;row++)for(let i=-13;i<13;i++)
  box(i*91+row%2*45,row*35,89,33,3,row%3?'#f3915133':'#69233235');
 for(const side of [-1,1]){
  at(side*402,0);
  rect(-165,-251,330,451,wood);rect(-152,-239,304,425,'#281126');
  for(let j=0;j<5;j++){
   const y=j*83-163;
   rect(-152,y-70,304,68,grad(y-70,68,'#fb893547','#52143300'));
   rect(-145,y-70,290,2,gold);
   rect(-154,y,308,13,'#a84525');rect(-154,y,308,4,'#f79c4d');
   for(let i=-2;i<3;i++){
    if((j+side)%2===0){
     at(i*60,y-1);c.scale(.68,.63);baguette(-4,0,-.18);baguette(9,0,.14);end()
    }else loaf(i*60,y-2,.95+sin(i+j)*.2);
    if(i%2===0){
     rect(i*60-15,y+1,30,12,cream);text('¥'+(150+20*j),i*60,y+7,7,wood)
    }
   }
  }
  end()
 }
 garland(-325,-278,325,-315,124);
 for(const x of [-147,27])rect(x,-350,3,170,wood);
 box(-167,-186,215,67,8,wood);box(-163,-182,207,59,6,'#f6b55f');
 text('星 の パ ン 屋',-59,-160,21,wood,'serif');text('H O S H I    B A K E R Y',-59,-138,10,wood);
 lampShade(-160,-81,27);lampShade(141,-172,32);
 // Kitchen rail, copper pans and a chalkboard.
 rect(-232,-63,134,4,wood);
 for(let j=0;j<3;j++){
  const xx=-208+39*j;
  box(xx-3,-64,6,46+j*9,2,ink);oval(xx,-16+j*9,18,20,crust);
  oval(xx,-16+j*9,16,18,across(xx-16,32,'#7a2831','#ffc377','#973832'));
  oval(xx,-16+j*9,13,15,'#551c2b99')
 }
 box(-216,24,92,85,4,wood);rect(-211,29,82,74,'#143636');
 text('本日のパン',-170,44,12,cream);
 text('あんパン',-171,64,10,gold);text('メロンパン',-171,83,10,cream);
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
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<5;j++)rect(134+50*i,-82+j*8,11,4,ink);
  for(let j=0;j<3;j++)oval(139+79*i,-87+j*73,2,2,gold)
 }
 for(let i=0;i<13;i++){
  const a=PI*.8+i*.116*PI;
  line(139+12*cos(a),-64+12*sin(a),139+15*cos(a),-64+15*sin(a),wood)
 }
 oval(139,-64,3,3,wood);
 const open=ease(.65,1.65,u),pull=ease(1.75,4.15,u);
 glow(139,47,156,'#ff6622',.41*open);
 const doorY=-32+open*103;
 box(69,doorY,142,115-open*98,6,ink);
 rect(75,doorY+6,130,7,'#e69143');
 // Haru leans toward the oven, then sets the tin on the bench.
 const x=-49+ease(.4,1.8,u)*41-pull*86;
 const y=19+sin(u*2)*2+9*sin(pull*PI);
 at(x,y);
 shape('M-52 97 L-48 33 Q-49 11 -24 3 L1 2 Q37 10 41 45 L45 106Z',grad(0,99,cream,'#e39965'),wood,2);
 shape('M-40 12 L-27 7 -9 34 26 32 28 19 36 26 42 56 51 108 -34 108 -29 47Z',across(-35,80,'#612137','#ae4440','#7b2a34'),wood,1.4);
 for(const a of [-15,30])oval(a,38,2.3,2.3,gold);
 shape('M-9 57 H30 L29 83 12 88 -9 82Z','#77222c',gold,1);
 text('麦',11,72,19,cream,'serif');
 at(-4,-39);c.scale(.85,.85);portrait(1,u,.12+.04*sin(u*2)+.17*pull);end();
 shape('M-31 -5 L-16 2 10 5 9 15 -18 13 -32 7Z','#255050',ink,1);
 poly('#245255',-22,6,-46,7,-37,20,-28,10,-44,30,-28,24);
 end();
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
 const elbowX=x-28+max(0,handX-x-44)*.67;
 const elbowY=min(y+70,handY+20);
 sleeve(x-33,y+28,elbowX,elbowY,30,'#ecc093',cream);
 sleeve(elbowX,elbowY,handX-5,handY,24,'#dc9667','#fff5c8');
 if(open>.65){
  box(trayX-65,trayY,130,11,5,ink);rect(trayX-62,trayY,124,4,'#ffd079');
  for(const d of [-1,1])loaf(trayX+31*d,trayY,1.1);
  for(let i=0;i<5;i++)steam(trayX-43+i*21,trayY-37,u+i*.6);
 }
 box(handX-17,handY-13,38,30,12,'#b63929');oval(handX+7,handY-11,8,9,'#d84c2a');
 for(let i=0;i<4;i++)line(handX-11+i*7,handY-8,handX-15+i*7,handY+9,'#ff9759',1);
 for(let i=0;i<65;i++){
  const xx=sin(i*749)*150;oval(xx,159+sin(i*24)*12,1.4,.55,'#fff6ce99')
 }
 for(let i=-3;i<=3;i++)baguette(-218+i*7,134,i*.12);
 box(-270,96,101,73,12,'#a64c2d');
 for(let i=0;i<6;i++)rect(-270,104+i*10,101,4,'#f19c50');
 for(let i=0;i<15;i++){
  const a=sin(i*31),xx=202+a*34;
  line(202,146,xx,15+26*sin(i*11),'#d99331',2);
  for(let j=0;j<4;j++)oval(xx+(202-xx)*j*.066,15+26*sin(i*11)+j*7,4,6,'#ffca62')
 }
 box(162,69,83,96,18,'#f6cc97');rect(158,67,91,15,'#fff0c7');text('小麦',202,119,17,wood,'serif');
 at(-127,160);c.scale(.78,.78);cat(u);end();
 box(75,120,44,49,7,across(75,44,'#7b2631','#dc4733','#69162e'));
 box(73,115,48,10,3,cream);rect(75,132,44,25,'#ffd589');
 text('苺',97,145,16,crust);
 for(let i=0;i<5;i++)line(74+i*10,116,75+i*10,123,red,4);
 garland(-500,188,500,188,127);
 glow(-116,14,283,'#ff6733',.13)
}
function keysAndHands(u,sway){
 const time=u%period, keyX=k=>-68+(k-34)*2.85;
 const latest=[null,null],next=[null,null];
 for(const n of score){
  if(n.hand===0&&n.key>56)continue;
  if(n.time<=time)latest[n.hand]=n;
  else next[n.hand]??=n
 }
 const pressed=key=>score.some(n=>n.key===key&&time>=n.time&&time<n.time+min(n.length,.28));
 for(const black of [false,true])for(let k=34;k<94;k++){
  if([1,3,6,8,10].includes(k%12)!==black)continue;
  const x=keyX(k),down=pressed(k);
  rect(x-2,76+(down?3:0),black?2.7:4.6,black?12:21,down?'#ff9255':black?ink:cream);
  if(down)glow(x,87,13,'#ff8249',.57)
 }
 for(let j=1;j>=0;j--){
  const current=latest[j]||score.find(n=>n.hand===j),future=next[j]||current;
  const travel=ease(future.time-.16,future.time,time);
  const x=keyX(current.key)+(keyX(future.key)-keyX(current.key))*travel;
  const y=77-7*sin(travel*PI)+2*cos((time-current.time)*14);
  const ex=x*.43-65,ey=64+(j?0:12);
  sleeve(-122+j*40+sway,39,ex,ey,22,'#2d2146','#9e6181');
  sleeve(ex,ey,x-16,y-5,16,'#312747','#785178');
  rect(x-19,y-12,6,15,cream);
  shape('M'+(x-14)+' '+(y-12)+'q10 -6 18 1l6 9 -13 2 -12 -2Z','#f59a73',wood);
  for(let i=3;i>=0;i--){
   const X=x+3*i;
   wire(X-5,y-7,X,y+(i?2:6),-4,4,wood);
   wire(X-5,y-7,X,y+(i?2:6),-4,2.8,'#ffb581')
  }
 }
}
function jazz(u){
 perform(u);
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
  lampShade(d*168,-135,29)
 }
 rect(-1200,-420,2400,205,'#140e27');
 c.save();c.shadowColor='#ff277c';c.shadowBlur=15;
 text('Jazz  灯',104,-140,42,'#ffb8c2','Georgia');end();
 glow(95,-140,116,'#ff2755',.31);

 garland(-400,-294,400,-294,118);
 const bounce=sin(u*PI*2/beatLength);
 rect(-1100,176,2200,680,grad(176,246,'#682b4b','#251831','#0c0b20'));
 for(let i=0;i<50;i++){
  const xx=(i-25)*46;
  line(xx,176,xx*3,640,'#160c28',3);
  rect(270*sin(i*37),185+5*i,91,1,'#ff9c9344')
 }
 glow(0,228,220,'#ed475c',.15);oval(60,262,260,24,'#0c0b20a1');
 box(-181,121,118,23,9,'#120e21');rect(-155,139,12,115,ink);rect(-92,139,12,115,ink);
 line(-109,120,-54,143,ink,36);line(-54,143,-31,248,ink,26);
 box(-47,235,61,22,9,ink);
 const sway=sin(u*PI/beatLength)*3;
 at(-97+sway,29+bounce*2);
 shape('M-53 91 Q-49 56 -54 28 Q-57 5 -33 -14 L-10 -15 Q29 -11 37 47 L45 80 Q-4 73 -6 105 L-62 104Z',across(-48,86,'#654579','#282042','#120f2b'),ink,2);
 shape('M-21 -11 L4 -10 22 1 34 59Z',grad(-13,65,'#fff4d8','#bc9fbe'));
 shape('M-40 -1 L-21 -14 29 58 -19 26 -16 16Z','#5d4871','#af6880');
 at(0,-48);c.scale(.89,.89);portrait(2,u,.18+.055*sin(3*u)+bounce*.04);end();
 poly('#ba334d',-24,-9,11,-5,17,7,-12,2);
 poly('#ff6a58',-12,-9,-5,-2,1,28,9,8,2,-8);
 line(-55,64,-54,29,'#ff7c98',2);end();
 // Polished grand piano and keys.
 poly('#0f1023',46,19,48,-3,303,-89,356,-48,345,28);
 line(45,-4,303,-90,'#ffae79',4);line(99,-20,106,42,gold,4);
 for(let i=0;i<14;i++)line(117+i*11,-5-i*3.7,154+i*9,14,'#dab368',1.5);
 box(38,12,325,120,22,grad(12,80,'#4b3751','#201d36','#0b0f21'));rect(41,20,306,4,'#b17c69');
 text('MINATO',156,51,13,gold,'serif');
 box(-86,85,401,69,8,'#111529');rect(-86,126,395,4,'#815169');
 for(const xx of [5,198]){
  poly(ink,xx-12,147,xx+12,147,xx+5,255,xx-6,255);
  rect(xx-8,245,16,10,'#af714a');rect(xx-8,245,16,2,gold)
 }
 for(let i=0;i<16;i++)rect(92+i*13,104,8,2+15*abs(sin(i*4+u)),'#fcad9133');
 box(62,133,86,10,3,'#bd9060');rect(66,135,78,4,ink);
 // Score, folded open above the keys.
 at(44,69);c.rotate(-.09);
 for(const d of [-1,1]){
  poly(cream,0,0,35*d,-4,35*d,-48,0,-44);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)line(d*4,i*1.4-38+j*12,d*31,i*1.4-41+j*12,wood,.4);
  for(let j=0;j<24;j++)oval(d*(6+j%8*3),-36+sin(j*81)*3+floor(j/8)*12,1,.7,ink)
 }
 end();
 keysAndHands(u,sway);
 for(let i=0;i<6;i++){
  const a=(i/6+u*.21)%1;
  c.save();c.globalAlpha*=sin(a*PI)*.9;
  text(i%2?'♪':'♫',15+22*sin(a*7+i)+a*103,49-a*146,17+i*2,gold);end()
 }
 for(let j=0;j<2;j++){
  const x=j?180:-184;
  oval(x,195,99,22,'#0f081d');oval(x,189,99,20,grad(170,40,'#6a354c','#211528'));
  rect(x-6,211,12,140,ink);
  const X=x+(j?-44:44);
  box(X-11,161,22,29,3,across(X-11,22,'#c45836','#ffb948','#d54726'));
  oval(X,161,11,3,cream);oval(X,155,3+sin(u*6+j),8,cream);glow(X,156,67,'#ff671a',.8);
  oval(x,191,22,4,'#ae6671');
  box(x-13,172,26,18,7,'#ffe1c0');oval(x,172,13,3,cream);oval(x,172,11,2,'#38122b');
  steam(x,170,u);
  // Silhouettes at the front tables.
  at(j?156:-150,302+sin(u*2+j)*4);
  c.scale(j?-1:1,1);
  shape('M-88 145 Q-99 30 -41 22 L-32 -10 Q-58 -55 -23 -76 Q29 -103 42 -29 L53 -13 42 -9 Q35 17 14 12 L14 24 Q53 42 68 140Z','#100c23','#a94152',2);
  shape('M-32 15 Q-56 -33 -50 -53 Q-27 -111 26 -70 L47 -41 Q30 -42 27 -55 L15 -26 12 -36 -7 -15 -12 18Z','#100c23');
  end();
 }
}
