// A pair of original cutaway cartoons for the New Year's broadcast.
// The kitten's paws, ears, eyelids and tail have separate animation tracks.
function drawKitten(ctx, seconds, playing) {
  const {sin,cos,PI,min,max,exp}=Math;
  const tau=2*PI, ink='#542f37', apricot='#ef934b', honey='#ffba61';
  const cream='#ffe5af', russet='#b44d34', dusk='#273654';
  const t=seconds, breath=sin(t*tau/3.6), tick=(t%4.8)/4.8;
  const pulse=(x,w)=>exp(-((x/w)**2));
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const strike=pulse(tick-.32,.053);
  const reach=playing ? .75*pulse(tick-.25,.105)+.42*strike : 0;
  const ears=pulse(t%7.5-2,.10)-.55*pulse(t%7.5-2.15,.09)+.82*pulse(t%7.5-2.34,.08);
  const roll=playing?smooth((tick-.31)/.18)-smooth((tick-.5)/.43):0;
  const ballX=playing?89-52*roll:55;
  const ballY=playing?185-6*pulse(tick-.375,.028):196;
  const paths=drawKitten.paths||(drawKitten.paths=new Map());
  const p=(s,color,edge=ink,width=2.1)=>{
    if(!paths.has(s)) paths.set(s,new Path2D(s));
    const shape=paths.get(s);
    if(color) { ctx.fillStyle=color; ctx.fill(shape); }
    if(edge) { ctx.strokeStyle=edge; ctx.lineWidth=width; ctx.stroke(shape); }
  };
  const oval=(color,x,y,rx,ry=rx,line=null,width=2)=>{
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,tau);
    ctx.fillStyle=color; ctx.fill();
    if(line) {ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke();}
  };
  const box=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  ctx.save();
  ctx.lineJoin='round'; ctx.lineCap='round';
  // Printed wallpaper, a snowbound evening window, and a patterned wool rug.
  box(playing?'#c08860':'#885e56',0,0,320,240);
  for(let i=0;i<13;i++) {
    box('#71445452',i*27,0,4,139);
    for(let j=0;j<4;j++) {
      ctx.save();ctx.translate(i*27+15,j*33+(i%2)*16);
      p('M-6 0Q0 -2 0 -9Q0 -2 6 0Q0 2 0 9Q0 2 -6 0','#ffda9173',null);
      ctx.restore();
    }
  }
  box('#6e4142',-3,-1,142,108); box('#d7ab7b',-3,-1,135,104);
  box(dusk,0,0,126,97);
  oval('#ffe8b1',73,28,13); oval(dusk,78,23,12);
  p('M0 72Q23 50 42 70Q74 55 96 63L126 47V98H0Z','#486085',null);
  for(let i=0;i<5;i++){
    const x=4+i*25, y=74+7*cos(i*4);
    box('#293b59',x,y,20,98-y);
    ctx.save();ctx.translate(x,y);
    p('M-3 1L10 -10L23 1Z','#bbcada',null);
    box('#efb36c',4,4,4,6);box('#ffd894',12,4,4,6);ctx.restore();
  }
  for(let i=0;i<37;i++){
    const x=61+57*sin(33*i)+6*sin(t*.71+i*7);
    const y=((i*43.1+t*(7+i%5))%103)-3;
    oval('#e3eee696',x,y,.63+(i%4)*.26);
  }
  box('#c6986d',31,0,6,97); box('#694241',0,98,148,13);box('#e4b587',0,98,147,5);
  p('M104 -4Q117 26 124 59L112 104L155 100Q135 56 159 -4Z','#9a4046','#612e40');
  p('M115 -1Q130 40 127 58L123 94 M145 -5L135 57L144 92',null,'#d66552',5);
  box('#e9b468',122,54,24,7);
  box('#5a3842',0,138,320,102);box('#6f4146',0,151,320,89);
  oval('#c87c61',165,201,187,49,ink);
  oval('#824452',165,201,175,44,'#e1a563',3);
  oval('#3d6670',165,199,155,37,'#d58b56',3);
  for(let i=0;i<34;i++){
    const a=tau*i/34; oval('#f3c88a',165+165*cos(a),201+40*sin(a),4.6,1.9);
  }
  oval('#1d24367c',190,198,102,19);
  // The tail rises behind the body when the kitten wakes.
  if(playing) {
    ctx.save(); ctx.translate(239,173);ctx.rotate(.16*sin(3*t)+.06*breath);
    p('M-7 -7C42 -18 13 -86 34 -113C48 -134 73 -124 62 -103C48 -79 75 -5 5 10Z',apricot);
    p('M30 -104C37 -129 66 -131 63 -107L58 -97L52 -104L47 -99L40 -105L36 -99Z',cream,null);
    p('M27 -85L53 -78 M27 -60L53 -55 M24 -36L44 -30',null,russet,7);
    ctx.restore();
  }
  // Body pivots about the rug. The chest expands with each breath.
  ctx.save();ctx.translate(playing?211:195,196);
  ctx.scale(playing?.84:1,1+breath*.033);
  p('M-77 -5C-109 -34 -80 -99 -20 -99C44 -120 93 -76 86 -31Q81 5 52 6Z',apricot);
  p('M-38 -95Q-12 -103 -8 -100Q-20 -87 -14 -64Q-35 -77 -38 -95 M-1 -101L17 -102Q4 -88 9 -67Q-7 -78 -1 -101 M24 -101Q40 -99 48 -94Q29 -84 32 -64Q17 -79 24 -101',russet,null);
  p('M23 -19Q13 -60 55 -55Q86 -46 78 -12Q63 12 23 5L-9 5Q-11 -15 23 -19Z','#de753f');
  p('M-8 4Q-16 -15 9 -18Q24 -21 29 -15L36 -10Q30 -3 39 4Z',cream,null);
  p('M4 3Q4 -5 9 -7 M15 4Q15 -4 20 -6',null,'#985943',1.45);
  ctx.restore();
  const hx=playing?165-15*reach+5*sin(tick*tau):127+1.3*breath;
  const hy=playing?97-4*breath+12*strike:137-2.4*breath;
  const px=129-23*reach, py=142+33*strike+7*reach;
  if(playing) {
    ctx.beginPath();
    ctx.moveTo(163,120);
    ctx.quadraticCurveTo(138,138,px,py);
    ctx.strokeStyle=ink; ctx.lineWidth=28; ctx.stroke();
    ctx.strokeStyle=apricot; ctx.lineWidth=24; ctx.stroke();
    p('M158 103Q127 140 143 174Q121 182 127 199Q136 209 167 202Q197 159 181 116Z',honey);
    p('M142 174Q119 182 127 199Q136 209 167 202L171 189L162 191L159 183L152 185Z',cream,null);
    p('M137 203Q134 195 140 191 M149 203Q146 193 153 191',null,'#91503e',1.6);
  } else {
    oval(cream,111,181,31,16,ink); oval(cream,158,183,28,14,ink);
  }
  ctx.save();ctx.translate(hx,hy);ctx.rotate(playing?-.16+.11*cos(tick*tau)-.07*strike:-.12+.016*breath);
  if(playing) {
    p('M-6 36L41 6Q61 37 27 67L25 52L11 62Z','#228789');
    p('M14 47L27 57L42 34',null,'#90c7aa',3);
  }
  // Large expressive head, with a small independent ear flick.
  for(const s of [-1,1]){
    ctx.save();ctx.scale(s,1);ctx.translate(36,-27);ctx.rotate((s===1?ears*.31:0)+(playing?0:.20));
    p('M-24 -4Q-7 -32 14 -40Q24 -37 18 12L9 20Z',apricot);
    p('M-9 -9Q0 -23 11 -29L10 1Z','#d45f57',null);
    ctx.restore();
  }
  p('M-53 -18Q-50  -39 -16 -46Q24 -54 49 -24Q55 -15 55 1L61 5L55 7L61 15L53 14Q46 41 5 47Q-40 48 -52 20L-60 19L-54 12L-60 10L-54 7Z',honey);
  p('M-15 -45Q-5 -48 3 -46L-2 -23Q-10 -25 -15 -45 M8 -46L20 -43L12 -28Z M-21 -43L-21 -30L-30 -39Z M-52 -15L-35 -9L-53 -6Z M50 -17L33 -10L53 -5Z M54 0L42 3L55 9Z M-53 0L-40 5L-54 9Z','#bc5336',null);
  p('M-47 20Q-34 7 -21 16Q-15 4 -8 6Q2 4 14 14Q29 5 46 20Q34 43 2 45Q-34 47 -47 20Z',cream,null);
  const blink=max(pulse(t%4.6-1.82,.095),pulse(t%8.3-3.1,.1));
  const open=playing?1-blink:0;
  for(const s of [-1,1]){
    ctx.save();ctx.translate(22*s-4,-2);
    if(open>.12){
      ctx.scale(1,open);
      oval('#fff1cf',0,0,14.4,18,ink);
      oval('#4c8078',-1.2-roll*2,3,11.3,14,ink,1.3);
      oval('#271e31',-2-roll*2,2,8.5,12);
      oval('#fffdec',-4,-4.5,3.8); oval('#f7eacd',2,5,1.6);
    } else p('M-13 0Q-1 13 13 0',null,ink,3.5);
    ctx.restore();
    ctx.save();ctx.scale(s,1);
    p('M13 -24Q22 -30 29 -26',null,ink,2.4);
    p('M27 21L64 14 M26 26L64 31',null,'#603640',1.55);
    for(const [x,y] of [[17,22],[22,19],[22,25]]) oval('#9e5c4d',x,y,1.05);
    ctx.restore();
  }
  p('M-11 13Q-7 9 2 12Q4 14 -4 19Q-8 19 -11 13Z','#ac4743',ink,1.7);
  p('M-4 19Q-5 30 -15 26 M-4 19Q-1 31 8 25',null,ink,2.25);
  ctx.restore();
  if(playing) {
    // Reach, tap, then retract as the ball follows the tension in the yarn.
    ctx.save();ctx.translate(px,py);ctx.rotate(-.27-.47*reach);
    p('M25 0Q14 -21 -7 -12Q-28 -8 -15 11Q-2 20 24 11Z',honey);
    p('M3 -13Q-16 -15 -18 1Q-20 15 5 14L1 7L7 3L3 -1L8 -7Z',cream,null);
    p('M-17 1Q-12 -2 -10 1 M-16 7Q-12 4 -8 6',null,'#a25b47',1.4);
    ctx.restore();
  } else {
    ctx.save();ctx.translate(270,162);ctx.rotate(.007*breath+.023*pulse(t%5.2-3,.21));
    p('M-6 -30C36 27 -40 61 -137 42C-170 36 -164 9 -142 10C-102 12 -52 34 -32 1',apricot);
    p('M-112 17Q-123 33 -113 44L-104 45Q-115 30 -101 19Z M-89 21Q-99 31 -88 45L-79 45Q-90 32 -78 21Z M-65 19Q-71 33 -60 42L-51 40Q-63 25 -53 16Z',russet,null);
    p('M-131 13Q-161 6 -157 23Q-156 39 -127 42L-132 31L-124 30Z',cream,null);
    ctx.restore();
  }
  ctx.beginPath();ctx.moveTo(ballX,ballY+10);ctx.bezierCurveTo(101,228,45,214,78,206);
  ctx.bezierCurveTo(94,206,70,226,27,212);ctx.strokeStyle='#c14546';ctx.lineWidth=3.7;ctx.stroke();
  oval('#21253961',ballX,playing?206:217,24,4);
  ctx.save();ctx.translate(ballX,ballY);ctx.rotate(-roll*2.52);
  oval('#b82940',0,0,21,21,ink);
  p('M-16 -10Q-9 -16 13 -14 M-20 -3Q-7 -10 17 -11 M-20 3Q-13 -2 6 -5 M-11 16Q-8 1 16 -9 M-4 18Q1 4 19 -4 M3 18Q8 8 19 4',null,'#ff815e',2.4);
  ctx.restore();
  if(!playing)box('#25204e29',0,0,320,240);
  ctx.restore();
}
