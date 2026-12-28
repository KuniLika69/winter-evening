// A silent New Year broadcast. The artwork, snow, and analogue signal are
// generated locally. The caller places this 4:3 image behind the CRT glass.
function createTelevision(mode) {
  const W=320, H=240, tau=Math.PI*2;
  const {sin,cos,abs,min,max,floor,round}=Math;
  const make=(scale=1)=>{
    const c=document.createElement('canvas');
    c.width=W*scale; c.height=H*scale;
    const g=c.getContext('2d');
    g.scale(scale,scale);
    return g;
  };
  const card=make(2), signal=make(), noise=make(2), glass=make(), tube=make();
  let seed=1986;
  function rand() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const ivory='#e9d8b8', gold='#efbf69', cobalt='#172748';
  const line=(color,width,x,y,u,v)=>{
    card.beginPath(); card.moveTo(x,y); card.lineTo(u,v);
    card.strokeStyle=color; card.lineWidth=width; card.stroke();
  };
  const shape=(color,...xy)=>{
    card.beginPath();
    for(let i=0;i<xy.length;i+=2) card.lineTo(xy[i],xy[i+1]);
    card.fillStyle=color; card.fill();
  };
  function box(color,x,y,w,h) {
    card.fillStyle=color; card.fillRect(x,y,w,h);
  }
  function dot(g,color,x,y,r) {
    g.beginPath(); g.arc(x,y,r,0,tau); g.fillStyle=color; g.fill();
  }
  function star(g,x,y,r,color) {
    g.beginPath();
    for(let i=0;i<10;i++) {
      const d=i%2?r*.41:r;
      g.lineTo(x+sin(i*tau/10)*d,y-cos(i*tau/10)*d);
    }
    g.fillStyle=color; g.fill();
  }
  const sky=card.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#172648'); sky.addColorStop(.52,'#304d72');
  sky.addColorStop(.93,'#ad8092');
  box(sky,0,0,W,H);
  for(let i=0;i<170;i++) dot(card,'#dbe9df91',rand()*W,rand()*H,.2+rand()*.65);

  // Snow-covered silhouettes, onion domes, and a crenellated red wall.
  for(let i=0;i<28;i++) {
    const x=i*12, y=182+rand()*22;
    box('#485176',x,y,16,51);
    shape('#b0bed4',x-3,y,x+7,y-7,x+20,y);
    for(let j=2;j<16;j+=6) box('#ffce8b',x+j,y+3,2,4);
  }
  for(const [x,y,r] of [[37,161,10],[59,149,14],[84,168,9],[278,153,13],[298,169,9]]) {
    box('#b0b4b7',x-r*.76,y+4,r*1.52,49);
    for(let j=-1;j<=1;j++) box('#55506b',x+j*r*.44-1.6,y+9,3.2,8);
    line(gold,1,x,y-r*2.15,x,y-r);
    line(gold,1,x-3,y-r*1.88,x+3,y-r*1.88);
    card.beginPath();
    card.moveTo(x,y-r*1.6);
    for(const s of [-1,1]) {
      card.bezierCurveTo(x,y-r*.92,x+s*r*1.76,y-r*.13,x+s*r*.69,y+r*.48);
      card.lineTo(x,y+r*.48); card.lineTo(x,y-r*1.6);
      card.fillStyle=s<0?'#dca95e':'#ffdd8f'; card.fill();
    }
  }
  box('#833c4b',0,207,W,33);
  for(let i=0;i<W;i+=13) {
    box('#913f50',i,198,9,12); box('#c9c7d2',i-1,197,11,3);
    box('#502e48',i+3,215,3,7);
  }
  box('#d4d7d7',0,205,W,2);
  shape('#a6b0ca',0,229,85,227,208,235,320,223,320,240,0,240);

  // The face of the Spasskaya Tower, framed in gilt and snowy stone.
  const cx=186,cy=176;
  card.save(); card.translate(cx,0);
  box('#853144',-47,129,94,121);
  box('#b45450',-44,129,84,121);
  for(let y=141;y<240;y+=6)
    for(let x=-42+rand()*5;x<42;x+=10) box('#8836436c',x,y,8,1.3);
  for(const s of [-1,1]) {
    box('#d8b088',41*s-2,130,4,110);
    box('#5e283b',44*s-1,130,2,110);
    shape('#e6ceac',s*32,117,s*42,87,s*51,117);
    shape('#326263',s*34,117,s*42,92,s*49,117);
    line(gold,1,s*42,83,s*42,95);
    dot(card,gold,s*42,87,1.7);
    box(ivory,s*42-6,117,12,12);
    box('#4f3040',s*42-2,119,4,10);
  }
  box('#e2bd98',-34,84,68,46);
  for(let i=-3;i<=3;i++) {
    const x=i*9.5;
    shape('#3e3048',x-3.5,124,x-3.5,102,x,94,x+3.5,102,x+3.5,124);
    box(gold,x-1,104,2,10);
    dot(card,gold,x,114,2);
    box('#9c4244',x-3.5,116,7,10);
    dot(card,ivory,x,120,1.9);
  }
  for(const [y,w,h,color] of [[89,38,5,'#863948'],[87,38,3,ivory],
    [125,50,5,'#6a3245'],[124,51,2,ivory],[131,52,4,'#dcc19c'],[136,49,2,'#633147']]) {
    box(color,-w,y,w*2,h);
  }
  shape('#22565a',-32,87,0,26,32,87);
  shape('#4b9287',0,87,0,26,27,87);
  for(const dx of [-32,-13,13,32]) line(ivory,1.7,dx,87,0,28);
  for(let y=53;y<86;y+=7) {
    const w=(y-26)*.46;
    for(let x=-w;x<w;x+=6) dot(card,'#dfcca8',x,y,.85);
  }
  line(gold,1.3,0,22,0,37);
  star(card,0,21,11,'#ffd382'); star(card,0,21,9,'#ec3736');
  for(const [r,color] of [[39,'#602a3e'],[37,ivory],[35,gold],[33,cobalt]]) dot(card,color,0,cy,r);
  card.save(); card.translate(0,cy);
  for(let i=0;i<60;i++) {
    line(gold,i%5?.7:1.55,0,-32,0,i%5?-30.9:-29.6);
    card.rotate(tau/60);
  }
  card.fillStyle='#ffdc8c'; card.font='bold 8px Georgia, serif';
  card.textAlign='center'; card.textBaseline='middle';
  for(const roman of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']) {
    card.fillText(roman,0,-25);
    card.rotate(tau/12);
  }
  shape(gold,-1.7,1,-1.5,-15,-.5,-20,1,-15,1.7,1);
  shape('#ffdd91',1,1,-10,-15,-10.8,-21,-6,-17,-1,1);
  card.restore();
  for(let i=-3;i<=3;i++) {
    const x=i*11;
    shape(ivory,x-5,240,x-5,225,x,219,x+5,225,x+5,240);
    shape('#492b40',x-3,240,x-3,226,x,223,x+3,226,x+3,240);
  }
  card.restore();

  // A pair of glass ornaments hanging from the foreground spruce.
  for(const [x,y,r,base,rim] of [[46,93,22,'#cd3942','#69203d'],[97,69,14,'#dc9f37','#a34431']]) {
    line(gold,1,x,0,x,y-r);
    box(gold,x-4,y-r-4,8,6);
    const ball=card.createRadialGradient(x+r*.36,y-r*.47,1,x,y,r);
    ball.addColorStop(0,ivory); ball.addColorStop(.3,base); ball.addColorStop(.86,rim); ball.addColorStop(1,base);
    dot(card,ball,x,y,r);
    for(let i=0;i<6;i++) {
      const a=i*tau/6;
      line(ivory,1.1,x,y,x+cos(a)*r*.8,y+sin(a)*r*.8);
      for (const q of [-1,1])
        line(ivory,1,x+cos(a)*r*.41,y+sin(a)*r*.41,x+cos(a+q*.28)*r*.63,y+sin(a+q*.28)*r*.63);
    }
  }
  function sprig(x,y,u,v,size) {
    line('#43524d',size*.18,x,y,u,v);
    const angle=Math.atan2(v-y,u-x);
    for(let j=0;j<93;j++) {
      const t=rand(), a=angle+(j%2?1:-1)*(.51+rand()*.8);
      const l=size*(.35+rand()*.8)*(1-.37*t);
      const px=x+(u-x)*t,py=y+(v-y)*t;
      line(['#19454c','#307168','#769889','#366354','#adc1ac'][j%5],.8+rand(),px,py,px+l*cos(a),py+l*sin(a));
    }
  }
  for(const [x,y] of [[13,101],[34,55],[69,69],[113,37],[157,7],[79,16]]) sprig(-9,-12,x,y,18);
  sprig(78,3,118,16,10); sprig(320,25,281,3,13); sprig(329,-5,290,51,17);
  sprig(321,13,307,75,12);

  const snow=Array.from({length:86},()=>[rand()*W,rand(),4+floor(rand()*9),.43+rand()*1.23]);
  // Offset a single large grain texture at the broadcast field rate.
  const image=noise.createImageData(2*W,2*H);
  for(let i=0;i<image.data.length;i+=4) {
    const gray=rand()*208;
    image.data[i]=gray*.90; image.data[i+1]=gray; image.data[i+2]=gray*1.12; image.data[i+3]=255;
  }
  noise.putImageData(image,0,0);
  glass.fillStyle='#0a1a3426';
  for(let y=1;y<H;y+=2) glass.fillRect(0,y,W,1);
  const vignette=glass.createRadialGradient(160,120,46,160,120,202);
  vignette.addColorStop(0,'#12253a00'); vignette.addColorStop(.74,'#16243938'); vignette.addColorStop(1,'#0c1828b5');
  glass.fillStyle=vignette; glass.fillRect(0,0,W,H);
  const portrait=document.getElementById('studio');
  // Start, duration (seconds), channel. The set stays fully off from
  // 10:30 to 20:30, and in all other gaps between short transmissions.
  const schedule=[
    [1798,27,'square'],[145,37,'sleep'],[288,21,'tea'],
    [444,34,'play'],[606,24,'appeal'],[1230,24,'square'],
    [1352,8,'studio'],[1460,38,'sleep'],[1640,32,'play']
  ];
  const preview=[
    [59,10,'square'],[10,9,'sleep'],[20,9,'play'],
    [30,6,'studio'],[37,9,'tea'],[47,9,'appeal']
  ];
  const quick=mode==='preview';
  const period=quick?60:1800;
  const cues=quick?preview:schedule;
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
  function redSquare(seconds) {
    const t=(seconds%180)/180, phase=t*tau;
    signal.drawImage(card.canvas,0,0,W,H);
    signal.save();
    signal.translate(cx,cy); signal.rotate(tau*3*t);
    signal.fillStyle='#e48158'; signal.fillRect(-.65,-22,1.3,27);
    dot(signal,gold,0,0,2.5);
    signal.restore();
    for(const [x,y,s,r] of snow)
      dot(signal,'#d7e8f58f',x+6*sin(phase*14+x),((y+s*t)%1)*(H+5)-2,r);
    for(const [x,y,p] of [[186,21,26],[56,86,17],[270,87,23],[128,118,20],[71,51,14]]) {
      const r=6*(.5+.5*cos(p*phase+x))**5;
      signal.fillStyle='#ffe2adcb';
      signal.fillRect(x-r,y-.52,2*r,1.04); signal.fillRect(x-.52,y-r,1.04,2*r);
    }
  }
  // A brief, silent parody made from the supplied picture. Horizontal
  // sync slips out of phase and the field breaks into drifting colour bands.
  const split=make();
  function studio(progress,frame) {
    if (!portrait.naturalWidth) { redSquare(progress*8); return 0; }
    const slip=ease((progress-.44)/.41);
    split.drawImage(portrait,32,0,1300,1024,0,0,W,H);
    signal.fillStyle='#192036';
    signal.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=4) {
      const band=floor(y/25);
      const jerk=sin(1.7*floor(frame/4)+band*3.13);
      const dx=round((sin(band*9.41+progress*3)*68+jerk*12+sin(frame*.6+y*.12)*3)*slip);
      signal.drawImage(split.canvas,0,y,W,4,dx,y,W,4);
      if(dx!==0) signal.drawImage(split.canvas,0,y,W,4,dx+(dx>0?-W:W),y,W,4);
    }
    signal.save();
    signal.globalCompositeOperation='screen';
    signal.globalAlpha=.22*slip;
    signal.drawImage(split.canvas,slip*16,0);
    signal.drawImage(split.canvas,-slip*23,0);
    signal.restore();
    return .28*slip+.48*ease((progress-.78)/.18);
  }
  function transmit(ctx,seconds,local,duration,id) {
    const frame=floor(seconds*25);
    const progress=local/duration;
    const power=ease(min(local/.69,(duration-local)/.86));
    let hiss=.37*(1-power);
    signal.save();
    switch(id) {
      case 'sleep': case 'play':
        drawKitten(signal,local,id==='play');
        break;
      case 'tea': case 'appeal':
        drawSpot(signal,quick?local*24/duration:local,id==='appeal');
        break;
      case 'studio':
        hiss+=studio(progress,frame);
        break;
      case 'square': {
        redSquare(seconds);
        const dropout=(local-(quick?5:9))/1.65;
        if(dropout>0 && dropout<1) hiss+=.73*sin(Math.PI*dropout)**.7;
        break;
      }
    }
    signal.restore();
    hiss=min(.96,hiss);
    // Keep signal gain independent of the opacity chosen for the CRT glass.
    tube.drawImage(signal.canvas,0,0);
    const nx=(frame*153)%W, ny=(frame*77)%H;
    if(hiss>.01) {
      const band=(frame*3.2)%H;
      for(let y=0;y<H;y+=3) {
        const wobble=max(0,1-abs(band-y)/24);
        const dx=hiss*(1+12*wobble)*(sin(frame*3+y*.17)+.45*sin(frame+y*17));
        tube.drawImage(signal.canvas,0,y,W,3,dx,y,W,3);
      }
      tube.globalAlpha=hiss*.39;
      tube.drawImage(noise.canvas,nx,ny,W,9,0,band,W,min(17,H-band));
    }
    tube.globalAlpha=.063+.84*hiss;
    tube.drawImage(noise.canvas,nx,ny,W,H,0,0,W,H);
    tube.globalAlpha=1;
    tube.drawImage(glass.canvas,0,0);
    ctx.drawImage(tube.canvas,0,0);
    return power;
  }
  return function television(ctx,elapsed) {
    if(mode==='off') return 0;
    const time=elapsed%period;
    for(const [start,duration,id] of cues) {
      const local=(time+period-start)%period;
      if (local<duration) return transmit(ctx,time,local,duration,id);
    }
    return 0;
  };
}
