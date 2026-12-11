'use strict';
// Local coordinates follow the head, so the shadows, glasses and expressions move together.
function shape(d,fill,stroke,w=1){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function across(x,w,...colors){
 const g=c.createLinearGradient(x,0,x+w,0);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function portrait(role,u,nod){
 const baker=role===1,ren=role===2,nao=role===0;
 const rim=baker?'#ffb255':ren?'#fb81b0':'#ff6382';
 const dark=ren?'#100c26':'#391527';
 const hair=across(-48,93,baker?'#8e3b26':'#463260',dark,ren?'#302344':'#552034');
 const skin=across(-28,67,'#98434b','#ef8962','#ffc18a','#ffe0ab');
 at(0,0);c.rotate(nod);
 c.lineJoin=c.lineCap='round';
 if(nao){
  shape('M-37 -22 Q-60 -8 -60 26 T-83 78 Q-37 82 -5 55 L7 -15Z',hair,rim,1.4);
  line(-44,-2,-34,1,gold,5)
 }
 shape('M-28 2 L-25 43 -32 51 Q-8 74 12 50 L10 24Z',skin,dark,1.4);
 shape('M-25 15 L10 30 11 44 Q-13 40 -25 15','#9f3945');
 shape('M-33 -6 C-33 -54 34 -53 36 -20 L35 -3 Q35 1 43 8 L38 11 Q37 30 25 35 Q-2 34 -19 17 L-27 13Z',skin,dark,1.35);
 shape('M-25 12 Q-10 23 0 22 L20 34 Q4 34 -25 21Z','#cf534555');
 shape('M35 1 L41 8 35 9 M37 12 Q36 27 27 33',null,cream,1.3);
 shape('M-18 -19 L31 -28 34 -16 23 -19 7 -3 5 -14 -9 1 -16 15Z','#bd424877');
 oval(12,11,10,4,'#f45e494d');
 for(let i=0;i<3;i++)line(7+i*4,10,5+i*4,13,'#e46050',.9);
 shape('M6 -8 Q13 -14 24 -10 Q16 -10 7 -6Z',dark);
 if(ren||u%3.65<.15){
  shape('M9 0 Q16 6 24 1 Q17 9 9 0Z',dark);
  wire(10,0,24,1,6,1.2,dark)
 }else{
  shape('M9 1 Q16 -6 24 0 Q22 8 12 6Z','#fff7e6');
  oval(19,2,4.3,5.4,dark);oval(19,4,2.8,2,nao?'#2f958f':'#b7532c');oval(20,-.4,1.5,1.5,'white');
  shape('M6 -2 L10 -1 Q17 -7 25 0 Q15 -3 10 2Z',dark)
 }
 shape('M22 18 Q28 22 34 17',null,'#7c2833',1.4);
 shape('M26 23 L30 23',null,cream);
 // Swept fringe, flyaways and a narrow rim of reflected light.
 shape('M-23 32 Q-38 24 -40 9 L-43 14 -44 -6 -49 -3 Q-54 -24 -37 -36 L-43 -36 Q-23 -55 4 -48 C26 -53 44 -32 45 -16 L37 -20 40 -11 Q24 -14 16 -27 Q11 -14 -2 -9 L1 -20 Q-10 -11 -11 9 L-21 6Z',hair,dark,1.6);
 shape('M-49 -7 Q-52 -44 -10 -48 Q27 -54 43 -25',null,rim,2.1);
 shape('M-40 -22 Q-28 -44 1 -40 L-12 -32 -6 -32 Q-17 -29 -27 -18 L-24 -25Z',baker?'#b55835':'#69568b');
 shape('M-34 -10 Q-23 -26 -6 -29 M-14 -13 Q-5 -16 5 -31 M16 -31 Q26 -15 34 -16 M-39 -4 Q-42 12 -29 23',null,'#eb977953',1.5);
 shape('M-15 0 Q-26 -13 -28 1 Q-28 15 -14 13',skin,dark,1.2);
 shape('M-24 3 Q-21 -4 -18 6 L-22 7',null,'#b64f50',1.7);
 if(baker){
  shape('M-44 -20 C-67 -32 -55 -56 -39 -56 Q-33 -74 -9 -67 Q7 -80 23 -66 Q50 -68 48 -43 Q47 -33 34 -31Z',grad(-74,52,'#fffbde','#fff4cb','#d48855'),wood,1.6);
  shape('M-48 -35 Q-39 -33 -40 -50 L-30 -35 Q-24 -37 -26 -54 L-18 -38 -12 -40 -9 -49 -7 -41 25 -47 29 -58 31 -47 46 -47 34 -29 -43 -19Z','#e8ab76');
  shape('M-45 -31 Q-9 -46 38 -45 L40 -31 Q-14 -32 -44 -15Z',grad(-36,17,'#fff5d1','#f9d09b'),wood,1.4);
  wire(-42,-21,38,-36,-9,1.3,'#ba6443');
  text('星',19,-38,9,crust,'serif')
 }else if(ren){
  line(-20,-4,10,-1,gold,1.7);
  for(const [x,r] of [[38,6],[18,13]]){
   oval(x,2,r,11,'#37183d9c');
   c.beginPath();c.ellipse(x,2,r,11,0,0,PI*2);c.strokeStyle='#ffcc84';c.lineWidth=1.6;c.stroke();
   line(x-r*.6,2,x, -6,'#ffefcc88',2)
  }
  shape('M-24 -5 Q-29 -57 8 -50',null,ink,9);
  shape('M-27 -5 Q-33 -57 8 -51',null,'#d38b95',2);
  oval(-23,0,17,22,'#100d24');oval(-26,0,14,19,grad(-18,35,'#fac88a','#925475','#ffaf5c'));
  oval(-27,0,11,16,ink);oval(-27,0,8,13,grad(-12,24,'#555582','#211930'));
  text('灯',-27,0,9,gold,'serif')
 }else{
  shape('M-45 -16 Q-50 -52 -12 -60 Q23 -63 37 -34Z','#a22945',dark,1.3);
  shape('M-48 -28 Q-7 -48 39 -42 L43 -27 Q3 -29 -44 -12Z','#e74c47',dark,1.5);
  for(let i=0;i<17;i++)line(-43+5*i,-24-13*sin(i*.105),-41+5*i,-16-12*sin(i*.105),'#96233a',1);
  oval(-20,13,2.7,3.5,gold)
 }
 end()
}
function sleeve(x,y,X,Y,w,col,lit){
 at(x,y);c.rotate(Math.atan2(Y-y,X-x));
 const len=Math.hypot(X-x,Y-y);
 box(-w*.46,-w*.5,len+w*.86,w,w*.45,grad(-w/2,w,lit,col,col));
 shape('M0 0 Q12 '+(w*.38)+' '+len+' 0 L'+len+' '+w*.46+' H0Z','#220f2a3d');
 for(let i=0;i<3;i++)wire(len-6-i*4,-w*.35,len-11-i*4,w*.28,6,1.2,'#311b385e');
 end()
}
function closeUp(u){
 const lift=ease(.58,1.53,u);
 const k=min(vw/252,vh/312)*(1+.09*u);
 at(vw/2,vh*.46);c.scale(k,k);
 rect(-900,-700,1800,1400,grad(-200,450,'#191339','#412054','#753653','#14203b'));
 for(let i=0;i<82;i++){
  const x=sin(i*791)*342+9*u,y=176*cos(i*17)+i%6*18;
  const color=[ice,'#ff6e78','#ffaf61','#cea3fc'][i%4],r=5+i%14;
  oval(x,y,r,r,color+'43');glow(x,y,3*r,color,.18)
 }
 if(wet)for(let i=0;i<170;i++){
  const y=(i*193+u*330)%700-350;
  line(sin(i*53)*340,y,sin(i*53)*340-2,y+16,'#fff7eb66')
 }
 at(-35,-16);c.lineJoin=c.lineCap='round';
 shape('M-63 300 L-62 97 Q-72 55 -21 40 L10 42 Q54 63 62 132 L67 301Z',across(-65,130,'#ff8253','#c63238','#78213b'),ink,2);
 line(13,65,26,291,wood,2);
 for(let i=0;i<6;i++)oval(9+2*i,92+i*33,2.4,2.4,gold);
 shape('M-49 169 L-9 156 -4 204 -43 214Z','#a3243a',wood);
 line(-49,171,-9,158,gold,1.1);
 portrait(0,u+.5,.07-.1*lift);
 shape('M-56 35 Q-17 52 22 36 L32 59 Q3 79 -54 64 Q-69 53 -56 35Z',grad(39,30,'#38858c','#184363'),ink,1.6);
 for(let i=0;i<10;i++)line(-53+i*8,47,-49+i*8,62,'#9ce0cd77');
 const X=49+12*sin(lift*PI)-16*lift,Y=91-lift*83;
 shape('M-43 65 Q3 242 '+X+' '+(Y+18),null,ink,4);
 sleeve(19,74,78,122-39*lift,29,'#842241','#df3240');sleeve(78,122-39*lift,X+40,Y+19,22,'#912242','#ff8045');
 at(X,Y);c.rotate(-.15*lift);
 box(-12,-17,51,41,4,ink);box(-12,-17,51,10,2,cream);
 box(-5,-21,21,5,2,'#626378');rect(22,-21,9,4,gold);
 text('光',21,3,10,cream);
 box(34,-14,35,36,5,grad(-14,36,'#45517a',ink,'#172446'));
 for(let i=0;i<9;i++)line(40+i*3,-12,40+i*3,19,'#8183a755',1);
 oval(69,4,7,19,ink);oval(70,4,5,14,'#244671');oval(71,-2,2,6,ice);
 oval(45,24,15,6,'#ffba89');end();
 sleeve(-33,79,7,125-37*lift,34,'#ab2338','#ff7253');
 sleeve(7,125-37*lift,X-11,Y+23,28,'#b32938','#ff8c54');
 sleeve(X-16,Y+35,X-9,Y+18,28,'#183448','#438589');
 box(X-12,Y-9,19,30,7,'#ffad7f');
 for(let j=0;j<4;j++)box(X-9,Y-12+j*6,18-j,5.4,2.6,'#ffd4a1');
 glow(-78,-28,80,'#ff6181',.26);end();end()
}
function streetLocal(p){
 const {id,dir,x,y}=p,phase=t*8+id,stride=p.still?0:sin(phase);
 const tint=locals[id].color,coat=id===1?'#ad5831':id===0?'#b12440':'#343364';
 at(x,y);c.scale(dir,1);
 oval(0,0,11,3,'#0c0b2077');
 if(wet)for(let i=0;i<9;i++)rect(-6+sin(i+t*3)*4,i*3,14,1,tint+'50');
 for(const d of [-1,1]){
  const X=stride*d*7,Y=-2-max(0,-stride*d)*3;
  sleeve(0,-15,X*.3+2,-9,4,ink,coat);
  line(X*.3+2,-9,X,Y,ink,3.6);box(X-2,Y-1,7,3,1.4,ink);line(X-1,Y+1,X+4,Y+1,cream,.6)
 }
 c.translate(0,abs(stride));
 shape('M-3 -29 Q-8 -26 -8 -10 L7 -11 5 -26 2 -29Z',across(-7,14,coat,tint,coat),ink,.6);
 line(2,-27,3,-12,gold,.6);
 for(let j=0;j<3;j++)oval(2,-24+j*4,.6,.6,ink);
 at(0,-33);c.scale(.137,.137);portrait(id,t,.04);end();
 sleeve(-3,-25,-5-stride*3,-16,3.7,coat,tint);
 if(id===0)cameraProp(p);
 if(wet&&!p.still){
  rect(6,-44,1,25,ink);oval(6,-20,1.5,1.5,gold);
  shape('M-19 -39 Q-17 -51 2 -53 Q20 -51 23 -39 Q18 -43 13 -39 Q8 -43 3 -39 Q-2 -43 -8 -39 Q-14 -43 -19 -39Z',grad(-53,16,tint,tint,coat),ink,.7);
  for(let i=-2;i<=2;i++)wire(2,-53,2+10*i,-40,-7,.6,'#fff1db88');
  rect(1,-55,2,3,ink)
 }
 end()
}
