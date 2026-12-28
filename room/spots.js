// Two silent, hand-drawn 4:3 interludes. Coordinates are in TV pixels.
function drawSpot(ctx, seconds, donation) {
  const {sin,cos,PI,max,min} = Math;
  const t = seconds*2*PI/26;
  const gold='#ffc852', cream='#fff1bc', teal='#073345', red='#a72c38';
  const ink='#332238', white='#fff6d8';
  ctx.save();
  ctx.lineJoin='round';
  ctx.lineCap='round';
  ctx.textAlign='center';
  ctx.textBaseline='alphabetic';
  function path(d,fill,stroke,w=1) {
    const shape=new Path2D(d);
    if(fill) {ctx.fillStyle=fill; ctx.fill(shape);}
    if(stroke) {ctx.strokeStyle=stroke; ctx.lineWidth=w; ctx.stroke(shape);}
  }
  function oval(x,y,rx,ry,c) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,PI*2);
    ctx.fillStyle=c; ctx.fill();
  }
  function stars(x,y,r,c) {
    ctx.save(); ctx.translate(x,y);
    ctx.scale(r,r);
    path('M0 -1 Q.06 -.12 .83 0 Q.06 .09 0 1 Q-.06 .09 -.83 0 Q-.06 -.12 0 -1',c);
    ctx.restore();
  }
  function words(s,font,y,width,fill,shadow) {
    ctx.font=font;
    if(shadow) {ctx.fillStyle=shadow; ctx.fillText(s,161,y+2,width);}
    ctx.fillStyle=fill; ctx.fillText(s,160,y,width);
  }
  function background(a,b) {
    const grad=ctx.createRadialGradient(164,132,10,160,119,189);
    grad.addColorStop(0,a); grad.addColorStop(1,b);
    ctx.fillStyle=grad; ctx.fillRect(0,0,320,240);
    ctx.save(); ctx.translate(160,131); ctx.rotate(t*.5);
    for(let i=0;i<36;i++) {
      path('M0 0 L-9 -240 L13 -240Z','#ffdc7f10');
      ctx.rotate(PI/18);
    }
    ctx.restore();
  }
  function crown() {
    path('M-16 12 L-23 -10 Q-10 5 0 -17 Q10 5 23 -10 L16 12Z',gold,cream,1.3);
    path('M-17 10 Q0 6 17 10',null,'#ad5433',2);
    for(const s of [-1,1]) {
      oval(22*s,-10,2.7,2.7,cream);
      oval(11*s,3,1.7,1.7,red);
    }
    oval(0,-17,3,3,cream);
    path('M0 -5 L4 1 L0 6 L-4 1Z',red);
  }
  function packet() {
    ctx.save();
    ctx.translate(87,151+1.6*sin(4*t));
    ctx.rotate(-.07+.024*sin(3*t));
    path('M-38 -52 L34 -52 L48 -44 L48 52 L34 59 L-38 59Z','#691733',gold,1.6);
    path('M-38 -52 H34 V59 H-38Z',red,cream,1.5);
    path('M-35 -49 H31 V56 H-35Z',null,gold,2);
    path('M34 -48 L45 -43 V50 L34 56Z',null,gold,1);
    for(let i=-38;i<51;i+=9) oval(40,i,1.45,2, gold);
    path('M-31 -32 Q-18 -32 -17 -44 H14 Q15 -32 27 -32 V38 Q14 39 14 50 H-17 Q-17 39 -31 38Z',teal,gold,1.7);
    oval(-2,3,27,32,gold);
    oval(-2,3,25,30,'#14283d');
    ctx.translate(-2,4);
    crown();
    stars(-2,-41,5,cream); stars(0,39,5,cream);
    for(const s of [-1,1]) for(const y of [-44,44]) stars(s*26,y,4,gold);
    ctx.restore();
  }
  function teacup() {
    ctx.save(); ctx.translate(205,174);
    for(let i=-1;i<=1;i++) {
      const a=t*7+i*2, x=i*14;
      ctx.beginPath(); ctx.moveTo(x,-19);
      ctx.bezierCurveTo(x-25+14*sin(a),-41,x+22+10*cos(a),-41,x+9*cos(a),-54);
      ctx.quadraticCurveTo(x-16+8*cos(a),-66,x+4+8*sin(a),-81+6*cos(a));
      ctx.strokeStyle='#fffbda68'; ctx.lineWidth=3.5; ctx.stroke();
    }
    oval(4,29,75,13,'#c07043'); oval(4,27,75,13,gold);
    oval(4,26,72,11,white); oval(4,26,57,8,'#dc9d69');
    path('M43 -13 C91 -38 86 13 38 14',null,'#c67841',10);
    path('M43 -14 C91 -39 86 11 38 13',null,cream,6);
    oval(0,24,29,6,'#a94e37'); oval(0,22,29,6,cream);
    const porcelain=ctx.createLinearGradient(-53,0,53,0);
    porcelain.addColorStop(0,'#db9472'); porcelain.addColorStop(.4,white);
    porcelain.addColorStop(.63,cream); porcelain.addColorStop(1,'#da9673');
    path('M-54 -22 Q-50 24 0 24 Q50 24 54 -22Z',porcelain,gold,1.6);
    oval(0,-22,55,12,gold); oval(0,-22,52,10,white);
    oval(0,-20.4,49,7.7,'#773224'); oval(-1,-18.5,43,5.5,'#b85623');
    oval(-13,-21,16,1.6,'#f9b051');
    path('M-50 -9 Q0 9 50 -9',null,'#cf803c',2);
    for(const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      path('M5 8 Q15 2 32 2 Q23 10 5 8 M8 10 Q17 17 23 11Z','#17706b');
      ctx.restore();
    }
    for(let i=0;i<6;i++) oval(5*cos(i*PI/3),8+5*sin(i*PI/3),3.7,3.8,red);
    oval(0,8,3,3,gold);
    ctx.restore();
  }
  function tea() {
    background('#16857b','#09263b');
    oval(159,211,136,15,'#062b38ae');
    for(const s of [-1,1]) {
      ctx.save(); ctx.translate(160,0); ctx.scale(s,1);
      path('M44 31 Q66 39 93 29 Q109 23 119 27 M64 33 Q84 38 89 40',null,gold,1.8);
      stars(121,27,5,gold);
      path('M137 92 Q148 154 141 189 Q139 219 103 220 M132 209 Q145 193 129 192 Q122 194 128 199',null,'#efbb69a8',1.8);
      ctx.restore();
    }
    words('Чай','bold italic 33px Georgia, serif',42,82,cream,teal);
    words('Принцесса Куни','bold italic 34px Georgia, serif',79,279,'#ffde87',teal);
    packet(); teacup();
    for(const [x,y,n] of [[48,103,7],[32,142,8],[110,119,9],[148,100,10],
      [260,119,8],[225,93,7],[190,140,11],[287,169,9],[91,207,6],[233,192,9]]) {
      stars(x,y,2+9*(.5+.5*cos(t*n+x))**3,white);
    }
  }
  function heart(x,y,size) {
    ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
    path('M0 1 C-2.27 -.71 -.53 -1.54 0 -.58 C.53 -1.54 2.27 -.71 0 1','#f54959',cream,.12);
    oval(-.52,-.55,.13,.16,white); ctx.restore();
  }
  function kitten() {
    ctx.save(); ctx.translate(160,113+3*sin(6*t));
    ctx.rotate(.085*sin(4*t));
    path('M-53 0 Q-61 -63 -51 -60 Q-40 -58 -20 -38 Q0 -42 20 -38 Q40 -58 51 -60 Q61 -63 53 0 C75 64 -75 64 -53 0Z','#f99835',ink,3.2);
    for(const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      path('M30 -34 Q37 -42 48 -47 L47 -20Z','#cc5341');
      path('M52 -4 L38 -10 L53 -12 M52 6 L40 4 L54 0','#b84627');
      path('M16 -37 L10 -25 L9 -38','#b84627');
      ctx.restore();
    }
    path('M-6 -38 L0 -19 L6 -38','#b84627');
    path('M-52 15 Q-37 25 -16 8 Q0 -5 16 8 Q37 25 52 15 C42 52 -42 52 -52 15',cream);
    const blink=max(.075,1-max(0,cos(9*t+2))**74);
    for(const s of [-1,1]) {
      ctx.save(); ctx.scale(s,1);
      oval(36,9,10,5,'#e96a4a');
      path('M27 14 L68 9 M27 17 L64 25',null,ink,1.65);
      path('M16 -22 Q20 -25 26 -24',null,ink,2.5);
      ctx.restore();
      ctx.save(); ctx.translate(22*s,-5); ctx.scale(1,blink);
      oval(0,0,12,15,cream);
      oval(-1*s,0,10.6,14,ink);
      oval(-4,-6,4.1,4.1,white);
      oval(4,6,2.3,2.3,white);
      ctx.restore();
    }
    oval(0,20,6,5+3*cos(t*12),ink);
    path('M-11 13 Q-6 22 0 12 Q6 22 11 13',cream,ink,2.1);
    path('M-5 8 Q0 6 5 8 Q0 17 -5 8',ink);
    ctx.restore();
  }
  function appeal() {
    background('#f1733f','#a12137');
    words('А ты уже задонатил?','bold 28px Arial, sans-serif',40,275,cream,'#652238');
    for(const s of [-1,1]) {
      for(let j=0;j<4;j++) {
        stars(160+s*(81+13*j),67+(j%3)*32+4*sin(5*t+j),7+3*sin(t*9+j),cream);
      }
      const a=.5+.5*cos(6*t+s);
      const finish=s>0 ? min(1,max(0,(seconds-21)*1.6)) : 0;
      heart(160+s*(94+4*a-6*finish),99+7*sin(6*t+s)-8*finish,13+5*a+11*finish);
    }
    kitten();
    path('M0 154 Q160 146 320 154 V240 H0Z',cream,ink,2.6);
    for(const s of [-1,1]) {
      const y=151-3*sin(6*t+s);
      ctx.save(); ctx.translate(160+s*43,y);
      path('M-15 1 C-18 -17 18 -17 15 1 C15 11 -15 11 -15 1','#ffbc65',ink,2.4);
      path('M-5 6 V2 M5 6 V2',null,ink,1.8);
      ctx.restore();
    }
    words('Задонать или Кунилика','bold 25px Arial, sans-serif',185,283,ink);
    words('умрет с голоду','bold 29px Arial, sans-serif',216,251,'#a12637');
  }
  if(donation) appeal(); else tea();
  ctx.restore();
}
