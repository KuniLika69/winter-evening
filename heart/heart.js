(async function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  const query=new URLSearchParams(location.search);
  const demo=query.has('demo')||!local;
  const interval=1000*Math.min(45,Math.max(3,Number(query.get('seconds'))||6));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const format=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const ns='http://www.w3.org/2000/svg';
  const entry=$('entry');
  const measure=document.createElement('canvas').getContext('2d');
  const fonts=Promise.allSettled([
    document.fonts.load('700 82px Caveat','Алёнка 25 ₽'),
    document.fonts.load('86px Marck','Бояре')
  ]);
  makePaper($('paper'),$('shape'));
  await fonts;
  measure.font='700 100px Caveat, "Segoe Print", cursive';
  const width=text=>measure.measureText(text).width;
  function split(name){
    if(width(name)<725)return [name];
    const parts=typeof Intl.Segmenter==='function'?
      Array.from(new Intl.Segmenter('ru',{granularity:'grapheme'}).segment(name),s=>s.segment):Array.from(name);
    let best=Infinity,lines=[name];
    for(let i=1;i<parts.length;i++){
      const a=parts.slice(0,i).join('').trim(),b=parts.slice(i).join('').trim();
      const cut=/[ _.-]/.test(parts[i-1]+parts[i])||/[а-яёa-z][А-ЯЁA-Z]/.test(parts[i-1]+parts[i]);
      const cost=Math.max(width(a)/426,width(b)/383)*(cut?1:1.26);
      if(a&&b&&cost<best){best=cost;lines=[a,b];}
    }
    return lines;
  }
  function text(group,content,y,size,limit,style='nick'){
    const el=document.createElementNS(ns,'text');
    el.setAttribute('class',style);
    el.setAttribute('x',300);el.setAttribute('y',y);
    el.setAttribute('font-size',Math.min(size,limit*100/Math.max(1,width(content))));
    el.textContent=content;
    group.append(el);
  }
  function draw(row){
    const g=document.createElementNS(ns,'g');
    if(!row){
      text(g,'Кто первый?',262,70,402);
    }else{
      const lines=split(row.name);
      if(lines.length===1)text(g,lines[0],272,85,406);
      else {
        const size=Math.min(56,42600/width(lines[0]),37800/width(lines[1]));
        text(g,lines[0],245,size,426);
        text(g,lines[1],296,size,378);
      }
      text(g,format.format(row.amount)+' ₽',lines.length===1?348:356,lines.length===1?71:60,280,'money');
    }
    return g;
  }
  function bounce(){
    if(reduced)return;
    $('note').animate([
      {transform:'scale(1)'},{transform:'scale(1.033) rotate(-.65deg)',offset:.23},
      {transform:'scale(.997)',offset:.52},{transform:'scale(1.012) rotate(.3deg)',offset:.69},
      {transform:'scale(1)'}
    ],{duration:930,easing:'ease-in-out'});
    document.querySelectorAll('.flutter').forEach((el,i)=>{
      const sign=i===0?-1:1;
      el.animate([
        {opacity:0,transform:'translate(0,0)'},
        {opacity:.94,transform:'translate('+sign*10+'px,-15px)',offset:.24},
        {opacity:.84,transform:'translate('+sign*21+'px,-27px)',offset:.58},
        {opacity:0,transform:'translate('+sign*27+'px,-44px)'}
      ],{duration:1320+i*82,delay:125*i,easing:'ease-out'});
    });
  }

  let rows=[],shown,rotation;
  function show(row){
    const old=entry.firstElementChild;
    const next=draw(row);
    const changed=shown!==undefined;
    shown=row;
    $('kitten').setAttribute('display',row?'none':'inline');
    $('stage').hidden=!row&&query.get('empty')==='hide';
    if(!old||reduced)entry.replaceChildren(next);
    else{
      entry.replaceChildren(old,next);
      old.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-13px)'}],
        {duration:220,fill:'forwards',easing:'ease-in'}).onfinish=()=>old.remove();
      next.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],
        {delay:200,duration:390,fill:'backwards',easing:'ease-out'});
    }
    if(changed)bounce();
  }
  const key=row=>row?.name.toLowerCase();
  function turn(){
    rotation=null;
    if(rows.length<2)return;
    const i=rows.findIndex(r=>key(r)===key(shown));
    show(rows[(i+1)%rows.length]);schedule();
  }
  function schedule(){
    if(rows.length<2){clearTimeout(rotation);rotation=null;}
    else if(!rotation)rotation=setTimeout(turn,interval);
  }
  function update(snapshot){
    if(!Array.isArray(snapshot))return;
    rows=snapshot.filter(r=>typeof r?.name==='string' && r.name.trim() && Number.isFinite(r.amount) && r.amount>0);
    const active=rows.find(r=>key(r)===key(shown));
    if(!active){
      clearTimeout(rotation);rotation=null;
      if(rows.length||shown!==null)show(rows[0]||null);
    }else if(active.amount!==shown.amount||active.name!==shown.name)show(active);
    schedule();
  }
  if(demo){
    update([
      {name:'Алёнка',amount:12500},{name:'Кот в ушанке',amount:7500},
      {name:'Winter_Cat',amount:5050},{name:'Товарищ Плюшкин',amount:3100},
      {name:'Лисичка',amount:850}
    ]);
  }else{
    const source=new EventSource('/ticker/events');
    let expiry;
    source.onmessage=e=>{
      try{
        update(JSON.parse(e.data).rows);
        clearTimeout(expiry);expiry=null;
      }catch{}
    };
    source.onerror=()=>{if(!expiry)expiry=setTimeout(()=>update([]),60000);};
  }
})();
