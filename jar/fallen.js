// The three runs of twine start at the hanging Y. Samples fall together
// under gravity and fold in succession as they reach the vegetable pile.
function createFallenCord(parent, start, duration) {
  const {min,max,sqrt,sin,abs,exp,hypot}=Math;
  const joint=start.joint;
  const ns=parent.namespaceURI;
  const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const fall=max(1,594-joint.y)/(.91*duration)**2;
  const settle=duration+.97;
  const cordLength=hypot(start.top.x-joint.x,start.top.y-joint.y);
  const strands=[];
  function strand(end,width,curve,stem=false) {
    // Sample by arc length. A short loose end only uses the first curl.
    // On very tall sources let the excess coil behind the fallen label.
    const guide=document.createElementNS(ns,'path');
    guide.setAttribute('d','M244 594 '+curve);
    const length=min(guide.getTotalLength(),stem?cordLength:Infinity);
    const count=max(8,Math.ceil(length/8));
    const points=[];
    for(let i=0;i<=count;i++) {
      const u=i/count;
      const x=mix(joint.x,end.x,u),y=mix(joint.y,end.y,u);
      const target=guide.getPointAtLength(length*u);
      const hit=min(duration+.36,sqrt(max(0,target.y-y)/fall));
      points.push({x,y,tx:target.x,ty:target.y,hit,u,stem});
    }
    strands.push({points,draw:paintTwine(parent,width)});
  }
  strand(start.left,10.5,
    'C173 579 136 625 79 595 S10 606 49 609 Q69 611 92 596');
  strand(start.right,10.5,
    'C299 607 371 633 422 601 C479 565 404 561 389 586 Q377 607 445 608');
  strand(start.top,13,
    'C302 603 335 540 366 575 C401 615 315 625 326 595 '+
    'C335 568 389 584 366 608 S247 602 193 591 '+
    'C145 581 96 562 80 582 C50 617 152 624 128 595 Q110 576 153 581',true);
  const knot=document.createElementNS(ns,'use');
  knot.setAttribute('href','#hitch');
  parent.append(knot);

  function position(p,t) {
    const v=min(1,t/max(.001,p.hit));
    const after=max(0,t-p.hit);
    const damp=exp(-6*after)*min(1,(settle-t)*5);
    const bounce=abs(sin(after*13))*damp;
    // The slack at the top follows the knot before curling into place.
    const fold=p.stem?ease((v-.22)/.78):ease(v);
    const sway=sin(Math.PI*v)*p.u;
    const x=mix(p.x,p.tx,fold)+sway*(p.stem?24:12*sin(p.u*5));
    const y=mix(p.y,p.ty,v*v)-bounce*(15+9*p.u);
    return [max(17,min(463,x)),min(622,y)];
  }
  let done=false;
  return function tick(seconds) {
    if(done)return;
    const t=max(0,min(settle,seconds));
    for(const {points,draw} of strands) {
      const path=points.map(p=>position(p,t));
      // Quadratic midpoint interpolation keeps every bend inside its controls.
      const pair=xy=>xy[0].toFixed(2)+' '+xy[1].toFixed(2);
      let d='M'+pair(path[0]);
      for(let i=1;i<path.length-1;i++) {
        const [x,y]=path[i],b=path[i+1];
        d+='Q'+pair(path[i])+' '+pair([(x+b[0])/2,(y+b[1])/2]);
      }
      draw(d+'L'+pair(path[path.length-1]));
    }
    const [x,y]=position(strands[0].points[0],t);
    knot.setAttribute('transform','translate('+x+' '+y+') rotate('+
      115*ease(t/duration)+')');
    done=t>=settle;
  };
}
