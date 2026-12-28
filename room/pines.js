// Render each bough once. In the breeze, its root follows the bending trunk
// while the outer twigs oscillate on a shorter period.
function createPines() {
  const {sin, cos, abs, min, max, PI} = Math;
  const tau = 2*PI;
  let seed = 120624;
  function rand(a=0,b=1) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return a+(b-a)*seed/4294967296;
  }
  function surface(w,h) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(2*w);
    c.height = Math.ceil(2*h);
    const g = c.getContext('2d');
    g.scale(2,2);
    return g;
  }
  function curve(g,colour,x,y,dx,dy,width,bend=0,tip=.12) {
    g.fillStyle = colour;
    g.beginPath();
    const d = Math.hypot(dx,dy) || 1;
    const tx = -dy*width/(2*d), ty = dx*width/(2*d);
    g.moveTo(x-tx,y-ty);
    g.quadraticCurveTo(x+.58*dx-tx, y+.38*dy-ty+bend, x+dx-tx*tip, y+dy-ty*tip);
    g.lineTo(x+dx+tx*tip,y+dy+ty*tip);
    g.quadraticCurveTo(x+.58*dx+tx,y+.38*dy+ty+bend, x+tx,y+ty);
    g.fill();
  }

  function bough(length,azimuth,level,lightSide) {
    const u = cos(azimuth), z = sin(azimuth);
    const slope = .16 + level*.32 + rand(-.22,.19) + z*.16;
    const reach = 8+length*.38;
    const ox = reach+max(0,-length*u), oy=length*.26+5;
    const g=surface(abs(length*u)+2*reach,oy+length*(max(0,slope)+.63)+9);
    g.translate(ox,oy);
    const tuft = min(11, .8+length*.17);
    const snow = rand(.36,1.03);
    const dark = z<-.18 || rand() < .15;
    const lit = u*lightSide+rand(-.35,.35) > .05;
    const shadow = dark ? '#212c54' : '#17203d';
    const leaf = dark ? '#283568' : '#222d54';
    const blue = dark ? '#354883' : '#324579';
    const cap = g.createLinearGradient(0,-tuft,0,length*max(.22,slope)+tuft*1.5);
    cap.addColorStop(0,dark ? '#334279' : lit ? '#5d72b6' : '#495993');
    cap.addColorStop(1,dark ? '#273564' : lit ? '#374e86' : '#2c3d6c');
    const rim = dark ? '#485d94' : lit ? '#8495d0' : '#5369ab';
    const side = rand(-.92,1);
    const arch = rand(-.35,.25);
    const xy = s => [
      u*length*s + side*tuft*sin(PI*s),
      length*s*(slope+arch*(1-s))
    ];
    const twigs = [];
    for(let i=0, n=Math.ceil(4+length*.19);i<n;i++) {
      const s = .04+.95*(i+rand(-.18,.18))/n;
      const [x,y] = xy(s);
      const k = tuft*(1-.37*s)*rand(.66,1.38);
      const dx = (u*rand(.17,1.6) + z*(i%2 ? 1 : -1)*rand(.7,1.7))*k;
      const dy = (rand(.6,2.4)+level*.58)*k;
      twigs.push({x,y,dx,dy,k});
    }

    // Drooping sprays and cool reflected light under the snow.
    curve(g,shadow,0,0,length*u,length*slope,tuft*1.55,length*arch*.5);
    for(const {x,y,dx,dy,k} of twigs) {
      curve(g,shadow,x,y,dx,dy,k*1.43);
      for(let j=0;j<12;j++) {
        const f = rand(.05,.95);
        const c = rand()>.7 ? blue : rand()>.52 ? leaf : shadow;
        curve(g,c,x+dx*f,y+dy*f*f,dx*.32+rand(-.5,.5)*k,
          k*rand(.45,1.3),k*rand(.12,.48));
      }
    }
    for(const {x,y,dx,dy,k} of twigs) {
      const b = snow*rand(.48,1);
      curve(g,blue,x,y,dx*.91,dy*b,k*1.02,-k*.18);
      curve(g,cap,x,y-k*.16,dx*.8,dy*b*.81,k*.87,-k*.23,.26);
      if (rand()<.68)
        curve(g,rim,x,y-k*.39,dx*.7,dy*b*.51,k*rand(.12,.32),-k*.17);
    }
    for(let i=0;i<twigs.length;i++) {
      const {x,y,k}=twigs[i];
      const next = twigs[i+1] || {x:length*u,y:length*slope};
      const dx=next.x-x,dy=next.y-y;
      curve(g,cap,x-dx*.4,y-dy*.4-k*.14,dx*1.8,dy*1.8,k*.92,-k*.24,.69);
      if (level < .28 || (lit && i>twigs.length*.54)) {
        const bright = level<.16 ? '#aab4e9' : '#8295cfce';
        curve(g,bright,x,y-k*.51,dx*1.45,dy*1.45,k*.27+.56,-k*.22,.28);
      }
      if (rand()<.52) {
        curve(g,rim,x,y-k*.51,dx*1.08,dy*1.18,k*.18,-k*.12,.34);
        curve(g,'#bac0df73',x,y-k*.46,dx*.76,dy*.87,.65,-k*.15);
      }
    }
    // Soften the fine needles behind the misted glass once at startup.
    const pane = surface(g.canvas.width/2,g.canvas.height/2);
    pane.filter = 'blur(.94px)';
    pane.drawImage(g.canvas,0,0,g.canvas.width/2,g.canvas.height/2);
    return {image:pane.canvas,ox,oy,z,phase:rand(0,tau),speed:Math.floor(rand(35,57))};
  }

  function pine(x,y,height,lightSide,seedPhase) {
    const limbs = [];
    const depth = height/360;
    for(let level=.018;level<.93;level+=rand(.027,.056)*min(1,.58+level*3)) {
      const azimuth = rand(0,tau);
      const count = level < .09 ? 3 : 6;
      for(let j=0;j<count;j++) {
        const a = azimuth + tau*j/count + rand(-.25,.25);
        const at = level+rand(-.023,.023)*min(1,level*10);
        const len = height*(.007+.25*at**.78)*rand(.58,1.13);
        const spray = bough(len,a,at,lightSide);
        limbs.push({...spray,at,order:spray.z-.45*at});
      }
    }
    limbs.sort((a,b)=>a.order-b.order);
    const out=surface(224,height+40);
    const grad=out.createLinearGradient(0,height-50,0,height+10);
    grad.addColorStop(0,'#000');
    grad.addColorStop(.56,'#000b');
    grad.addColorStop(1,'#0000');
    return function draw(ctx,time,wind) {
      const g = out;
      g.clearRect(0,0,224,height+40);
      g.save();
      g.translate(112,12);
      const bend = wind*height*.032 + sin(time*21+seedPhase)*1.12 + .49*sin(time*38);
      const sway = t => bend*(1-t)**1.92+sin(t*9+seedPhase)*.75;
      const meander = .02*wind+.006*sin(29*time+seedPhase);
      for(let i=1;i<=29;i++) {
        const a=i/30, b=(i-1)/30;
        const col=i<3?'#7b8ab7':'#162241';
        curve(g,col,sway(b),b*height,sway(a)-sway(b),height/30+1,.89+6*a,0,.98);
      }
      for(const {image,ox,oy,at,speed,phase} of limbs) {
        const gust = .017*sin(time*speed+phase)*(.37+abs(wind));
        g.save();
        g.translate(sway(at),at*height);
        g.rotate(meander*(1.9-at)+gust);
        g.drawImage(image,-ox,-oy,image.width/2,image.height/2);
        g.restore();
      }
      g.restore();
      g.save();
      g.globalCompositeOperation='destination-in';
      g.fillStyle=grad;
      g.fillRect(0,0,224,height+40);
      g.restore();
      ctx.globalAlpha=.79+.11*depth;
      ctx.drawImage(g.canvas,x-112,y-height-12,224,height+40);
    };
  }
  const left=pine(625,788,235,1,1.1);
  const right=pine(973,791,212,-1,.3);
  return function drawPines(ctx,seconds,wind) {
    const time = (seconds%180)/180*tau;
    ctx.save();
    left(ctx,time,wind);
    right(ctx,time,wind);
    ctx.restore();
  };
}
