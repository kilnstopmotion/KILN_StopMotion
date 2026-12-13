/* A short, reversible dolly through three real KILN workspaces.
   No wheel/touch handlers, scroll snapping or time-based camera state. */
(() => {
  'use strict';
  const intro = document.querySelector('body[data-page="home"] .showcase-intro');
  if (!intro || document.getElementById('scroll-studio')) return;

  const chapters = [
    { name: 'Camera Capture', src: 'capture', vi: 'Canh bố cục trong Live View rồi chụp từng khung hình.', en: 'Compose in Live View, then capture one frame at a time.' },
    { name: 'Motion Guide', src: 'motion-guide', vi: 'Vẽ quỹ đạo và chia bước di chuyển cho nhân vật.', en: 'Draw a path and space out each step of the movement.' },
    { name: 'Preview', src: 'review', vi: 'Phát lại cả cảnh để kiểm tra nhịp chuyển động.', en: 'Play back the shot to check the timing.' }
  ];
  const section = document.createElement('section');
  section.id = 'scroll-studio';
  section.setAttribute('aria-labelledby', 'ks-title');
  section.innerHTML = `
    <div class="ks-pin">
      <div class="ks-layout container">
        <div class="ks-intro">
          <span class="ks-key"><i aria-hidden="true"></i><span></span></span>
          <h2 id="ks-title"></h2>
        </div>
        <div class="ks-chapters" role="group" aria-labelledby="ks-title">
          ${chapters.map((chapter, i) => `
            <button type="button" aria-controls="ks-display">
              <span class="ks-number" aria-hidden="true">0${i + 1}</span>
              <strong lang="en">${chapter.name}</strong><span class="ks-detail"></span>
            </button>`).join('')}
        </div>
        <div class="ks-display" id="ks-display">
          <div class="ks-lens">
            ${chapters.map(chapter => `
              <div class="ks-plane">
                <img src="assets/images/workflow/${chapter.src}.webp" alt="KILN StopMotion · ${chapter.name}" decoding="async" loading="lazy">
              </div>`).join('')}
          </div>
          <div class="ks-readout">
            <span class="ks-position" aria-hidden="true"></span>
            <span class="ks-track" aria-hidden="true"><i></i></span>
            <a class="ks-expand" target="_blank" rel="noopener">
              <span></span>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M10 3h7v7M17 3 3 17"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>`;
  const pin = section.querySelector('.ks-pin');
  const header = document.querySelector('.site-header');
  const buttons = [...section.querySelectorAll('button')];
  const planes = [...section.querySelectorAll('.ks-plane')];
  const marker = section.querySelector('.ks-track i');
  const readout = section.querySelector('.ks-position');
  const expand = section.querySelector('.ks-expand');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let selected = 0, lastPosition = -1, frame = 0, visible = true;

  function translate() {
    const en = document.documentElement.lang === 'en';
    section.querySelector('.ks-key span').textContent = en ? 'Choose a step' : 'Chọn một bước';
    section.querySelector('h2').textContent = en ? 'Inside KILN' : 'Bên trong KILN';
    buttons.forEach((button, i) => {
      button.querySelector('.ks-detail').textContent = chapters[i][en ? 'en' : 'vi'];
    });
    expand.querySelector('span').textContent = en ? 'Full size' : 'Xem ảnh lớn';
    expand.title = en ? 'Open the screenshot in a new tab' : 'Mở ảnh giao diện trong thẻ mới';
  }

  // On each frame derive all coordinates from this position alone. Moving back
  // to the same scroll offset restores the exact same camera, images and ruler.
  function project(position) {
    if (position === lastPosition) return;
    const active = Math.round(position);
    if (active !== selected || lastPosition < 0) {
      selected = active;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === active));
        planes[i].setAttribute('aria-hidden', String(i !== active));
      });
      readout.textContent = '0' + (active + 1) + ' / 03';
      expand.href = planes[active].querySelector('img').getAttribute('src');
    }
    lastPosition = position;
    marker.style.left = (position * 50) + '%';
    planes.forEach((plane, i) => {
      const d = i - position;
      const behind = Math.max(0, d);
      const passing = Math.min(1, Math.max(0, -d / .56));
      const turn = passing * passing;
      const offset = behind * Math.min(1, behind);
      const opacity = Math.max(0, 1 - .3 * offset - turn ** 4);
      plane.style.opacity = opacity.toFixed(4);
      // Perspective is in camera space. Each approaching screen rises past
      // the lens on the left; the next screen rolls forward from backstage.
      const x = -4 + 30 * offset - 33 * turn;
      const y = 4 - 21 * offset - 10 * turn;
      const yaw = 8 - 4 * position + 9 * behind - 90 * turn;
      const z = -270 * behind + 112 * passing;
      plane.style.transform = 'translate3d(' + x + '%, ' + y + '%, ' + z + 'px) ' +
        'rotateY(' + yaw + 'deg) rotateX(' + (4 - 2 * position) + 'deg) rotateZ(' + (-1 + 3 * behind + 2 * passing) + 'deg) scale(' + (1 - .24 * turn) + ')';
    });
  }

  function measure() {
    const box = section.getBoundingClientRect();
    const start = box.top - (header?.getBoundingClientRect().height || 0);
    return { start, travel: Math.max(0, box.height - pin.getBoundingClientRect().height) };
  }

  function render() {
    frame = 0;
    const { start, travel } = measure();
    if (!motion.matches || !travel) return project(selected);
    const progress = Math.min(1, Math.max(0, -start / travel));
    // Ease into each stop with a continuous slope; no lag or snap points.
    project(2 * progress - .105 * Math.sin(4 * Math.PI * progress));
  }

  function request() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    const { start, travel } = measure();
    if (!motion.matches || !travel) return project(i);
    window.scrollTo({ top: window.scrollY + start + travel * i / 2, behavior: 'smooth' });
  }));

  function resize() {
    section.style.setProperty('--ks-nav', (header?.getBoundingClientRect().height || 0) + 'px');
    request();
  }

  translate();
  project(0);
  intro.after(section);
  resize();
  new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(resize);
    if (header) observer.observe(header);
    observer.observe(intro);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) request();
    }, { rootMargin: '120px 0px' }).observe(section);
  }
  motion.addEventListener?.('change', resize);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pageshow', resize);
  document.addEventListener('visibilitychange', request);
})();
