/* Lạc – trích đoạn Ánh nắng, 256 khung hình ở 12 fps. 
   Playback uses the media clock only; page scroll is never intercepted. */
(()=>{
  'use strict';
  const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], en=window.prLang==='en';
  const reduced=window.prReduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad=x=>String(x).padStart(2,'0');
  if(location.hash==='#download') location.replace('download.html');
  const movie=$('#lac-sunlight'), play=$('#play-lac'), time=$('#lac-time'), caption=$('#lac-action');
  const status=$('#lac-msg'), elapsed=$('#lac-elapsed'), progress=$('#lac-progress');
  const fallback=movie.dataset.still;
  let loaded=false, failed=false, pausedByPage=false, started=false, waiting=false, lastFrame=-1;
  const say=(vi,enText)=>en?enText:vi;
  const clock=sec=>pad(Math.floor(sec/60))+':'+pad(Math.floor(sec%60));
  function refreshTime(){
    const s=movie.currentTime||0, duration=Number.isFinite(movie.duration)?movie.duration:256/12;
    const n=Math.max(0,Math.min(255,Math.floor(s*12+.0001)));
    if(lastFrame===n&&!movie.ended)return;
    lastFrame=n;
    time.textContent='00:'+clock(n/12)+':'+pad(n%12);
    elapsed.textContent=clock(s);
    progress.style.setProperty('--played',(movie.ended?100:Math.min(100,100*s/duration))+'%');
  }
  function refresh(){
    const playing=!movie.paused&&!movie.ended&&!failed;
    const again=movie.ended&&!failed;
    play.classList.toggle('playing',playing);
    play.classList.toggle('again',again);
    const action=waiting&&!loaded?say('Đang tải…','Loading…'):failed?say('Thử lại','Retry'):again?say('Xem lại','Replay'):playing?say('Tạm dừng','Pause'):say('Phát','Play');
    caption.textContent=action;
    play.setAttribute('aria-label',action+say(' cảnh nắng trong phim Lạc',' the sunlight scene from Lạc'));
    play.title=action;
    refreshTime();
  }
  function failure(){
    failed=true;waiting=false;pausedByPage=false;
    movie.removeAttribute('src');
    movie.poster=fallback;
    movie.load();
    movie.classList.add('is-error');
    status.textContent=say('Chưa phát được video. Bấm Thử lại hoặc dùng trình duyệt hỗ trợ MP4.','Video unavailable. Retry or use a browser with MP4 support.');
    refresh();
  }
  async function start(){
    if(waiting)return;
    pausedByPage=false;
    const retry=failed;
    failed=false;waiting=true;status.textContent='';
    movie.classList.remove('is-error');
    movie.muted=true;movie.defaultMuted=true;
    try{
      if(!loaded||retry){
        loaded=false;
        play.setAttribute('aria-busy','true');
        refresh();
        movie.src=await window.kilnSunlight();
        loaded=true;
      }
      if(document.hidden){pausedByPage=true;return;}
      if(movie.ended)movie.currentTime=0;
      const attempt=movie.play();
      if(attempt)await attempt;
    }catch(e){
      if(loaded&&(e.name==='NotAllowedError'||e.name==='AbortError'))refresh();
      else failure();
    }finally{waiting=false;play.removeAttribute('aria-busy');refresh();}
  }
  function toggle(){
    if(!movie.paused&&!movie.ended&&!failed){pausedByPage=false;movie.pause();return;}
    start();
  }
  play.addEventListener('click',toggle);
  movie.addEventListener('error',failure);
  ['pause','play','ended','loadedmetadata','playing','seeked'].forEach(event=>movie.addEventListener(event,refresh));
  movie.addEventListener('playing',()=>{started=true;});
  movie.addEventListener('timeupdate',refreshTime);
  if('requestVideoFrameCallback' in movie){
    function draw(){refreshTime();movie.requestVideoFrameCallback(draw);}
    movie.requestVideoFrameCallback(draw);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pausedByPage=!movie.paused&&!movie.ended;movie.pause();}
    else if(pausedByPage&&!reduced)start();
  });
  if(reduced)movie.poster=fallback;
  refresh();

  function boot(){
    if(reduced||started||loaded||window.kilnIntroActive||document.hidden||location.hash&&location.hash!=='#lac-shot'&&location.hash!=='#top')return;
    start();
  }
  window.addEventListener('kiln-ready',boot,{once:true});
  document.addEventListener('visibilitychange',boot);
  boot();
})();
