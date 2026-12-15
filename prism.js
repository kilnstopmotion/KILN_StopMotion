/* Small shared layer. All workspaces and relative URLs also work from file://. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], en=window.prLang==='en';
  const menu=$('#prism-menu'), nav=$('#prism-nav'), lite=$('#prism-lite'), lang=$('#prism-lang');
  if (en) {
    $$('[data-pr-en]').forEach(node=>node.textContent=node.dataset.prEn);
    $$('[data-pr-al]').forEach(node=>node.setAttribute('aria-label',node.dataset.prAl));
    lang.querySelector('span').textContent='VI';lang.setAttribute('aria-label','Chuyển sang tiếng Việt');
    if(document.body.dataset.page==='lab')document.title='Frame lab | KILN StopMotion';
  }
  function set(open){
    menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);
  }
  menu.addEventListener('click',()=>{const open=!nav.classList.contains('is-open');set(open);if(open)nav.querySelector('a').focus({preventScroll:true})});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open')){set(false);menu.focus()}});
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!nav.contains(e.target))set(false)},{passive:true});
  document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&!nav.contains(e.target))set(false)});
  nav.addEventListener('click',()=>set(false));
  function pref(key,choice,param){
     const url=new URL(location.href);
     try {localStorage.setItem(key,choice)}catch{} url.searchParams.set(param,choice);
     if(url.href!==location.href)location.replace(url);else location.reload();
  }
  lang.addEventListener('click',()=>pref('daa-lang',en?'vi':'en','lang'));
  lite.setAttribute('aria-pressed',String(window.prLite));
  const info=window.prLite?(en?'Lite mode on. Click to restore detail.':'Đang dùng bản nhẹ. Bấm để xem đầy đủ.'):(en?'Use less data and reduce motion':'Tiết kiệm dữ liệu và giảm chuyển động');
  lite.title=info;lite.setAttribute('aria-label',info);
  lite.addEventListener('click',()=>pref('kiln-demo-mode',window.prLite?'full':'lite','motion'));
  function hydrate(el){
    if(el.dataset.lazy){el.src=el.dataset.lazy;delete el.dataset.lazy}
    if(el.dataset.poster){el.poster=el.dataset.poster;delete el.dataset.poster}
    if(el.dataset.reveal!==undefined)el.classList.add('seen');
  }
  const images=$$('[data-lazy],[data-poster]');
  if ('IntersectionObserver' in window){
    const io=new IntersectionObserver(items=>items.forEach(it=>{if(it.isIntersecting){io.unobserve(it.target);hydrate(it.target)}}),{rootMargin:window.prLite?'60px 0px':'240px 0px'});
    images.forEach(el=>io.observe(el));
    if(!window.prReduced){
      const appear=new IntersectionObserver(items=>items.forEach(it=>{if(it.isIntersecting){appear.unobserve(it.target);it.target.classList.add('seen')}}),{threshold:.09});
      $$('.pr-lab-link .container,.lab-compare .container,.pr-desk .story-grid,.preview-panel,.sequence-stage,.lab-next,.trailer-top,.pr-social .p-wide').forEach(el=>{el.classList.add('p-reveal');appear.observe(el)});
    }
  }else images.forEach(hydrate);
  const lightbox=$('#prism-dialog');
  if(lightbox){
    const close=()=>lightbox.close();
    lightbox.querySelector("button").addEventListener("click",close);
    lightbox.addEventListener("click",e=>{if(e.target===lightbox)close()});
    document.addEventListener('click',e=>{
       const link=e.target.closest('[data-image]');if(!link||e.metaKey||e.ctrlKey||e.button)return;
       e.preventDefault();const photo=lightbox.querySelector('img');
       photo.src=link.dataset.image;photo.alt=link.querySelector('img')?.alt||'KILN StopMotion';
       if(lightbox.showModal)lightbox.showModal();else open(link.dataset.image,'_blank','noopener');
    });
  }
  // Make reduced motion effective if the OS preference changes while the document is open.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>location.reload());
})();
