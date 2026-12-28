// Fissures, beads of brine and two intermittent leaks, in 480 × 640 jar units.
function createCracks(rig) {
  const svg=rig.pendulum;
  const {min, max, sin, cos, PI} = Math;
  const unit = n => min(1,max(0,n));
  const ease = n => {const a=unit(n); return a*a*(3-2*a);};
  function node(parent,name,values={}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',name);
    for (const [k,v] of Object.entries(values)) el.setAttribute(k,v);
    parent.appendChild(el);
    return el;
  }
  const overlay = node(svg,'g',{id:'fractures','pointer-events':'none',
    visibility:'hidden','stroke-linejoin':'round','stroke-linecap':'round'});
  const cracks = node(overlay,'g');
  const wet = node(overlay,'g');
  const drips=node(rig.ground,'g',{'pointer-events':'none',display:'none'});
  const defs = node(overlay,'defs');
  defs.innerHTML = `
    <radialGradient id="seep" cx=".28" cy=".2" r=".82">
      <stop stop-color="#fcffa8"/><stop offset=".31" stop-color="#dce652"/>
      <stop offset=".8" stop-color="#94a425"/><stop offset="1" stop-color="#e6e95c"/>
    </radialGradient>
    <linearGradient id="pool" x1="0" x2=".12" y1="0" y2="1">
      <stop stop-color="#72851d"/><stop offset=".45" stop-color="#aabd26"/>
      <stop offset=".79" stop-color="#e7ed5b"/><stop offset="1" stop-color="#88943a"/>
    </linearGradient>
    <g id="brineDrop">
      <path d="M0-12 C-2-7-7-2-7 2 A7 7 0 1 0 7 2 C7-2 2-7 0-12Z"
        fill="url(#seep)" fill-opacity=".92" stroke="#424c17" stroke-width="1.6"/>
      <path d="M-1-5 Q-5 0-4 3 M1 6 L3 5" fill="none" stroke="#fffedf" stroke-width="2.2"/>
    </g>`;

  // A fracture has a dark recessed edge, a bright bevel, and finer branches
  // which grow outwards only after the parent fissure has reached the fork.
  const strokes=[];
  function fissure(start,delay,width,paths) {
    const group=node(cracks,'g',{fill:'none','stroke-dasharray':'1 1'});
    const lines=paths.map(d=>'M'+(start || '')+' '+d);
    for (const [color,weight,offset,opacity] of [
      ['#102e2a',1.8,0,.87],['#f5fff3',.82,-.28,.97]
    ]) {
      const face=node(group,'g',{stroke:color,'stroke-width':width*weight,
        opacity,transform:'translate('+offset+' '+offset+')'});
      for (const d of lines) node(face,'path',{d,pathLength:1});
    }
    strokes.push({group,delay});
  }
  fissure('56 432',0,2.4,[
    '68 411 66 397 81 373 82 361 103 333',
    '86 427 102 413 136 412 153 400 180 399 202 383',
    '73 452 88 455 106 482 105 499 137 541 141 556',
    '51 457 56 471 43 487 39 523',
    '41 422 39 412',
    '49 441 38 448'
  ]);
  fissure('',.10,1.35,[
    '66 397 59 388 64 358 48 335 51 318 39 284',
    '81 373 109 367 122 355 152 348',
    '102 413 119 429 134 430 168 461 178 479 210 493',
    '88 455 85 466 70 477 71 504 65 534',
    '105 499 90 511 94 533 84 551',
    '153 400 161 382 171 378 178 363',
    '68 411 83 417 86 427 91 442 73 452 51 457',
    '41 422 55 411 68 411',
    '49 441 57 442 71 436 86 427'
  ]);
  fissure('414 203',.15,2.15,[
    '396 193 378 195 343 174 325 177 277 162',
    '396 222 403 238 397 270 409 295 402 328 408 358',
    '422 185 417 161',
    '428 214 440 222',
    '437 195'
  ]);
  fissure('',.22,1.25,[
    '378 195 349 199 321 186 301 187',
    '396 193 394 180 368 162',
    '403 238 416 254 419 275 439 299',
    '402 328 390 346 372 352',
    '396 222 410 220 419 227 428 214 430 199 422 185 407 181 396 193',
    '414 203 408 182 396 158',
    '419 227 437 241'
  ]);
  fissure('372 550',.29,1.95,[
    '355 536 336 536 302 515 276 518 258 505 233 503',
    '392 528 411 525 426 503 441 494',
    '340 568 334 584 310 601 299 616',
    '389 568 404 567 428 592',
    '371 533 360 517 355 488 340 471 337 450'
  ]);
  fissure('',.40,1.12,[
    '336 536 320 554 304 556 272 578 246 581',
    '355 488 371 466 362 433 364 413',
    '411 525 417 538 431 549 441 572',
    '340 568 354 581 357 602 372 616',
    '389 568 393 553 385 542 371 533 355 536 353 561'
  ]);
  const chips=node(cracks,'g',{fill:'#deffea',stroke:'#214443','stroke-width':1});
  for(const [x,y,a] of [[56,432,0],[414,203,104],[372,550,238]]) {
    const piece=node(chips,'g',{transform:'translate('+x+' '+y+') rotate('+a+')'});
    node(piece,'path',{d:'M-5-3 L3-8 8-1 3 6-4 5Z',opacity:.8});
    node(piece,'path',{d:'M-4-3 L1 0 8-1 3 6 1 0Z',fill:'#32625a'});
    node(piece,'path',{d:'M-3-3L3-6 2-2Z M5 10L10 6 8 12Z',fill:'#fff',stroke:'none'});
  }
  const leaks=[];
  function leak(x,y,sign,trail,delay,period) {
    const stream=node(wet,'g',{fill:'none','stroke-dasharray':'1 1'});
    for (const [stroke,size,dx] of [['#455119',7,0],['#baca36',4.7,0],['#fffaba',1.5,-1]]) {
      node(stream,'path',{d:trail,pathLength:1,stroke,'stroke-width':size,
        transform:'translate('+dx+' 0)'});
    }
    const drop=node(wet,'use',{href:'#brineDrop'});
    const falling=node(drips,'use',{href:'#brineDrop'});
    const puddle=node(drips,'g',{opacity:.9});
    node(puddle,'path',{d:'M-19 0 Q-18-6-4-6 Q4-10 20-6 Q34-4 59-5 C78-5 92 3 75 4 '+
      'Q55 6 47 8 Q31 11 22 7 Q-18 9-19 0Z',fill:'url(#pool)',stroke:'#3d4d1f','stroke-width':1.9});
    node(puddle,'path',{d:'M-12 0 Q-8-4 4-4 M9-4 L14-3 M29 5 Q42 6 53 2 M67 1 L71 1',
      stroke:'#ffffcc','stroke-width':2.4,fill:'none'});
    const splash=node(drips,'g',{fill:'#e6ef6b',stroke:'#475522','stroke-width':1.1});
    node(splash,'ellipse',{rx:10,ry:3,fill:'none',stroke:'#fffee0','stroke-width':2.8});
    for (const [dx,dy] of [[-9,-12],[4,-17],[13,-7]]) node(splash,'circle',{r:2.4,cx:dx,cy:dy});
    leaks.push({x,y,sign,stream,drop,falling,puddle,splash,delay,period});
  }
  leak(32,506,1,'M56 433 L49 441 Q34 442 35 454 C34 475 31 477 32 506',0,3.55);
  leak(449,354,-1,'M414 203 L429 215 Q445 217 444 229 C442 248 450 250 446 274 S450 313 449 354',.62,4.35);
  const beads = [[90,455,28],[119,432,13],[396,237,42],[356,537,27],[405,568,22],[433,227,61]].map(
    ([x,y,h],i)=>({x,y,h,i,el:node(wet,'use',{href:'#brineDrop'})}));
  function place(el,x,y,sx,sy=sx) {
    el.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')');
  }
  let visible=false, complete=false;
  return function updateCracks(stage,ageSeconds,nowSeconds) {
    const show=stage===1||stage===2;
    if(show!==visible) overlay.setAttribute('visibility',show?'visible':'hidden');
    visible=show;
    drips.setAttribute('display',stage===2?'inline':'none');
    if(!show){complete=false;return;}
    const age=stage===1?ageSeconds:10;
    if(age<1 || !complete) {
      for(const {group,delay} of strokes)
        group.setAttribute('stroke-dashoffset',1-ease((age-delay)/.33));
      chips.setAttribute('opacity',ease(age/.17));
      complete=age>=1;
    }
    wet.setAttribute('display',stage===2?'inline':'none');
    if(stage!==2)return;
    for(const {x,y,h,i,el} of beads) {
      const u=(nowSeconds/(4.7+i*.43)+i*.28)%1;
      const size=(.32+.14*(i%3))*sin(PI*u)**.52*ease(ageSeconds/.68);
      place(el,x+sin(u*6+i),y+h*u*u,size,size*1.07);
    }
    for(const leak of leaks) {
      const {x,y,sign,stream,drop,falling,puddle,splash,delay,period}=leak;
      const t=max(0,ageSeconds-delay);
      stream.setAttribute('stroke-dashoffset',1-ease(t/1.05));
      const time=max(0,t-1.05);
      const fallTime=Math.sqrt((615-y+rig.gap)/925);
      const fill=max(1.35,period-fallTime-.35);
      const cycle=time%(fill+fallTime+.35);
      const size=ease(min(1,cycle/fill))*1.07;
      const released=cycle>=fill;
      if(!released||!leak.start)leak.start=rig.point(x,y+6);
      const start=leak.start;
      const v=unit((cycle-fill)/fallTime);
      place(drop,x,y+size*5,released?.22:.22+.7*size,released?.22:.23+.96*size);
      place(falling,start.x-sign*3*v,start.y+(615-start.y)*v*v,released&&v<1?.85:0,1.04+.22*v);
      const spread=ease((time-fill-fallTime+.05)/1.35);
      place(puddle,x+sign*3,615,sign*spread,spread);
      const wave=unit((cycle-fill-fallTime)/.35);
      place(splash,start.x-sign*3,615,sign*(.55+wave),sin(wave*PI));
      splash.setAttribute('opacity',sin(wave*PI));
    }
  };
}
