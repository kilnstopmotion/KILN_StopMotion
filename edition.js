/* KILN / Studio — responsive controls shared by the eight pages. */
(()=>{
 'use strict';
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], en=window.prLang==='en';
 if(en){
    if($('title').dataset.enTitle)document.title=$('title').dataset.enTitle;
    for(const im of all('[data-en-alt]'))im.alt=im.dataset.enAlt;
 }
 const query=new URLSearchParams(location.search);
 for(const a of all('a[href]')){
   const href=a.getAttribute('href');
   if(!href||href.startsWith('#')||/^[a-z]+:/i.test(href))continue;
   const url=new URL(a.href);
   if(en||query.has('lang'))url.searchParams.set('lang',en?'en':'vi');
   if(query.has('motion'))url.searchParams.set('motion',query.get('motion'));
   if(href.includes('.html')||href.includes('?view='))a.href=url.href;
 }
 // No automatic slides: the artist decides when to change the frame.
 for(const root of all('[data-switch]')){
   const tabs=[...root.querySelectorAll('[role=tab]')], tabList=root.querySelector('[role=tablist]'), box=root.querySelector('[role=tabpanel]'), image=box.querySelector('img'), zoom=box.querySelector('button'), desc=root.querySelector('.walk-copy');
   const mobile=matchMedia('(max-width:820px)');
   const adjust=()=>tabList.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical');
   adjust();mobile.addEventListener?.('change',adjust);
   const pick=(index,focus=false)=>{
      const choice=tabs[index];
      for(const t of tabs){t.setAttribute('aria-selected',String(t===choice));t.tabIndex=t===choice?0:-1}
      box.setAttribute('aria-labelledby',choice.id);
      image.src=choice.dataset.imageSrc;
      image.alt='KILN StopMotion · '+choice.querySelector('[data-pr-en]').textContent;
      zoom.dataset.image=choice.dataset.imageSrc;
      desc.textContent=en?choice.dataset.enCopy:choice.dataset.vi;
      box.querySelector('[data-count]').textContent=String(index+1).padStart(2,'0')+' / '+String(tabs.length).padStart(2,'0');
      if(focus)choice.focus({preventScroll:true});
      if(mobile.matches&&tabList.scrollWidth>tabList.clientWidth){
        const rel=choice.getBoundingClientRect().left-tabList.getBoundingClientRect().left;
        tabList.scrollBy({left:rel-(tabList.clientWidth-choice.offsetWidth)/2,behavior:window.prReduced?'instant':'smooth'});
      }
      if(!window.prReduced&&image.animate)image.animate([{opacity:.52},{opacity:1}],{duration:170});
   };
   tabs.forEach((t,i)=>{
     t.addEventListener('click',()=>pick(i));
     t.addEventListener('keydown',e=>{
       const n=tabs.length,indices={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1};
       if(Object.hasOwn(indices,e.key)){e.preventDefault();pick(indices[e.key],true)}
     });
   });
 }
 const onion=$('#home-onion');
 if(onion){
   const change=()=>{$('#home-ghost').style.opacity=onion.value/100;$('#home-out').textContent=onion.value+'%';onion.setAttribute('aria-valuetext',onion.value+'%')};
   onion.addEventListener('input',change);change();
 }
 const film=$('#feature-film');
 if(film){
   const buttons=all('.film-selector button'),err=$('.film-error');
   let sequence=0;
   const select=async (b,play)=>{
     const turn=++sequence;
     for (const btn of buttons) btn.setAttribute('aria-pressed',String(b===btn));
     film.pause();
     film.removeAttribute('src');
     film.poster=b.dataset.cover;
     film.load();
     film.setAttribute('aria-label','Lạc · '+b.querySelector('span').textContent);
     err.textContent='';
     const sun=b.dataset.movie==='sunlight';
     try{
       if(sun){
         film.setAttribute('aria-busy','true');
         err.textContent=en?'Loading the sunlight scene…':'Đang tải cảnh nắng…';
       }else film.removeAttribute('aria-busy');
       const src=sun?await window.kilnSunlight():b.dataset.movie;
       if(turn!==sequence)return;
       film.src=src;
       film.removeAttribute('aria-busy');
       err.textContent='';
       if(play&&!document.hidden)await film.play();
     }catch(error){
       if(turn!==sequence)return;
       film.removeAttribute('aria-busy');
       if(error.name==='NotAllowedError'&&film.hasAttribute('src')){
         err.textContent=en?'Press Play to start.':'Bấm Phát để bắt đầu.';
       }else if(error.name!=='AbortError'||!film.hasAttribute('src')){
         err.textContent=en?'Could not load this excerpt. Select the shot again to retry.':'Chưa tải được đoạn phim. Bấm lại tên cảnh để thử lại.';
       }
     }
   };
   buttons.forEach(b=>b.addEventListener('click',()=>select(b,true)));
   select(buttons[0],false);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
 }
 if(location.hash.length>1){
   const dest=document.getElementById(location.hash.slice(1));
   if(dest)requestAnimationFrame(()=>dest.scrollIntoView({block:'start',behavior:'instant'}));
 }
})();
