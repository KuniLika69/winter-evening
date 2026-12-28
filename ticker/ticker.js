(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const banner=byId('banner'),field=byId('field'),station=byId('station');
  const query=new URLSearchParams(location.search);
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  const preview=query.has('demo')||!local;
  const speed=Math.max(22,Math.min(96,Number(query.get('speed'))||48));
  const money=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const make=(tag,cls)=>{
    const el=document.createElement(tag);el.className=cls;return el;
  };
  const accent='<svg class="mark" viewBox="0 0 14 18" aria-hidden="true"><path fill="currentColor" d="M7 0 9 6 14 9 9 12 7 18 5 12 0 9 5 6Z"/><path fill="#142d34" d="M7 5 9 9 7 13 5 9Z"/></svg>';
  const ornament='<svg viewBox="0 0 143 24" aria-hidden="true"><path stroke="currentColor" fill="none" stroke-width="1.25" d="M1 12H107 M51 8H105 M51 16H105 M108 12L113 7 118 12 113 17Z"/><path fill="currentColor" d="M131 1 134 8 142 9 136 14 138 22 131 17 124 22 126 14 120 9 128 8Z"/></svg>';
  const medals=['#f8cb70','#d5e0dc','#d39868'];
  function badge(rank){
    const place=make('span','place');
    if(rank<=3){
      const hue=medals[rank-1];
      place.innerHTML='<svg viewBox="0 0 36 34" aria-hidden="true">'+
        '<path fill="#ae342c" stroke="#f4c27e" stroke-width=".8" d="M12 17 4 32 12 30 15 34 19 23 23 34 26 30 33 32 24 16Z"/>'+
        '<path fill="'+hue+'" d="M18 0 23 2 28 2 31 7 34 11 33 16 33 21 28 24 25 28 20 28 15 30 11 27 6 25 5 20 2 16 4 10 5 6 10 4 13 1Z"/>'+
        '<circle cx="18" cy="15" r="12" fill="none" stroke="#513027" stroke-opacity=".63"/>'+
        '<path d="M8 11Q12 2 23 5" stroke="white" opacity=".66" stroke-width="1.5" fill="none"/></svg>';
    }else{
      place.innerHTML='<svg viewBox="0 0 36 34" aria-hidden="true"><path d="M2 8 8 2H28L34 8V26L28 32H8L2 26Z" fill="#122629" stroke="#b89a65" stroke-width="1.6"/></svg>';
    }
    const n=make('b',rank<=3?'top':'');n.textContent=String(rank);
    if(rank>=100)n.style.fontSize='15px';
    place.append(n);return place;
  }
  function entry(row,index){
    const block=make('div','entry');
    const nick=make('bdi','name');
    nick.textContent=row.name;
    const value=make('span','cash');
    value.textContent=money.format(row.amount)+' ₽';
    block.append(badge(index+1),nick,make('span','dash'),value);
    block.insertAdjacentHTML('beforeend',accent);
    return block;
  }

  let rows=null,signature='',scale=1,current=null;
  function paint(resizing=false){
    if(!rows)return;
    const old=current;
    if(!rows.length && query.get('empty')==='hide'){
      banner.hidden=true;station.replaceChildren();current=null;return;
    }
    banner.hidden=false;
    const next=make('div',rows.length?'line':'quiet');
    if(!rows.length){
      next.innerHTML=ornament+'<span>Кто станет первым боярином?</span>'+ornament;
    }else{
      const tape=make('div','tape'),lap=make('div','lap');
      lap.style.minWidth=field.clientWidth+'px';
      rows.forEach((row,i)=>lap.append(entry(row,i)));
      tape.append(lap);
      next.append(tape);
    }
    station.append(next);
    if(rows.length){
      const tape=next.firstChild,lap=tape.firstChild;
      const distance=lap.getBoundingClientRect().width/scale;
      const copy=lap.cloneNode(true);
      copy.setAttribute('aria-hidden','true');
      tape.append(copy);
      // The copies meet at the same subpixel. Keep a constant reading speed
      // regardless of the number of people or how long their nicknames are.
      const previous=old?.querySelector('.tape')?.getAnimations()[0];
      const duration=distance*1000/speed;
      const animation=tape.animate([
        {transform:'translate3d(0,0,0)'},
        {transform:'translate3d('+(-distance)+'px,0,0)'}
      ],{duration,delay:previous?0:2000,iterations:Infinity,easing:'linear'});
      // Frequent donations must not keep the tail of the list off screen.
      if(previous)animation.currentTime=(previous.effect.getComputedTiming().progress||0)*duration;
    }
    if(old) {
      if(resizing)old.remove();
      else old.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).onfinish=()=>old.remove();
    }
    if(!resizing)next.animate([{opacity:0},{opacity:1}],{duration:320});
    current=next;
  }
  function resize(){
    scale=Math.min(1,innerHeight/56,Math.max(38/56,innerWidth/1440),innerWidth/640);
    if(!(scale>0))return;
    banner.style.width=(innerWidth/scale)+'px';
    banner.style.transform='scale('+scale+')';
    banner.classList.toggle('short',innerWidth/scale<850);
    paint(true);
  }
  function update(snapshot){
    if(!Array.isArray(snapshot))return;
    const safe=snapshot.filter(r=>typeof r?.name==='string' && Number.isFinite(r.amount) && r.amount>0);
    const stamp=JSON.stringify(safe);
    if(stamp===signature)return;
    rows=safe;signature=stamp;paint();
  }
  resize();
  window.addEventListener('resize',resize);
  if(preview) {
    // Fictional names for checking the composition. No connection to DonateX.
    update([
      {name:'Товарищ Плюшкин',amount:12500},{name:'Алёнка',amount:7500},
      {name:'Кот в ушанке',amount:5050},{name:'Капитан Мороз',amount:3100},
      {name:'Варенька',amount:1800},{name:'Мишка',amount:1250},
      {name:'Огонёк',amount:750},{name:'Гость из будущего',amount:500},
      {name:'Снежинка',amount:250},{name:'Ёжик',amount:100}
    ]);
  }else{
    const source=new EventSource('/ticker/events');
    let expiry;
    source.onmessage=e=>{
      try {
        update(JSON.parse(e.data).rows);
        clearTimeout(expiry);
        expiry=null;
      } catch {}
    };
    source.onerror=()=>{if(!expiry)expiry=setTimeout(()=>update([]),60000);};
  }
})();
