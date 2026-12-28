(() => {
  'use strict';

  const painting = document.getElementById('village');
  const canvas = document.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const W = 1672, H = 941;
  const LOOP = 180, TAU = Math.PI * 2;
  const { sin, cos, floor, min, max } = Math;
  const clamp = x => min(1, max(0, x));
  const ease = x => x * x * (3 - 2 * x);
  const fraction = x => x - floor(x);

  // Independent of frame rate. All periodic motion uses whole cycles per loop.
  let seed = 0xdec31;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const between = (a,b) => a + random() * (b-a);
  const integer = (a,b) => floor(between(a,b+1));
  const options = new URLSearchParams(location.search);
  function option(name, low, high) {
    const input = options.get(name);
    return input && Number.isFinite(+input) ? min(high, max(low,+input)) : 1;
  }
  const density = option('snow',0,2);
  const brightness = option('brightness',0.35,1.3);
  if (brightness !== 1) document.body.style.filter = 'brightness(' + brightness + ')';

  function buffer(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  // Cache soft light and snow sprites. Only their positions and opacities change.
  function spot(rgb, stops, size = 96) {
    const sprite = buffer(size, size);
    const g = sprite.getContext('2d');
    const r = size / 2;
    const gradient = g.createRadialGradient(r,r,0,r,r,r);
    for (const [pos,alpha] of stops) {
      gradient.addColorStop(pos, 'rgba(' + rgb + ',' + alpha + ')');
    }
    g.fillStyle = gradient;
    g.fillRect(0,0,size,size);
    return sprite;
  }
  const bloom = spot('255,150,57', [[0,1],[.14,.77],[.35,.4],[.65,.105],[1,0]]);
  const honey = spot('255,225,164', [[0,1],[.16,.85],[.35,.4],[.6,.11],[1,0]]);
  const shade = spot('28,23,46', [[0,1],[.25,.98],[.44,.85],[.65,.38],[1,0]]);
  const frost = spot('213,228,255', [[0,1],[.09,.77],[.26,.22],[.56,.055],[1,0]]);
  const crystal = spot('236,244,255', [[0,1],[.29,.94],[.52,.72],[.72,.24],[1,0]], 24);
  const soft = spot('229,237,255', [[0,1],[.19,.9],[.46,.56],[.74,.15],[1,0]], 32);
  const blur = spot('231,238,255', [[0,.89],[.28,.73],[.72,.18],[1,0]], 48);

  function paint(sprite, x, y, rx, ry, alpha) {
    if (alpha < .004) return;
    ctx.globalAlpha = min(1,alpha);
    ctx.drawImage(sprite, x-rx, y-ry, 2*rx, 2*ry);
  }

  // Hand-registered glass areas. Intervals describe changes from the painting:
  // a lit room goes dark, while a room reflecting the sky lights up.
  const rooms = [
    {box:[1595,384,52,77], cold:true, times:[[6,32],[68,47],[139,27]]},
    {box:[1601,242,42,61], times:[[24,29],[95,44],[153,18]]},
    {box:[1346,428,39,68], times:[[48,37],[128,32]]},
    {box:[1440,403,51,75], times:[[13,19],[91,28],[161,23]]},
    {box:[1226,501,19,26]},
    {box:[1151,452,18,26]},
    {box:[1148,504,9,25], cold:true},
    {box:[1168,499,9,26], cold:true},
    {box:[1079,549,19,16]},
    {box:[1033,569,14,12]},
    {box:[1005,569,13,14]},
    {box:[977,568,15,12]},
    {box:[305,537,18,15]},
    {box:[308,557,19,14]},
    {box:[365,571,14,13]},
    {box:[348,569,11,13]}
  ];

  function prepareRoom(room) {
    const [x,y,w,h] = room.box;
    const patch = buffer(w,h);
    const g = patch.getContext('2d', {willReadFrequently:true});
    g.drawImage(painting,x,y,w,h,0,0,w,h);
    // Keep the frame, muntins, curtains and flowers from the original drawing.
    // Only the colour of the illuminated glass changes.
    try {
      const pixels = g.getImageData(0,0,w,h);
      const data = pixels.data;
      for (let i=0; i<data.length; i+=4) {
        const r=data[i], v=data[i+1], b=data[i+2];
        const py = floor(i/4/w) / h;
        if (room.cold) {
          const glass = clamp((b-r-5)/32) * clamp((b-35)/75);
          const light = clamp((b-55)/105 + py*.15);
          data[i]   = r + glass * (169 + 90*light - r);
          data[i+1] = v + glass * (77 + 126*light - v);
          data[i+2] = b + glass * (41 + 75*light - b);
        } else {
          const glass = clamp((r-b+4)/53) * clamp((r-59)/78);
          data[i]   = r + glass * (20 + .19*r - r);
          data[i+1] = v + glass * (18 + .35*v - v);
          data[i+2] = b + glass * (40 + .41*v + .1*r - b);
        }
      }
      g.putImageData(pixels,0,0);
    } catch (error) {
      // Some browsers isolate file:// images opened from a source checkout.
      if (error.name !== 'SecurityError') throw error;
      g.filter = room.cold ? 'hue-rotate(160deg) brightness(205%)' :
        'hue-rotate(185deg) brightness(48%)';
      g.drawImage(painting,x,y,w,h,0,0,w,h);
    }
    room.patch = patch;
    room.fade = between(2.6,4.8);
    if (!room.times) {
      const offset = between(0,60);
      room.times = [0,60,120].map(t => [t+offset+between(-6,6),between(14,35)]);
    }
  }

  function windows(seconds) {
    for (const {box:[x,y,w,h],patch,cold,times,fade} of rooms) {
      let amount = 0;
      for (const [start, length] of times) {
        const elapsed = (seconds-start + LOOP*2) % LOOP;
        amount = max(amount, ease(clamp(min(elapsed, length-elapsed)/fade)));
      }
      if (amount <= 0) continue;
      ctx.globalAlpha = amount;
      ctx.drawImage(patch,x,y);
      paint(cold ? bloom : shade, x+w/2,y+h/2,w*1.16,h*.96,amount*(cold ? .26 : .16));
    }
  }

  const bulbs = [];
  function garland(points, radius, dim, strength) {
    for (const [x,y] of points) {
      bulbs.push({x,y,r:radius*between(.89,1.1), dim, strength,
        phase:random()*TAU, waves:integer(20,35), drift:integer(3,8)});
    }
  }
  garland([[270,62],[313,85],[400,104],[474,86],[527,71],[620,48],[693,34],[759,13],
    [1144,33],[1227,65],[1319,85],[1398,86],[1440,79],[1569,48],[1584,35]], 9.5,.65,.56);
  garland([[86,189],[97,179],[114,174],[131,201],[165,197],[181,194],[196,227],
    [180,237],[95,258],[64,268],[93,289],[22,303],[48,306],[117,282],[123,389],
    [156,398],[180,407],[224,428],[24,412],[49,412],[73,416],[5,450],[21,481],
    [99,496],[118,511],[150,532],[175,544],[196,542],[216,535],[235,580],[260,594],
    [137,609],[49,624],[139,654],[239,690]], 5,.85,.67);
  garland([[1268,450],[1276,433],[1283,417],[1287,405],[1295,386],[1305,365],
    [1311,348],[1317,333],[1324,318],[1330,303],[1337,287],[1343,273],[1355,246],
    [1370,247],[1382,261],[1395,274],[1402,282],[1415,296],[1430,309],[1439,319],
    [1453,334],[1461,344],[1476,360],[1483,366],[1489,401],[1508,402],[1514,396],
    [1530,393],[1542,389],[1560,385],[1572,380],[1586,378],[1597,376],[1603,372],
    [1613,371],[1627,368],[1652,363],[1667,357],[1311,565],[1339,554],[1369,552],
    [1393,548],[1421,542],[1441,543],[1489,537],[1494,546],[1513,540],[1529,538],
    [1550,536],[1579,533],[1591,529],[1614,529],[1633,526],[1649,525],[1668,523]],
    3.35,.78,.62);

  const stars = [[1046,57],[991,84],[1083,129],[765,109],[548,180],[350,138],
    [834,53],[875,195],[1248,99],[1405,153],[661,154],[729,210],[963,149],
    [513,115],[414,157],[1293,167],[1108,225],[590,232],[816,167],[940,113]]
    .map(([x,y],i) => ({x,y,size:i<3 ? 1.85 : between(.7,1.48),
      phase:random()*TAU, speed:integer(11,24)}));

  // Short horizontal flecks follow the painted reflections, never the snowy shore.
  const shimmers = [];
  for (const x of [312,353,371,552,602,641,719,753,766,792,809,829,854,887,908,977,1014,1041,1089]) {
    const reach = x < 400 || x > 950 ? 64 : between(28,78);
    for(let i=0;i<9;i++) {
      const distance = random()**1.35;
      shimmers.push({x:x+between(-4,4),y:593+distance*reach,
        len:between(3,9)*(1+distance),phase:random()*TAU,waves:integer(24,50),
        opacity:between(.06,.32)*(1-distance*.58)});
    }
  }

  function lighting(t) {
    for (const bulb of bulbs) {
      const {x,y,r,dim,waves,phase,drift} = bulb;
      const slow = sin(drift*t + phase*3);
      bulb.level = .5 + .38*sin(t*waves + phase + slow) + .12*slow;
      paint(shade,x,y,r*2.35,r*2.55,dim*(1-bulb.level)**2);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const {x,y,r,strength,level} of bulbs) {
      const pulse = level*level*strength;
      paint(bloom,x,y,r*(3.25+level),r*(3.25+level),pulse*.82);
      paint(honey,x,y,r*1.6,r*1.6,pulse*.68);
    }
    for (const {x,y,phase,speed,size} of stars) {
      const a = .5 + .5*cos(speed*t+phase);
      paint(frost,x,y,6*size,6*size,a*a*.44);
      paint(crystal,x,y,1.15*size,1.15*size,.13+a*.58);
      if (size>1.3) {
        paint(frost,x,y,1.1,size*6,a**6*.55);
        paint(frost,x,y,size*5,1.1,a**6*.55);
      }
    }
    for (const {x,y,len,phase,waves,opacity} of shimmers) {
      const a = .5+.5*cos(waves*t+phase);
      paint(honey,x+1.6*sin(13*t+phase),y,len*(.5+.5*a),1.35,opacity*a*a);
    }
    const star = .5 + .5*cos(t*22 + sin(t*7));
    paint(bloom,138,99,86,86,.15+star*.22);
    paint(honey,138,99,27,27,.16+star*.42);
    paint(honey,138,99,2.1,66,star**4*.51);
    paint(honey,138,99,58,2.1,star**4*.38);
    // Quiet candlelight in the two lanterns and a few glints on the baubles.
    paint(bloom,345,790,88,103,.18+.047*sin(111*t)+.028*sin(165*t));
    paint(honey,344,793,47,51,.1+.03*sin(88*t));
    paint(bloom,1536,595,57,62,.13+.04*sin(t*75+1.2));
    for (const [x,y,n] of [[154,214,11],[182,334,13],[96,337,9],[185,475,14],[222,504,8],[100,597,12]]) {
      const a = (.5+.5*sin(n*t+x))**12;
      paint(honey,x,y,1.6,14,a*.65);
      paint(honey,x,y,12,1.6,a*.65);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // Each flake completes an integer number of falls, always wrapping out of
  // view. Depth changes size, focus, speed, and the response to the breeze.
  const snow = [];
  function layer(count, sprite, lo, hi, opacity, minFalls, maxFalls, depth) {
    for (let i=0; i<Math.round(count*density); i++) {
      const z = between(.84,1.15)*depth;
      snow.push({
        sprite, x:between(-70,W+70), y:random(), z,
        radius:between(lo,hi), opacity:between(...opacity),
        falls:integer(minFalls,maxFalls), sway:integer(13,27),
        turn:integer(34,68), phase:random()*TAU, offset:random()*TAU
      });
    }
  }
  layer(370,crystal,1.05,1.9,[.25,.56],2,4,.39);
  layer(240,crystal,1.8,3.05,[.41,.78],4,6,.68);
  layer(123,soft,2.7,4.6,[.44,.85],6,9,1);
  layer(37,soft,4.4,6.3,[.38,.7],8,11,1.38);
  layer(14,blur,7.8,14,[.12,.34],10,13,1.75);

  function snowfall(fractionOfLoop, t) {
    const wind = 35*sin(5*t)+13*sin(11*t+1.4)+7*cos(17*t);
    for (const f of snow) {
      const {z, phase, offset, sprite, radius, opacity} = f;
      const drift = t*f.sway+phase;
      const roll = sin(t*f.turn+offset);
      const height = f.y + fractionOfLoop*f.falls + .005*sin(drift+offset);
      const y = fraction(height)*(H+52)-26;
      const x = f.x+z*(wind + 15*sin(drift) + 4*sin(drift*2+offset) + 1.6*roll);
      const r = radius*(1+.072*roll);
      paint(sprite, x, y, r*(.92+.105*roll), r, opacity*(.89+.10*roll));
    }
  }

  function fit() {
    const ratio = min(devicePixelRatio || 1, 2, 3840/innerWidth, 2160/innerHeight);
    canvas.width = max(1,Math.round(innerWidth*ratio));
    canvas.height = max(1,Math.round(innerHeight*ratio));
    const scale = max(canvas.width/W,canvas.height/H);
    ctx.setTransform(scale,0,0,scale,(canvas.width-W*scale)/2,(canvas.height-H*scale)/2);
  }

  let start;
  function frame(now) {
    if (start === undefined) start = now;
    const seconds = ((now-start) % (LOOP*1000)) / 1000;
    const f = seconds/LOOP;
    ctx.globalAlpha = 1;
    ctx.drawImage(painting,0,0,W,H);
    windows(seconds);
    lighting(f*TAU);
    snowfall(f,f*TAU);
    requestAnimationFrame(frame);
  }

  function run() {
    rooms.forEach(prepareRoom);
    fit();
    window.addEventListener('resize', fit);
    requestAnimationFrame(frame);
  }
  if (painting.complete && painting.naturalWidth) run();
  else painting.addEventListener('load',run,{once:true});
})();
