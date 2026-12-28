// Paint the stock once. Only the finished layers move during the broadcast.
function makePaper(canvas,guide) {
  const ctx=canvas.getContext('2d');
  const {sin,cos,PI}=Math;
  let seed=8122026;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  const length=guide.getTotalLength();
  function track(inset,roughness) {
    const path=new Path2D();
    for(let i=0;i<length;i+=2){
      const p=guide.getPointAtLength(i),q=guide.getPointAtLength((i+4)%length);
      const a=Math.atan2(q.y-p.y,q.x-p.x);
      const depth=inset+roughness*(rand()-.5+.58*sin(.103*i)+.35*sin(.046*i));
      const x=p.x+sin(a)*depth, y=p.y-cos(a)*depth;
      if(!i)path.moveTo(x,y);else path.lineTo(x,y);
    }
    path.closePath();
    return path;
  }
  ctx.scale(2,2);
  ctx.lineJoin='round';
  ctx.lineCap='round';
  const cut=track(0,1.3);
  const stroke=(path,color,width)=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);
  };
  ctx.save();
  ctx.translate(.5,7);
  ctx.fillStyle='#563322';
  ctx.shadowBlur=14;ctx.shadowOffsetY=6;ctx.shadowColor='rgba(34,12,4,.34)';
  ctx.fill(cut);
  ctx.restore();
  // Thin, uneven strata of exposed card along the cut.
  for(const [dy,c] of [[7,'#60391f'],[5.6,'#946133'],[4.4,'#a87445'],[3.2,'#d7ad71'],[2,'#83532c']]){
    ctx.save();ctx.translate(dy*.22,dy);ctx.fillStyle=c;ctx.fill(cut);ctx.restore();
  }
  const base=ctx.createRadialGradient(241,184,30,290,254,288);
  base.addColorStop(0,'#d8be94');
  base.addColorStop(.52,'#cfb285');
  base.addColorStop(.83,'#be9c70');
  base.addColorStop(1,'#a97e56');
  ctx.fillStyle=base;ctx.fill(cut);
  ctx.save();ctx.clip(cut);

  function wash(x,y,sx,sy,color){
    ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(118,62,20,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  for(let i=0;i<65;i++) {
    const r=rand()*65+10;
    wash(rand()*600,rand()*535,r,r*.79,rand()>.54?'#6c36100c':'#fff1c414');
  }
  // Sun-darkened edges, with a lightly polished ridge where the paper folds.
  stroke(cut,'#87460d10',59);
  stroke(cut,'#79441d16',25);
  stroke(cut,'#ffe7ac47',10);
  const fold=ctx.createLinearGradient(177,235,423,230);
  for(const [x,c] of [[0,'#63371100'],[.46,'#7952200e'],[.49,'#87512b1c'],[.5,'#713c1436'],[.507,'#ffe5ac5c'],[.53,'#ffe8b71b'],[1,'#ffe5c100']])fold.addColorStop(x,c);
  ctx.fillStyle=fold;ctx.fillRect(0,0,600,540);
  const curl=new Path2D('M389 443Q435 351 546 284L499 411Z');
  ctx.save();ctx.clip(curl);
  const bevel=ctx.createLinearGradient(472,362,448,332);
  bevel.addColorStop(0,'#76431638');bevel.addColorStop(.72,'#e6be8435');bevel.addColorStop(1,'#f8dfad21');
  ctx.fillStyle=bevel;ctx.fill(curl);ctx.restore();
  // Shallow handling creases, mostly close to the perimeter.
  for(const d of [
    'M48 211Q95 204 117 224L142 227L100 218Z',
    'M80 89L116 128L127 132L101 113Z',
    'M474 36L438 58L414 61L440 59Z',
    'M570 187L527 212L499 217L528 210Z',
    'M301 491L266 448L242 433L263 443Z',
    'M487 353L444 357L431 366L448 354Z'
  ]){
    const crease=new Path2D(d);
    ctx.fillStyle='#70411415';ctx.fill(crease);
    ctx.save();ctx.translate(0,-1.7);stroke(crease,'#fff1c125',1.45);ctx.restore();
  }

  // Coarse pulp, tiny flecks and fibres in the sheet, painted at 2x.
  const noise=document.createElement('canvas');
  for(const [w,h,opacity] of [[43,39,.117],[146,133,.106],[396,357,.13],[1200,1080,.26]]){
    noise.width=w;noise.height=h;
    const nc=noise.getContext('2d'), pixels=nc.createImageData(w,h);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=rand()*255;
      pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=255;
    }
    nc.putImageData(pixels,0,0);
    ctx.save();ctx.globalAlpha=opacity;ctx.globalCompositeOperation='soft-light';
    ctx.drawImage(noise,0,0,600,540);ctx.restore();
  }
  for(let i=0;i<3600;i++){
    const x=rand()*600,y=rand()*540,r=rand()**3*5+.62;
    const a=rand()*PI;
    ctx.beginPath();ctx.moveTo(x,y);
    ctx.quadraticCurveTo(x+r*.36*cos(a),y+r*.4*sin(a)+rand()*.75,x+r*cos(a),y+r*sin(a));
    ctx.lineWidth=.25+rand()*.92;ctx.strokeStyle=rand()<.52?'#fff5ce62':'#6d41162b';ctx.stroke();
  }
  for(let i=0;i<135;i++) {
    const p=guide.getPointAtLength(rand()*length);
    const x=p.x+(rand()-.5)*95,y=p.y+(rand()-.5)*94,r=.4+rand()**3*2.7;
    wash(x,y,r*3.1,r*2.9,'#773c173a');
    ctx.fillStyle='#82442242';ctx.beginPath();ctx.ellipse(x,y,r,r*.74,rand()*PI,0,2*PI);ctx.fill();
  }
  stroke(track(3,.9),'#ffedbd83',1.65);
  stroke(track(8,.74),'#7c3d278c',1.4);
  ctx.setLineDash([6.7,6,9,6.6]);
  stroke(track(15,.83),'#85422dce',2.2);
  ctx.setLineDash([]);
  ctx.restore();
  stroke(cut,'#74401ee5',1.85);
}
