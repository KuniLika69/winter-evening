// The glass, the lid, the paper label and the contents have different masses
// and landing heights. The fallen arrangement is stable across OBS reloads.
function createBurst(rig) {
  const svg=rig.ground;
  const {min,max,cos,sin,abs,round,PI}=Math;
  const make=(parent,tag,attributes={})=>{
    const n=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attributes)) n.setAttribute(k,v);
    parent.append(n);return n;
  };
  const clamp=x=>min(1,max(0,x));
  const root=make(svg,'g',{display:'none'});
  const vessel=document.getElementById('vessel');
  let parts=[],pool,cord,gap,extra,active=false;
  function launch(pieces) {
    active=true;
    gap=rig.gap;
    extra=min(.93,Math.sqrt(1+gap/550)-1);
    parts=[];
    root.replaceChildren();
    root.setAttribute('display','inline');
    vessel.setAttribute('display','none');
    rig.pendulum.setAttribute('display','none');
    let seed=2798;
    const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    pool=make(root,'g');
    make(pool,'path',{d:'M-219 -2Q-242 -18 -193 -17 Q-181 -29 -137 -22 Q-88 -31 17 -24 Q105 -34 137 -21 Q184 -30 189 -13 C246 -13 235 12 203 11 Q156 28 97 19 Q33 32 -14 22 Q-97 29 -147 16 Q-202 24 -219 -2Z',fill:'url(#surface)',stroke:'#58671c','stroke-width':3,opacity:'.89'});
    make(pool,'path',{d:'M-217 -4 Q-201 14 -139 10 M-101 14 l26 2 M74 18 Q106 19 131 15 M147 15 L174 13 M192 7 Q219 6 221 1',stroke:'#ffffc3','stroke-width':3.2,fill:'none'});
    const spray=make(root,'g',{opacity:.83});
    function projectile(group,x,y,tx,ty,angle,turn,scale,finalScale,loft,duration,bounce) {
      const start=rig.point(x,y);
      parts.push({group,...start,tx,ty,angle:angle+rig.degrees,turn,scale,finalScale,
        loft:loft+gap,duration:duration+extra,bounce});
    }
    function shard(i,front) {
      const px=i%2?421:59;
      const py=165+rnd()*409;
      const side=i%2?1:-1;
      const g=make(root,'g',{'stroke-linejoin':'round'});
      const len=(20+rnd()*65)*(front?.77:1);
      const h=12+rnd()*33;
      const x=-len*.5,y=h*.5;
      const d='M'+x+' '+y+' L'+(-.29*len)+' '+(-y)+' L'+(.13*len)+' '+(-.64*y)+' L'+(-x)+' '+(.5*y)+'Z';
      make(g,'path',{d,fill:'url(#edge)','fill-opacity':.75,stroke:'#224d4a','stroke-width':3});
      make(g,'path',{d,fill:'none',stroke:'#cefbee','stroke-width':1.45});
      make(g,'path',{d:'M'+(.37*x)+' '+(-y*.37)+' l'+(len*.25)+' '+(h*.32),stroke:'#fffced','stroke-width':2.8});
      const tx=240+side*(42+rnd()*161);
      projectile(g,px,py,tx,(front?606:565)+rnd()*18,side*90,side*(360+rnd()*38-19),1,.48+rnd()*.42,330+rnd()*560,.72+rnd()*.51,16+rnd()*47);
    }
    for(let i=0;i<17;i++)shard(i,false);
    const cap=make(root,'g');
    make(cap,'use',{href:'#cover',x:-240,y:-81});
    projectile(cap,240,88,321,489,0,375,1,.69,463,1.22,54);
    const list=pieces.slice(-40);
    // Let the largest vegetables settle first, followed by smaller pieces.
    list.sort((a,b)=>b.end.ry-a.end.ry);
    list.forEach((p,i)=>{
      const s=p.end;
      const group=make(root,'g');
      make(group,'use',{href:p.art});
      const pepper=s.kind==='pepper', garlic=s.kind==='garlic';
      const tiny=pepper||garlic;
      const turn=(i%2?-1:1)*(360+(s.kind==='pickle'?60+rnd()*59:rnd()*73));
      const scale=pepper?1.13:garlic?1.03:min(1.16,s.scale*(i<6?1.08:.87));
      const tx=(tiny?25:73)+(tiny?430:334)*((i*.618033+.21)%1);
      const ty=tiny?563+rnd()*44:529+(i<4?-32:0)+rnd()*35;
      projectile(group,s.x,s.y,tx,ty,s.angle,turn,s.scale,scale,365+rnd()*668,.8+rnd()*.56,tiny?54:25);
    });
    cord=createFallenCord(make(root,'g',{id:'fallenCord'}),rig.release(),1.22+extra);
    const label=make(root,'g');
    make(label,'use',{href:'#badge',x:-240,y:-270});
    projectile(label,240,270,212,573,0,-9,1,.58,565,1.38,14);
    for(let i=0;i<8;i++)shard(i,true);
    for(let i=0;i<31;i++) {
      const g=make(root,'g');
      make(g,'ellipse',{rx:4,ry:7,fill:'#c8d94b',stroke:'#fffaae','stroke-width':1.8});
      projectile(g,80+320*rnd(),184+390*rnd(),6+468*rnd(),601+rnd()*21,0,270,1,.42+rnd()*.39,680+rnd()*500,.65+rnd()*.65,7);
    }
    // Let the brine separate into trails on its way down to the puddle.
    for(let i=0;i<28;i++) {
      const g=make(spray,'g');
      const x=75+330*rnd(), y=182+387*rnd(), size=.55+1.15*rnd();
      const tx=clamp((x-25+135*(rnd()-.5))/430)*426+27;
      make(g,'path',{d:'M0-29 C-2-8-12-5-10 7 C-8 22 10 18 10 6 C10-3 2-8 0-29Z',
        fill:'url(#juice)',stroke:'#707b24','stroke-width':1.4});
      make(g,'path',{d:'M-3 -3 Q-9 5 -4 9',fill:'none',stroke:'#ffffbf','stroke-width':2.6,'stroke-linecap':'round'});
      projectile(g,x,y,tx,607,(x-tx)*.44,0,size,0,640-y,.16+Math.sqrt((605-y)/1100),0);
    }
  }

  return function burst(broken,seconds,pieces) {
    if(!broken) {
      if(active) {
        root.replaceChildren();
        parts=[];active=false;
        root.setAttribute('display','none');
        vessel.setAttribute('display','inline');
        rig.pendulum.setAttribute('display','inline');
        cord=null;
      }
      return;
    }
    if(!active) launch(pieces);
    cord(seconds);
    const spread=clamp((seconds-extra-.23)/.55);
    pool.setAttribute('transform','translate(240 606) scale('+Math.sqrt(spread)+' '+spread+')');
    for(const p of parts) {
      const u=clamp(seconds/p.duration);
      const rebound=max(0,seconds-p.duration);
      const decay=Math.exp(-5.2*rebound);
      const x=p.x+(p.tx-p.x)*u*(1.85-.85*u)+p.bounce*.09*sin(17*rebound)*decay;
      const y=p.y+(p.ty-p.y)*u-p.loft*u*(1-u)-abs(sin(rebound*12))*decay*p.bounce;
      const angle=p.angle+(p.turn-p.angle)*u*(1.4-.4*u)+sin(18*rebound)*decay*14;
      const scale=p.scale+(p.finalScale-p.scale)*u;
      p.group.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+scale+')');
    }
  };
}
