/* KILN: the title card plays once per session, before the film clock starts. */
(()=>{
  'use strict';
  const overlay = document.querySelector('#kiln-intro'), key='kiln-studio-intro-1';
  if(!overlay)return;
  let shown=false;
  try{shown=sessionStorage.getItem(key)==='yes'}catch{}
  const dontAnimate=window.prReduced||location.hash||shown||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(dontAnimate){overlay.remove();return}
  const skip=overlay.querySelector('button');
  if(window.prLang==='en')skip.querySelector('span').textContent='Skip';
  window.kilnIntroActive=true;
  let finished=false,timer;
  const stop=()=>{
    if(finished)return;
    finished=true;clearTimeout(timer);window.kilnIntroActive=false;
    overlay.remove();document.documentElement.classList.remove('opening');
    for(const event of ['pointerdown','wheel','keydown','touchstart'])window.removeEventListener(event,stop,true);
    window.dispatchEvent(new Event('kiln-ready'));
  };
  function show(){
    if(finished||document.hidden)return;
    document.removeEventListener('visibilitychange',show);
    if(document.visibilityState==='hidden')return;
    try{sessionStorage.setItem(key,'yes')}catch{}
    overlay.hidden=false;
    document.documentElement.classList.add('opening');
    for(const event of ['pointerdown','wheel','keydown','touchstart'])window.addEventListener(event,stop,{passive:true,capture:true});
    skip.addEventListener('click',stop);
    timer=setTimeout(stop,1500);
  }
  if(document.hidden)document.addEventListener('visibilitychange',show);else show();
})();
