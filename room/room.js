(() => {
  'use strict';
  const picture = document.getElementById('december');
  const screen = document.querySelector('canvas');
  const ctx = screen.getContext('2d');
  const W = 1672, H = 941;
  const LOOP = 180, TAU = Math.PI * 2;
  const {min, max, sin, cos, floor, round, abs} = Math;
  const clamp = x => min(1,max(0,x));
  const wrap = x => x-floor(x);
  const smooth = x => x*x*(3-2*x);
  const tv = createTelevision(new URLSearchParams(location.search).get('tv'));
  const trees = createPines();

  let seed = 0xdec312;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (lo,hi) => lo+random()*(hi-lo);
  const int = (lo,hi) => floor(between(lo,hi+1));
  const params = new URLSearchParams(location.search);
  function option(name,lo,hi) {
    const raw = params.get(name);
    return raw && Number.isFinite(+raw) ? max(lo,min(hi,+raw)) : 1;
  }
  const brightness = option('brightness',.35,1.3);
  const density = option('snow',0,2);
  if (brightness !== 1) document.body.style.filter = 'brightness('+brightness+')';

  function buffer(w,h) {
    const c = document.createElement('canvas');
    c.width=w;
    c.height=h;
    return c;
  }

  // Cache the optical falloff of each kind of light and snow crystal.
  function spot(rgb,stops,n=80) {
    const c = buffer(n,n);
    const g = c.getContext('2d'), r = n/2;
    const gradient = g.createRadialGradient(r,r,0,r,r,r);
    for (const [pos,a] of stops) gradient.addColorStop(pos,'rgba('+rgb+','+a+')');
    g.fillStyle=gradient;
    g.fillRect(0,0,n,n);
    return c;
  }
  const halo = [[0,1],[.12,.78],[.32,.42],[.61,.12],[1,0]];
  const gold = spot('255,182,89',halo);
  const amber = spot('255,111,35',halo);
  const ice = spot('179,216,255',[[0,1],[.12,.63],[.28,.25],[.6,.059],[1,0]]);
  const fleck = spot('240,247,255',[[0,1],[.34,.96],[.58,.65],[.78,.19],[1,0]],32);
  const flake = spot('231,241,255',[[0,1],[.21,.93],[.44,.61],[.72,.23],[1,0]],32);
  const blur = spot('221,234,255',[[0,.96],[.36,.71],[.68,.22],[1,0]],48);

  function paint(sprite,x,y,rx,ry,opacity) {
    if (opacity < .004) return;
    ctx.globalAlpha=min(1,opacity);
    ctx.drawImage(sprite,x-rx,y-ry,rx*2,ry*2);
  }
  function glint(sprite,x,y,r,a) {
    if (a < .008) return;
    paint(sprite,x,y,r*1.35,r*1.35,a*.75);
    paint(sprite,x,y,r*1.25,1.45,a*.93);
    paint(sprite,x,y,1.35,r*1.7,a);
    paint(fleck,x,y,1.7,1.7,a*.92);
  }

  // Match each pane of the wooden window. Keep snow behind both vent
  // windows, the handles, the indoor fir, the aerial, and the tangerines.
  const glass = new Path2D(
    'M481 37 H1183 V753 L1142 775 1121 749 1093 759 1095 778 H526 '+
    'L524 755 498 769 481 776 Z '+
    'M277 55 H398 V185 H276 Z M1274 55 H1393 V185 H1274 Z '+
    'M1255 249 H1394 V411 L1255 418 Z '+
    'M309 249 H411 V559 L401 566 375 554 349 539 385 532 353 517 '+
    'Q380 459 330 433 L326 410 373 402 363 385 305 378 306 354 '+
    'Q334 320 283 292 L281 268 Z M394 609 L411 604 411 622 Z'
  );
  // Smooth gusts. Their signed distances sum to zero. Integrating a raised
  // cosine gives the snow's displacement, its derivative drives the branches.
  const gusts = [
    [5,8,105],[24,9,-135],[43,7,90],[54,6,-76],[81,10,153],
    [99,8,-112],[121,7,82],[138,8,-117],[155,7,102],[168,8,-92]
  ];
  function weather(sec) {
    const angle = TAU*sec/LOOP;
    let x = 20*sin(angle*6)+8*sin(angle*13+.52);
    let wind = .073*cos(angle*6)+.06*cos(angle*13+.52);
    for (const [start,duration,travel] of gusts) {
      if (sec < start) break;
      if (sec >= start+duration) {
        x+=travel;
        continue;
      }
      const u=(sec-start)/duration;
      x += travel*(u-sin(TAU*u)/TAU);
      wind += travel/duration*(1-cos(TAU*u))/34;
    }
    return {x,wind};
  }

  const distant = [], near = [];
  function layer(out,count,sprite,r0,r1,a0,a1,fall0,fall1,depth) {
    // All trajectories complete a whole number of descents, with vertical
    // wrap outside the glass. The larger flakes are closest to the window.
    for (let i=0;i<round(count*density);i++) {
      out.push({sprite,x:between(20,1632),y:random(),z:depth*between(.85,1.12),
        r:between(r0,r1),alpha:between(a0,a1),falls:int(fall0,fall1),
        flutter:int(16,30),roll:int(31,67),p:TAU*random(),q:TAU*random()});
    }
  }
  layer(distant,465,fleck,1.1,2.1,.29,.61,3,5,.41);
  layer(distant,259,fleck,1.85,3.38,.42,.76,5,8,.66);
  layer(near,133,flake,2.9,4.35,.5,.89,7,10,.91);
  layer(near,59,flake,4.1,6.45,.38,.76,9,13,1.19);
  layer(near,20,blur,7.3,12.5,.18,.4,10,14,1.54);

  function snow(layer,f,t,air) {
    for (const s of layer) {
      const sway = t*s.flutter+s.p, roll = cos(s.roll*t+s.q);
      const y = wrap(f*s.falls+s.y+.006*sin(sway+s.q))*788+12;
      const x = s.x+s.z*(air.x+13*sin(sway)+4*cos(2*sway+s.q)+1.2*roll);
      if (x < 255 || x > 1411 || y < 16 || y > 794) continue;
      const r = s.r*(1+.075*roll);
      paint(s.sprite,x,y,r*(.91+.127*roll),r,s.alpha*(.9+.1*sin(sway*2+s.q)));
    }
  }

  // Sample the painted fern crystals once. Their individual translucent
  // silhouettes sit in front of the passing snow and catch moving moonlight.
  const corners = [
    {x:481,y:37,w:268,h:214,rx:260,ry:220,left:true,top:true},
    {x:885,y:37,w:298,h:182,rx:286,ry:200,left:false,top:true},
    {x:481,y:571,w:365,h:207,rx:424,ry:213,left:true,top:false},
    {x:824,y:561,w:359,h:217,rx:433,ry:230,left:false,top:false},
    {x:275,y:54,w:124,h:133,rx:131,ry:130,left:true,top:true},
    {x:1274,y:54,w:120,h:133,rx:130,ry:125,left:false,top:true},
    {x:1254,y:247,w:142,h:168,rx:135,ry:163,left:false,top:false}
  ];
  const mist = buffer(W,782);
  const gleams = [];
  function frostLayer() {
    const fog = mist.getContext('2d');
    const cloud = spot('173,203,249',[[0,.95],[.42,.58],[.72,.24],[1,0]]);
    // Broken patches of condensation, only at the cold edges of the glass.
    for(const c of corners) {
      const {x,y,w,h,top,left,rx,ry} = c;
      const pane = buffer(w,h);
      const g = pane.getContext('2d',{willReadFrequently:true});
      g.drawImage(picture,x,y,w,h,0,0,w,h);
      const iceMask = buffer(w,h);
      const mg = iceMask.getContext('2d');
      const points = [];
      try {
        const original = g.getImageData(0,0,w,h);
        const sheen = mg.createImageData(w,h);
        const src = original.data, dest = sheen.data;
        for(let j=0,k=0;j<h;j++) {
          const v = (top ? j : h-j)/ry;
          for(let i=0;i<w;i++,k+=4) {
            const u = (left ? i : w-i)/rx;
            const falloff=clamp((1.11-u*.77-v)*5);
            const bright = clamp((src[k]-(top?93:139))/61);
            const mask = falloff*bright*clamp((src[k+1]-74)/64);
            src[k+3]=255*mask;
            dest[k]=153;
            dest[k+1]=204;
            dest[k+2]=255;
            dest[k+3]=255*mask;
            if (mask>.58 && i>4 && j>3 && j<h-6 && i<w-5) points.push([x+i,y+j]);
          }
        }
        g.putImageData(original,0,0);
        mg.putImageData(sheen,0,0);
        c.pane=pane;
        c.sheen=iceMask;
        c.light=buffer(w,h);
        c.g=c.light.getContext('2d');
      } catch (e) {
        // A file:// checkout may not allow canvas pixel reads. The standalone
        // HTML embeds the illustration, so all effects work offline too.
        if (e.name !== 'SecurityError') throw e;
      }
      for(let i=0;i<(w>200?32:10);i++) {
        const u=1-Math.sqrt(random()),v=random()*(1-u*.86);
        const bx=x+(left?u:1-u)*w;
        const by=y+(top?v:1-v)*h;
        const r=between(26,118);
        fog.globalAlpha=between(.013,.079);
        fog.drawImage(cloud,bx-r,by-r*.8,r*2,r*1.6);
      }
      for(let i=0;i<(w>200?130:34);i++) {
        const u=1-Math.sqrt(random()), v=random()*(1-u*.94);
        const px=x+(left?u:1-u)*w;
        const py=y+(top?v:1-v)*h;
        const radius=between(.48,1.73);
        fog.globalAlpha=between(.04,.18);
        fog.fillStyle='#213258';
        fog.beginPath();
        fog.ellipse(px,py,radius,radius*1.25,0,0,TAU);
        fog.fill();
        fog.fillStyle='#d3eaff';
        fog.beginPath();
        fog.arc(px+.19*radius,py+.5*radius,.6*radius,0,TAU);
        fog.fill();
      }
      // Anchor every specular flash to a small bright outcrop on a fern.
      for(let i=0;i<560 && points.length && (c.count||0)<(w>200?30:9);i++) {
        const [px,py]=points[int(0,points.length-1)];
        if (gleams.some(s=>(s.x-px)**2+(s.y-py)**2<14*14)) continue;
        gleams.push({x:px,y:py,r:between(3.2,12),speed:int(9,24),p:random()*TAU});
        c.count=(c.count||0)+1;
      }
      c.speed=int(8,13);
      c.p=random()*TAU;
    }
  }

  function frost(t) {
    ctx.globalAlpha=.88+.08*cos(t*4);
    ctx.drawImage(mist,0,0);
    for(const {x,y,w,h,pane,light,sheen,g,speed,p} of corners) {
      if (!pane) continue;
      ctx.globalAlpha=.91;
      ctx.drawImage(pane,x,y);
      const sweep = w*(.45+.57*sin(t*speed+p));
      const shine = g.createLinearGradient(sweep-w*.30,h*.32,sweep+w*.30,h*.76);
      shine.addColorStop(0,'rgba(255,255,255,0)');
      shine.addColorStop(.51,'rgba(255,255,255,.41)');
      shine.addColorStop(1,'rgba(255,255,255,0)');
      g.globalCompositeOperation='copy';
      g.drawImage(sheen,0,0);
      g.globalCompositeOperation='destination-in';
      g.fillStyle=shine;
      g.fillRect(0,0,w,h);
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.84;
      ctx.drawImage(light,x,y);
      ctx.globalCompositeOperation='source-over';
    }
    ctx.globalCompositeOperation='lighter';
    for (const {x,y,r,p,speed} of gleams) {
      const a = (.5+.5*cos(t*speed+p))**15;
      glint(ice,x,y,r,a*.85);
    }
    ctx.globalCompositeOperation='source-over';
  }

  // Painted incandescent bulbs in the glass garland on the indoor spruce.
  const bulbs = [
    [209,225,12],[129,254,13],[13,361,14],[224,423,13],
    [1,516,14],[121,546,13],[345,582,13],[256,681,14],
    [12,807,14],[203,830,14],[420,917,14]
  ];
  const palette = [[255,46,74],[255,109,32],[255,194,44],[44,222,141],
    [32,195,237],[85,131,255],[206,95,232],[255,51,117]];
  const hues = Array.from({length:192},(_,i) => {
    const u=i/192*palette.length, j=floor(u), f=smooth(u-j);
    const rgb = palette[j].map((v,k)=>round(v+(palette[(j+1)%palette.length][k]-v)*f));
    return {
      light:spot(rgb,halo,96),
      tint:spot(rgb,[[0,.19],[.24,.47],[.38,.94],[.49,.89],[.54,.58],[.72,.14],[1,0]],80),
      core:spot(rgb.map(v=>round(152+.398*v)),[[0,1],[.29,.96],[.55,.65],[.74,.23],[1,0]],48)
    };
  });

  function garland(t) {
    const wave = .48*sin(t*8+.47*sin(3*t));
    for (let i=0;i<bulbs.length;i++) {
      const [x,y,r] = bulbs[i];
      const position = i*.191+wave+.11*sin(t*6-.57*i);
      const color=hues[floor(wrap(position)*hues.length)];
      const a=.5+.5*cos(TAU*(wave*1.21-i*.219)+.7*sin(t*15+i));
      const level=.43+.53*a+.04*cos(27*t+i);
      ctx.globalCompositeOperation='source-over';
      paint(color.tint,x,y,1.97*r,2.02*r,.96);
      paint(color.core,x-.7,y-.7,.86*r,.83*r,.22+.38*level);
      ctx.globalCompositeOperation='lighter';
      paint(color.light,x,y,4.4*r,4.5*r,.043+.27*level);
      paint(color.core,x-.4,y-.6,.71*r,.71*r,.10+.48*level);
      paint(fleck,x+r*.39,y-r*.56,.23*r,.2*r,.44+.16*level);
      if (i===6 || i===10) paint(color.light,488,811,67,22,.097*level);
    }
    const star = .5+.5*cos(t*16+.42*sin(t*4));
    paint(amber,180,79,91,92,.23+.24*star);
    glint(gold,180,79,26,.36+.48*star);
    for(const [x,y,n] of [[152,372,16],[45,587,14],[175,563,12],[336,471,11],
      [269,320,11],[214,587,17],[294,768,15],[339,795,12],[158,198,12],
      [101,285,12],[265,440,13],[78,425,14],[212,487,15],[265,848,11],
      [189,888,12],[80,774,13],[148,788,16],[215,697,17],[300,630,18]]) {
      glint(gold,x,y,13,(.5+.5*sin(n*t+x))**13*.77);
    }
    ctx.globalCompositeOperation='source-over';
  }

  // The courtyard flats light up independently. Some windows stay warm all night.
  const flats=[
    [578,502,18,19,12,25],[654,502,17,20,43,33],[542,539,20,21,26,22],
    [654,539,18,20,6,26],[578,577,19,20,47,19],[865,488,12,12,8,18],
    [818,488,13,13,34,25],[982,547,27,24,52,21],[1037,436,29,28,26,31]
  ];
  const nights=[];
  function prepareFlats() {
    for (const [x,y,w,h,offset,duration] of flats) {
      const dark = buffer(w,h);
      const g = dark.getContext('2d',{willReadFrequently:true});
      g.drawImage(picture,x,y,w,h,0,0,w,h);
      try {
        const pixels=g.getImageData(0,0,w,h);
        const d=pixels.data;
        for(let i=0;i<d.length;i+=4) {
          const r=d[i],v=d[i+1],b=d[i+2];
          d[i+3]=255*clamp((r-b+26)/48)*clamp((r-52)/39);
          d[i]=19+.094*r;
          d[i+1]=34+.137*v;
          d[i+2]=68+.19*v;
        }
        g.putImageData(pixels,0,0);
      } catch (e) {
        if(e.name!=='SecurityError') throw e;
        g.fillStyle='rgba(25,41,74,.91)';
        g.fillRect(0,0,w,h);
      }
      const times = [0,60,120].map((start,i)=>[start+offset+sin(i*7+x)*7,duration+5*cos(i*3+y)]);
      nights.push({x,y,w,h,dark,times});
    }
  }

  function courtyard(seconds,t) {
    for(const {x,y,w,h,dark,times} of nights) {
      let amount=0;
      for(const [begin,duration] of times) {
        const elapsed=(seconds-begin+LOOP*2)%LOOP;
        amount=max(amount,smooth(clamp(min(elapsed,duration-elapsed)/3.2)));
      }
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=amount;
      ctx.drawImage(dark,x,y);
      ctx.globalCompositeOperation='lighter';
      paint(gold,x+w/2,y+h/2,w*1.74,h*1.68,.22*(1-amount));
    }
    for (const [x,y] of [[869,443],[699,441],[723,435],[850,447],[640,440],[665,443],[1051,559]]) {
      const glow=.5+.5*sin(t*(4+x%8)+y);
      paint(gold,x,y,11,8,.13+glow*.19);
      paint(gold,x,y,2,2,glow*.51);
    }
    paint(ice,726,161,75,73,.16+.04*sin(8*t));
    ctx.globalCompositeOperation='source-over';
  }

  // The rounded glass, cabinet and scene are all in the painting's coordinates.
  const tube = new Path2D(
    'M1261 475 C1271 452 1458 438 1535 458 '+
    'C1549 462 1558 494 1555 590 Q1557 686 1539 696 '+
    'C1517 713 1291 713 1265 695 C1242 681 1240 512 1261 475 Z'
  );
  const broadcast=buffer(320,240);
  const channel=broadcast.getContext('2d');
  function television(elapsed,t) {
    const power=tv(channel,elapsed);
    if (!power) return;
    ctx.save();
    ctx.clip(tube);
    ctx.globalAlpha=.88*power;
    ctx.drawImage(broadcast,1243,446,315,265);
    // Keep the room's reflections in the dark glass.
    ctx.globalCompositeOperation='lighter';
    paint(ice,1273,512,17,66,.31*power);
    paint(ice,1290,513,10,57,.1*power);
    paint(gold,1516,484,20,31,.18*power);
    paint(gold,1527,478,8,28,.12*power);
    ctx.restore();
    ctx.globalCompositeOperation='lighter';
    const flicker=.54+.14*sin(113*t)+.18*sin(197*t)+.06*cos(t*521);
    paint(ice,1408,554,242,199,(.065+.035*flicker)*power);
    paint(amber,1627,713,6,6,.38*power);
    ctx.globalCompositeOperation='source-over';
  }

  function fit() {
    const ratio=min(devicePixelRatio||1,2,3840/innerWidth,2160/innerHeight);
    screen.width=max(1,round(innerWidth*ratio));
    screen.height=max(1,round(innerHeight*ratio));
    const scale=max(screen.width/W,screen.height/H);
    ctx.setTransform(scale,0,0,scale,(screen.width-W*scale)/2,(screen.height-H*scale)/2);
  }

  let start;
  function frame(now) {
    if (start===undefined) start=now;
    const elapsed=((now-start)%1800000)/1000;
    const seconds=elapsed%LOOP;
    const f=seconds/LOOP, t=f*TAU;
    ctx.globalAlpha=1;
    ctx.drawImage(picture,0,0,W,H);
    ctx.save();
    ctx.clip(glass);
    courtyard(seconds,t);
    const air=weather(seconds);
    snow(distant,f,t,air);
    ctx.globalAlpha=1;
    trees(ctx,seconds,weather(seconds-.44).wind);
    snow(near,f,t,air);
    frost(t);
    ctx.restore();
    garland(t);
    television(elapsed,t);
    requestAnimationFrame(frame);
  }

  function ready() {
    fit();
    frostLayer();
    prepareFlats();
    window.addEventListener('resize',fit);
    requestAnimationFrame(frame);
  }
  if(picture.complete && picture.naturalWidth) ready();
  else picture.addEventListener('load',ready,{once:true});
})();
