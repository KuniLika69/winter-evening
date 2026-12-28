// The same honey-coloured twine forms the suspension and the loose coils.
function paintTwine(parent,width) {
  const paths=[];
  for(const [color,weight,dash] of [
    ['#542c19',1.18],['#b57136',.88],['#ebac60',.62],
    ['#8c4722',.81,'1.2 7.8'],['#ffe6a3',.36,'3 6']
  ]) {
    const p=document.createElementNS(parent.namespaceURI,'path');
    p.setAttribute('fill','none');
    p.setAttribute('stroke',color);
    p.setAttribute('stroke-width',width*weight);
    p.setAttribute('stroke-linecap','round');
    p.setAttribute('stroke-linejoin','round');
    if(dash)p.setAttribute('stroke-dasharray',dash);
    parent.append(p);
    paths.push(p);
  }
  return d=>{for(const p of paths)p.setAttribute('d',d);};
}

function createSuspension(svg,node) {
  const pendulum=document.getElementById('pendulum');
  const hanger=document.getElementById('suspension');
  const ground=document.getElementById('ground');
  const {min,max,sin,cos,PI}=Math;
  const query=new URLSearchParams(location.search);
  const key='kunijar.hang.'+(query.has('demo')?'preview':'live');
  const clamp=n=>min(100,max(0,n));
  let saved=null;
  try {saved=localStorage.getItem(key);} catch {}
  const initial=Number(query.get('hang')??saved??50);
  let percent=Number.isFinite(initial)?clamp(initial):50;
  let drop=0, floor=0, angle=0, drag=null;
  const joint=-40;
  const minDrop=75;
  // Each leg has its own coordinate system so the braid follows its tension.
  function strand(x,y,dx,dy,w) {
    const length=Math.hypot(dx,dy);
    const g=node(hanger,'g',{transform:'translate('+x+' '+y+') rotate('+(-Math.atan2(dx,dy)*180/PI)+')'});
    const line=node(g,'rect',{x:-w/2,y:0,width:w,height:length,fill:'url(#braid)',stroke:'#5b331e','stroke-width':2.8});
    return line;
  }
  const main=strand(240,joint,0,-1,13);
  strand(240,joint,-145,70-joint,10.5);
  strand(240,joint,149,68-joint,10.5);
  for(const [x,y,a,s] of [[95,70,25,.82],[389,68,-25,.82],[240,joint,0,1.08]]) {
    node(hanger,'use',{href:'#hitch',transform:'translate('+x+' '+y+') rotate('+a+') scale('+s+')'});
  }

  function pose() {
    pendulum.setAttribute('transform','translate(240 0) rotate('+(angle*180/PI).toFixed(4)+') translate(-240 '+drop+')');
  }
  function position(n) {
    percent=clamp(n);
    drop=minDrop+(floor-8-minDrop)*percent/100;
    main.setAttribute('height',drop+joint+15);
    pose();
  }
  function resize() {
    const height=max(760,480*innerHeight/max(innerWidth,1));
    svg.setAttribute('viewBox','0 0 480 '+height);
    floor=height-640;
    ground.setAttribute('transform','translate(0 '+floor+')');
    position(percent);
  }
  resize();
  window.addEventListener('resize',resize);
  function remember(){
    try {localStorage.setItem(key,String(percent));} catch {}
  }
  pendulum.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return;
    const scale=svg.getScreenCTM().d;
    drag={id:e.pointerId,y:e.clientY,percent,pixels:(floor-8-minDrop)*scale};
    pendulum.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  pendulum.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId) position(drag.percent+100*(e.clientY-drag.y)/drag.pixels);
  });
  pendulum.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId){drag=null;remember();}
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    position(percent+(e.key==='ArrowDown'?1:-1)*(e.shiftKey?10:1));
    remember();
  });

  // Convert a point on the moving vessel to the fixed ground plane.
  function point(x,y) {
    return {x:240+cos(angle)*(x-240)-sin(angle)*(drop+y),
      y:sin(angle)*(x-240)+cos(angle)*(drop+y)-floor};
  }
  function release() {
    return {top:point(240,-drop),joint:point(240,joint),
      left:point(95,70),right:point(389,68)};
  }
  function swing(time) {
    const period=5.8+min(2.2,(drop-minDrop)*.0022);
    const phase=2*PI*time/period;
    angle=(16*sin(phase)+.8*sin(phase*2))/(drop+550);
    pose();
    return angle;
  }
  return {pendulum,ground,point,release,swing,get gap(){return floor-drop;},
    get degrees(){return angle*180/PI;}};
}
