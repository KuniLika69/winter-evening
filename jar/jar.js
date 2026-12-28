(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const ns='http://www.w3.org/2000/svg';
  const {min,max,sin,cos,sqrt,round,abs}=Math;
  const clamp=x=>max(0,min(1,x));
  const ease=x=>x*x*(3-2*x);
  const morph=(a,b,f)=>a+(b-a)*f;
  const fix=x=>x.toFixed(2);
  function node(parent,tag,attributes) {
    const n=document.createElementNS(ns,tag);
    for(const [key,val] of Object.entries(attributes)) n.setAttribute(key,val);
    parent.append(n);
    return n;
  }
  let seed=2027;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const bubbles=Array.from({length:24},()=>({
    node:node($('bubbles'),'circle',{r:1.75+random()*3.8,'stroke-width':1.4}),
    x:72+random()*334, speed:.07+random()*.16,phase:random()
  }));
  const splash=Array.from({length:12},(_,i)=>({
    node:node($('splash'),'ellipse',{rx:2+random()*4,ry:3+random()*4.6}),
    dx:(i%2?-1:1)*(41+random()*94),dy:42+random()*83
  }));
  const svg=document.querySelector('svg');
  const rubles=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const amountText=$('amount');
  function showAmount(current,goal) {
    const total=rubles.format(current)+' / '+rubles.format(goal)+' ₽';
    amountText.textContent=total;
    svg.setAttribute('aria-label','Сбор на NG, '+total);
    // Fit long totals and kopecks inside the inner border, even when the
    // original label is hidden and visible only on the fallen jar fragment.
    amountText.setAttribute('font-size',25);
    const width=amountText.getComputedTextLength() || total.length*12;
    if(width>248) amountText.setAttribute('font-size',Math.floor(25*240/width));
  }
  const suspension=createSuspension(svg,node);
  const cracks=createCracks(suspension);
  const burst=createBurst(suspension);
  function artwork(kind,i) {
    const variant=i%4;
    const id='art-'+kind+'-'+variant;
    if(!$(id)) node(svg.querySelector('defs'),'g',{id}).innerHTML=vegetableArt(kind,variant);
    return '#'+id;
  }
  function extras(types) {
    const out=[];
    for(const k of types) {
      // Larger contributions bring a larger portion of pickles and spices.
      const n=k==='pickle'?1:k==='tomato'?2:3;
      out.push(k,'baby','garlic','pepper','pepper');
      if(n>1) out.push('pepper','baby');
      if(n>2) out.push('garlic','pickle','pepper','pepper');
    }
    return out;
  }

  // Broad vegetables stand against the back wall. The shoulders and narrow
  // bands of glass next to the opaque label stay packed as the brine rises.
  const back=$('back');
  let recipe='';
  function prepareBack(types) {
    const hasTomato=types.some(k=>k!=='pickle'), large=types.includes('big');
    const key=types.length?String(hasTomato)+String(large):'empty';
    if(key===recipe) return;
    recipe=key;
    back.replaceChildren();
    if(!types.length) return;
    const tomato=hasTomato?'tomato':'pickle';
    const big=large?'big':tomato;
    const rows=[
      ['pickle',115,263,-10,1.8], ['pickle',189,246,14,1.77],
      [tomato,249,249,-9,1.55], ['pickle',351,258,23,1.92],
      [big,318,195,-10,1.65], ['pickle',217,191,82,1.18],
      [tomato,140,201,-15,1.19], ['pickle',83,248,14,1.49],
      ['pickle',395,238,-12,1.39], ['garlic',376,185,19,.9],
      ['garlic',180,177,-55,.81], ['pepper',104,187,0,1.03],
      ['pepper',241,174,12,.87], ['pepper',117,222,22,.86],
      ['pepper',391,280,0,.98], ['pepper',64,275,0,1.06],
      ['pickle',177,382,-60,1.91], [tomato,281,369,-2,1.48],
      ['pickle',342,392,31,1.82], [tomato,76,365,14,1.52],
      [big,405,337,-21,1.32], ['garlic',75,318,-47,.88],
      ['pepper',103,349,12,1.11], ['pepper',408,305,20,.96],
      ['pickle',118,468,14,2], ['pickle',396,463,-10,1.7],
      [big,189,476,10,1.65], ['pickle',241,467,-27,1.94],
      ['pickle',315,471,-6,1.72], ['garlic',349,431,21,1.04],
      [tomato,82,545,18,1.35], ['pickle',154,551,73,1.25],
      ['pickle',244,541,-55,1.63], [big,332,538,13,1.62]
    ];
    for (const [i,[kind,x,y,angle,size]] of rows.entries()) {
      const s=kind==='pickle' && [tomato,big].includes('pickle') ? size*.86:size;
      node(back,'use',{href:artwork(kind,i+1),
        transform:'translate('+x+' '+y+') rotate('+angle+') scale('+s+')'});
    }
    node(back,'rect',{x:50,y:148,width:382,height:466,fill:'#61720c',opacity:'.15'});
  }
  // Estimate the space needed by each item, then find its lowest stable
  // position over the bottom of the glass or the vegetables below.
  function arrange(types) {
    const sizes={pickle:1.04,baby:.66,big:1.55,tomato:.97,garlic:.96,pepper:.94};
    const area=types.reduce((sum,k)=>sum+({pickle:1.24,baby:.54,big:2.33,tomato:1,garlic:.25,pepper:.04})[k],0);
    const unit=min(1.38,5.08/sqrt(max(1,area)));
    const food=[];
    for (const [i,type] of types.entries()) {
      const kind=type==='baby'?'pickle':type;
      const cuke=kind==='pickle',spice=kind==='pepper'||kind==='garlic';
      const angle=cuke?[-22,31,9,-38,19,-16,26][i%7]:spice?sin(6.7*i)*125:sin(7.7*i)*21;
      const scale=unit*sizes[type]*(1+(cuke?.11:.055)*sin(i*4.85));
      const rx=scale*(cuke?(19+abs(angle)*.34):kind==='pepper'?6.5:kind==='garlic'?16:31.5);
      const ry=scale*(cuke?(55-abs(angle)*.16):kind==='pepper'?6.3:kind==='garlic'?18:28.5);
      const preferred=84+310*((i*.618034+.37)%1);
      let best=-Infinity, pos;
      for(let x=58+rx;x<=422-rx;x+=4) {
        let y=595-ry-14*((x-240)/168)**2;
        for(const other of food) {
          const dist=abs(x-other.x)/(rx+other.rx);
          if(dist<1) y=min(y,other.y-(ry+other.ry)*sqrt(1-dist*dist));
        }
        const score=y-abs(x-preferred)*(spice?.74:.18);
        if(score>best) {best=score;pos={x,y,rx,ry,scale,angle,kind,type};}
      }
      food.push(pos);
    }
    return food;
  }

  let stage=0,stageTime=0;
  function damage(current,goal) {
    const excess=round(current*100)-round(goal*100);
    return excess>=2000000?3:excess>=1000000?2:excess>=0?1:0;
  }
  let state=null, pieces=[], level=0, from=0, to=0, change=-10000, hit=-10000, impactX=240;
  let frame=0, lastDraw=-Infinity;
  function show(next) {
    if(!next || !Number.isFinite(next.current)|| !(next.goal>0) ||
       !Number.isFinite(next.goal) || next.current<0 || !Array.isArray(next.items)) return;
    if(next.current===0) next.items=[];
    const types=next.items.filter(k=>['pickle','tomato','big'].includes(k)).slice(-64);
    if(state && state.current===next.current && state.goal===next.goal &&
       state.items.join()===types.join()) return;
    showAmount(next.current,next.goal);
    const initial=!state;
    const now=performance.now();
    change=now;
    const rising=state && next.current>state.current && state.goal===next.goal;
    to=next.current/next.goal;
    from=initial || !rising?to:level;
    if(!rising) level=to;
    const nextStage=damage(next.current,next.goal);
    if(stage!==nextStage || initial) {
      stageTime=now+(initial?-12000:nextStage===3?1100:350);
      stage=nextStage;
    }
    prepareBack(types);
    const contents=extras(types);
    let keep=0;
    while(keep<contents.length && pieces[keep]?.end.type===contents[keep]) keep++;
    pieces.splice(keep).forEach(p=>p.group.remove());
    const layout=arrange(contents);
    for (const [i,target] of layout.entries()) {
      if(i<keep) {
        const p=pieces[i];
        p.start=p.pose||p.end; p.end=target;p.fall=false;
      } else {
        const group=node($('food'),'g',{'data-kind':target.kind});
        const art=artwork(target.kind,i);
        node(group,'use',{href:art});
        pieces.push({kind:target.kind,group,art,delay:(i-keep)%11*36,start:target,end:target,fall:Boolean(rising)});
      }
    }
    const dropping=pieces.some(p=>p.fall);
    impactX=dropping?pieces.at(-1).end.x:224+36*sin(now);
    hit=rising?now+(dropping?480:65):-10000;
    if(dropping) {
      $('cover').classList.remove('pop');
      void $('cover').getBoundingClientRect();
      $('cover').classList.add('pop');
    }
    state={...next,items:types};
    if(!frame) frame=requestAnimationFrame(draw);
  }

  function draw(now) {
    frame=requestAnimationFrame(draw);
    const age=now-change;
    if(now-lastDraw < (age<3900?15:30)) return;
    lastDraw=now;
    const t=now/1000;
    const f=ease(clamp(age/1380));
    level=morph(from,to,f);
    const percent=level>0 && level<.005 ? '<1' : String(min(level<1?99:999,round(level*100)));
    if($('percent').textContent!==percent+'%') $('percent').textContent=percent+'%';
    $('meter').setAttribute('width',level>0?max(3,152*clamp(level)):0);
    if(age<2300 || pieces.some(p=>!p.pose)) {
      for(const p of pieces) {
        const a=p.start,b=p.end;
        const u=clamp((age-p.delay)/720);
        let x=morph(a.x,b.x,f),y=morph(a.y,b.y,f),angle=morph(a.angle,b.angle,f);
        if(p.fall) {
          const bounce=max(0,(age-p.delay-720)/1000);
          x=morph(240,b.x,ease(u));
          y=morph(52,b.y,u*u)-24*abs(sin(bounce*10))*Math.exp(-bounce*6);
          angle+=40*(u-1)+sin(bounce*15)*10*Math.exp(-bounce*7);
        }
        const scale=morph(a.scale,b.scale,f);
        p.group.setAttribute('transform','translate('+fix(x)+' '+fix(y)+') rotate('+fix(angle)+') scale('+fix(scale)+')');
        p.pose={x,y,angle,scale};
      }
    }

    const stageAge=(now-stageTime)/1000;
    const visibleStage=stageAge<0?max(0,stage-1):stage;
    const tilt=visibleStage===3?0:suspension.swing(t);
    cracks(visibleStage,max(0,stageAge),t);
    burst(visibleStage===3,stageAge,pieces);
    if(visibleStage===3) {
      if(stageAge>3.6 && age>=1440){cancelAnimationFrame(frame);frame=0;}
      return;
    }
    const amount=clamp(level);
    const depth=level>0 ? 8+438*amount : 0;
    back.setAttribute('transform','translate(0 '+fix(450*(1-amount))+')');
    back.setAttribute('opacity',fix(.96*ease(clamp((amount-.055)/.14))));
    const y=605-depth;
    const since=(now-hit)/1000;
    const pulse=since<0?0:Math.exp(-since*2.7);
    const bob=172*sin(tilt)+(1.25+10*pulse)*sin(t*3.1)+6*pulse*sin(since*17);
    const sag=min(13,depth*.34);
    const crest='M51 '+fix(y+bob)+' Q145 '+fix(y-1.6*bob-sag*.76)+' 240 '+fix(y-sag*.76)+' T429 '+fix(y-bob);
    const bottom='M51 '+fix(y+bob)+' Q234 '+fix(y+1.4*sag)+' 429 '+fix(y-bob);
    const body=crest+' L429 617H51Z';
    $('brine').setAttribute('visibility',depth>0?'visible':'hidden');
    if(!depth && age>2300)return;
    $('body').setAttribute('d',body);
    $('wet').setAttribute('d',depth>0?body:'M0 0Z');
    $('wave').setAttribute('d',crest+' Q234 '+fix(y+1.4*sag)+' 51 '+fix(y+bob)+' Z');
    $('rim').setAttribute('d',bottom);
    for(const b of bubbles) {
      const u=(t*b.speed+b.phase)%1;
      b.node.setAttribute('cx',fix(b.x+5*sin(6*u+10*b.phase)));
      b.node.setAttribute('cy',fix(604-u*depth));
      b.node.setAttribute('opacity',fix((.38+.32*pulse)*sin(Math.PI*u)));
    }
    for(const s of splash) {
      const u=clamp(since/.82);
      s.node.setAttribute('cx',fix(impactX+s.dx*u));
      s.node.setAttribute('cy',fix(y-4*s.dy*u*(1-u)));
      s.node.setAttribute('opacity',fix(.85*sin(Math.PI*u)));
    }
  }

  const local=['localhost','127.0.0.1'].includes(location.hostname);
  const demo = new URLSearchParams(location.search).has('demo') || location.hostname==='kunilika69.github.io';
  if(demo) {
    // All preview amounts are isolated fixtures, never sent to DonateX.
    let target=60000, goal=target;
    const demoSteps=[[0,1900],[500,2200],[1000,2400],[1500,2400],[5000,2700],
      [1000,2000],[3700,1800],['half',2000],['full',3800],[10000,7200],[10000,6200]];
    let i=0, current=0, items=[];
    function step(){
      const [gift,delay]=demoSteps[i++%demoSteps.length];
      if(!gift) {current=0;items=[];goal=target;}
      if(i===2) goal=target;
      const amount=gift==='full'?goal-current:gift==='half'?round((goal-current)/2):
        i<=7?min(gift,Math.floor(goal/8)):gift;
      current+=amount;
      if(amount>=1000)items.push(amount===1000?'pickle':amount<5000?'tomato':'big');
      show({current,goal,items:[...items]});
      setTimeout(step,delay);
    }
    if(local) {
      // Start the preview with the active goal, even during the first empty frame.
      const source=new EventSource('/events');
      source.onmessage=e=>{
        const n=JSON.parse(e.data).goal;
        if(!Number.isFinite(n)||n<=0)return;
        target=n;
        if(!i) step();
      };
      setTimeout(()=>{if(!i)step();},5000);
    } else step();
  } else if (local) {
    const events=new EventSource('/events');
    events.onmessage=e=>{try {show(JSON.parse(e.data));}catch {}};
  }
})();
