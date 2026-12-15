/* 24 fps for one second. Capture positions always include both endpoints.
   Grid width scales to the phone without any looping animation in idle. */
(()=>{
 'use strict';
 const $=s=>document.querySelector(s),en=window.prLang==='en';
 const lanes=[...document.querySelectorAll('.track-row')],seek=$('#lab-seek'),rate=$('#lab-rate'),counter=$('#lab-counter'),btn=$('#play-lab'),mode=$('#path-mode');
 const pad=n=>('0'+n).slice(-2);
 let playing=false,timer=0;
 const ease=t=>({linear:t,in:t*t,out:1-(1-t)**2,both:.5-.5*Math.cos(Math.PI*t)})[mode.value];
 function position(d,i,n){
   const p=ease(i/(n-1));d.style.left=(100*p)+'%';
   d.style.bottom=(8+61*4*p*(1-p))+'%';
   d.style.setProperty('--roll',p*590+'deg');
 }
 function prep(){
   lanes.forEach((row,i)=>{
     const track=row.querySelector('.motion-space');track.replaceChildren();
     const n=24/(i+1);
     for(let j=0;j<n;j++){
       const dot=document.createElement('i');dot.className='motion-dot';position(dot,j,n);track.append(dot);
     }
     const ball=document.createElement('span');ball.className='motion-ball';track.append(ball);
   });
   draw();
 }
 function draw(){
   const frame=+seek.value;counter.textContent=pad(frame);
   seek.setAttribute('aria-valuetext',(en?'Frame ':'Khung ')+frame+' / 24');
   lanes.forEach((row,i)=>{
     const n=24/(i+1),pose=Math.floor((frame-1)/(i+1));
     position(row.querySelector('.motion-ball'),pose,n);row.querySelector('output').textContent=pad(pose+1)+' / '+pad(n);
   });
 }
 function pause(){playing=false;clearTimeout(timer);btn.classList.remove('playing');btn.setAttribute('aria-label',en?'Play':'Phát')}
 function next(){
   if(!playing)return;
   timer=setTimeout(()=>{
     if(+seek.value>=24){pause();return}
     seek.value=String(+seek.value+1);draw();next();
   },1000/24/Number(rate.value))
 }
 btn.addEventListener('click',()=>{
   if(playing){pause();return}
   if(+seek.value>=24||!seek.dataset.scrubbed)seek.value='1';
   seek.dataset.scrubbed='yes';playing=true;draw();
   btn.classList.add('playing');btn.setAttribute('aria-label',en?'Pause':'Tạm dừng');next();
 });
 seek.addEventListener('input',()=>{pause();seek.dataset.scrubbed='yes';draw()});
 mode.addEventListener('change',prep);
 $('#lab-ghost').addEventListener('change',e=>$('#motion-lanes').classList.toggle('no-dots',!e.target.checked));
 const onion=$('#onion-range');
 function blend(){$('#onion-top').style.opacity=String(+onion.value/100);$('#onion-out').textContent=onion.value+'%'}
 onion.addEventListener('input',blend);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()}).observe($('.timing-lab'));
 prep();blend();
})();
