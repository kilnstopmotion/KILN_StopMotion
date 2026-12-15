/* Offline-aware preference boot: no network probe, no tracking. */
(()=> {
  const query=new URLSearchParams(location.search), root=document.documentElement;
  let read=key=>{try{return localStorage.getItem(key)}catch{return null}};
  const net=navigator.connection||{}, mem=navigator.deviceMemory, cpu=navigator.hardwareConcurrency;
  const easy=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const auto=!!(easy||net.saveData||/^(slow-2g|2g|3g)$/.test(net.effectiveType)||mem&&mem<=1||cpu&&cpu===1);
  const desired=query.get('motion')||read('kiln-demo-mode');
  window.prLite=desired==='lite'||(desired!=='full'&&auto);
  window.prLang=(query.get('lang')||read('daa-lang'))==='en'?'en':'vi';
  window.prReduced=easy||window.prLite;
  window.prMotion=reduce=>matchMedia(window.prLite?(reduce?'all':'not all'):'(prefers-reduced-motion: '+(reduce?'reduce':'no-preference')+')');
  root.lang=window.prLang;
  root.classList.toggle('is-lite',window.prLite);
  root.classList.toggle('pr-static',window.prReduced);
})();

/* Color preference is independent of Lite mode and motion accessibility. */
(() => {
  'use strict';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'kiln-color-theme';
  const chrome = document.querySelector('meta[name="theme-color"]');
  const valid = (v) => v === 'dark' || v === 'light' ? v : null;
  let preference = null;
  try { preference = valid(localStorage.getItem(key)); } catch {}
  function render() {
    const dark = preference ? preference === 'dark' : media.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    if (chrome) chrome.content = dark ? '#090b15' : '#faf8f3';
    const button = document.getElementById('prism-theme');
    if (!button) return;
    const english = root.lang === 'en';
    button.setAttribute('aria-label', english ? 'Dark mode' : 'Chế độ tối');
    button.setAttribute('aria-pressed', String(dark));
    button.title = english
      ? (dark ? 'Switch to light mode' : 'Switch to dark mode')
      : (dark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối');
    button.hidden = false;
  }
  render();
  const bind = () => {
    const button = document.getElementById('prism-theme');
    if (!button) return;
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch {}
      render();
    });
    render();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
  const sync = () => { if (preference === null) render(); };
  if (media.addEventListener) media.addEventListener('change', sync);
  else if (media.addListener) media.addListener(sync);
  window.addEventListener('storage', (e) => {
    if (e.key !== key && e.key !== null) return;
    preference = valid(e.newValue);
    render();
  });
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    try { preference = valid(localStorage.getItem(key)); } catch {}
    render();
  });
})();
