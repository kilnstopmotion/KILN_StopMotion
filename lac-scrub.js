/* Lạc • one local atlas, one exact frame per playhead position. No autoplay or wheel interception. */
(() => {
  'use strict';

  const shot = document.querySelector('[data-lac-scrub]');
  if (!shot) return;
  const { count = 36, columns = 6, rows = 6, fps = 12, atlas } = shot.dataset;
  const total = Number(count), cols = Number(columns), lines = Number(rows);
  if (!atlas || ![total, cols, lines].every(n => Number.isInteger(n) && n > 0) ||
      total < 2 || total > cols * lines) return;

  const get = selector => shot.querySelector(selector);
  const stage = get('.lac-stage'), poster = get('img'), screen = get('.lac-cell');
  const strip = get('.lac-strip'), reel = get('.lac-strip canvas'), seek = get('input');
  const prev = get('[data-lac-prev]'), next = get('[data-lac-next]');
  const readout = get('[data-lac-count]'), hint = get('.lac-hint');
  const paint = screen.getContext('2d'), thumbs = reel.getContext('2d');
  const frames = new Image();
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 350px) and ((min-width: 581px) or (min-height: 500px))');
  let current = 0, width, height, ready = false, raf = 0, inView = false;
  let english = false;

  function updateValue() {
    readout.textContent = String(current).padStart(2, '0');
    seek.setAttribute('aria-valuetext', english ? 'Frame ' + current + ' of ' + total : 'Khung hình ' + current + ' trên ' + total);
  }

  function language() {
    english = document.documentElement.lang.startsWith('en');
    poster.alt = english ? 'Close-up of the red-haired puppet in the stop-motion film Lạc.' :
      'Cận cảnh nhân vật tóc đỏ trong phim stop motion Lạc.';
    get('[data-lac-label]').textContent = english ? 'Frame' : 'Khung hình';
    hint.textContent = shot.classList.contains('is-linked')
      ? (english ? 'Scroll down to play. Scroll up to rewind.' : 'Cuộn xuống để xem, cuộn lên để tua ngược.')
      : (english ? 'Drag the filmstrip to explore each frame.' : 'Kéo dải phim để xem từng khung hình.');
    for (const [el, name] of [
      [prev, english ? 'Previous frame' : 'Khung hình trước'],
      [next, english ? 'Next frame' : 'Khung hình tiếp theo'],
      [seek, english ? 'Choose a frame in Lạc' : 'Chọn khung hình trong phim Lạc']
    ]) {
      el.title = name;
      el.setAttribute('aria-label', name);
    }
    if (ready) updateValue();
  }

  function draw(ctx, index, x, w, h) {
    ctx.drawImage(frames, (index % cols) * width, Math.floor(index / cols) * height, width, height, x, 0, w, h);
  }

  // Preview the whole take with proportional, evenly spaced samples from the same source.
  function thumbnailStrip() {
    const n = Math.min(total, Math.max(3, Math.round(strip.clientWidth / 76)));
    if (reel.width === n * 128 && reel.dataset.painted) return;
    reel.width = n * 128;
    for (let i = 0; i < n; i++) {
      draw(thumbs, Math.round(i * (total - 1) / (n - 1)), i * 128, 128, 72);
      if (i) thumbs.clearRect(i * 128, 0, 3, 72);
    }
    reel.dataset.painted = 'true';
  }

  function render(index) {
    const target = Math.max(1, Math.min(total, index));
    if (current === target) return;
    current = target;
    draw(paint, current - 1, 0, width, height);
    seek.value = String(current);
    prev.setAttribute('aria-disabled', String(current === 1));
    next.setAttribute('aria-disabled', String(current === total));
    strip.style.setProperty('--lac-position', ((current - 1) * 100 / (total - 1)) + '%');
    updateValue();
  }

  // The two endpoints are exactly when the sticky stage pins/releases, including nav clearance.
  function track() {
    if (!ready || !inView || !shot.classList.contains('is-linked')) return null;
    const bounds = shot.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(stage).top);
    const travel = bounds.height - stage.offsetHeight;
    if (travel <= 0 || !Number.isFinite(inset)) return null;
    return {travel, offset: inset - bounds.top};
  }

  function manual(index) {
    const range = track();
    render(index);
    // Keep the next wheel tick in sync after an explicit seek. Only advance the
    // runway while pinned, so the controls stay put; never capture scroll input.
    if (range && range.offset >= -1 && range.offset <= range.travel + 1) {
      const desired = (current - 1) * range.travel / (total - 1);
      window.scrollBy({top: desired - range.offset, behavior: 'instant'});
    }
  }

  function scrollFrame() {
    raf = 0;
    const range = track();
    if (!range) return;
    const progress = Math.min(1, Math.max(0, range.offset / range.travel));
    render(1 + Math.round(progress * (total - 1)));
    const drift = progress * 2 - 1;
    // The monitor leans into focus and then recedes, independent of the 12 fps stills.
    screen.parentElement.style.setProperty('--lac-yaw', (-3.4 * drift) + 'deg');
    screen.parentElement.style.setProperty('--lac-depth', (-75 * drift * drift) + 'px');
  }

  function queueScroll() {
    if (!raf) raf = requestAnimationFrame(scrollFrame);
  }

  function mode() {
    // No extra scroll distance for reduced motion or when the controls cannot fit.
    shot.classList.toggle('is-linked', ready && motion.matches && CSS.supports('position', 'sticky'));
    if (stage.getBoundingClientRect().height + parseFloat(getComputedStyle(stage).top) > innerHeight + 2) {
      shot.classList.remove('is-linked');
    }
    language();
    if (ready) thumbnailStrip();
    queueScroll();
  }

  function load() {
    if (frames.src || !paint || !thumbs) return;
    frames.decoding = 'async';
    frames.onload = () => {
      width = frames.naturalWidth / cols;
      height = frames.naturalHeight / lines;
      if (!Number.isInteger(width) || !Number.isInteger(height) || !width || !height) return;
      screen.width = width;
      screen.height = height;
      render(1);
      ready = true;
      get('[data-lac-total]').textContent = String(total).padStart(2, '0');
      get('[data-lac-rate]').textContent = fps + ' FPS';
      seek.max = String(total);
      for (const element of [screen, hint, get('.lac-readout'), get('.lac-transport')]) element.hidden = false;
      seek.addEventListener('input', () => manual(seek.valueAsNumber));
      prev.addEventListener('click', () => manual(current - 1));
      next.addEventListener('click', () => manual(current + 1));
      window.addEventListener('resize', mode, {passive: true});
      motion.addEventListener('change', mode);
      mode();
      // The optional GSAP chapters below us measured the shorter poster before
      // this lazy-loaded runway existed. Recalculate once, never on scroll.
      // Refresh individually: a global refresh resets the viewport when html uses smooth scrolling.
      window.DAAMotion?.ScrollTrigger?.getAll().forEach(trigger => {
        if (trigger.trigger && (shot.compareDocumentPosition(trigger.trigger) & Node.DOCUMENT_POSITION_FOLLOWING)) {
          trigger.refresh();
        }
      });
    };
    frames.src = atlas;
  }

  function activate(show) {
    inView = show;
    if (show) {
      load();
      window.addEventListener('scroll', queueScroll, {passive: true});
      queueScroll();
    } else {
      window.removeEventListener('scroll', queueScroll);
    }
  }

  language();
  new MutationObserver(language).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => activate(entry.isIntersecting), {rootMargin: '900px 0px'});
    observer.observe(shot);
  } else activate(true);
})();
