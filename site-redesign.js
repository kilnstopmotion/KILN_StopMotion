/* KILN Frame Lab. Keep the readable, translated page as the baseline.
   Layer switcher and timeline use only the existing application screenshots. */
(() => {
  'use strict';

  function mountStage() {
    const hero = document.querySelector('.showcase-intro');
    const stage = hero?.querySelector('.showcase-logo-wrap');
    const logo = stage?.querySelector('img');
    if (!logo || stage.classList.contains('kl-stage')) return;

    const rig = document.createElement('div');
    rig.className = 'kl-rig';


    const screen = new Image(1698, 955);
    screen.alt = '';
    screen.decoding = 'async';
    screen.fetchPriority = 'high';
    screen.className = 'kl-screen';

    const reel = document.createElement('div');
    reel.className = 'kl-reel';
    const cells = Array.from({ length: 8 }, (_, i) => {
      const cell = document.createElement('span');
      // Eight adjacent 90 × 58 thumbnails from the original 1482 × 1142 editor shot.
      cell.style.backgroundPosition = ((4 + i * 97) * 100 / (1482 - 90)) + '% 91.51%';
      reel.appendChild(cell);
      return cell;
    });
    const readout = hero.querySelector('[data-showcase-frame]');
    const vi = document.documentElement.lang !== 'en';
    const modes = document.createElement('div');
    modes.className = 'kl-modes';
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', vi ? 'Thử các giao diện của KILN' : 'Explore KILN workspaces');
    const layers = [
      ['Preview', 'assets/images/workflow/review.webp', vi ? 'Xem trước khung hình' : 'Preview frames'],
      ['Capture', 'assets/images/app/product-frame-4.webp', vi ? 'Chụp với camera' : 'Camera capture'],
      ['Timeline', 'assets/images/workflow/animate.webp', vi ? 'Dòng thời gian và X-Sheet' : 'Timeline and X-Sheet']
    ];
    let requested = 1;
    screen.id = 'kl-workspace';
    screen.alt = layers[1][2];

    const buttons = layers.map(([label, src, description], index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-controls', screen.id);
      button.setAttribute('aria-pressed', String(index === 1));
      button.title = description;
      button.addEventListener('click', () => {
        requested = index;
        if (button.getAttribute('aria-pressed') === 'true') return;
        // Commit pixels, accessible label and state together, even on a slow or
        // interrupted load. Never race a previous selection with a newer one.
        const next = new Image();
        next.onload = () => {
          if (requested !== index) return;
          screen.src = src;
          screen.alt = description;
          buttons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
          if (matchMedia('(prefers-reduced-motion: no-preference)').matches && screen.animate) {
            screen.getAnimations().forEach(animation => animation.cancel());
            screen.animate([{ opacity: .58, transform: 'translateZ(13px) rotateY(-3deg)' },
              { opacity: 1, transform: 'translateZ(0)' }], { duration: 360, easing: 'cubic-bezier(.2,.75,.22,1)' });
          }
        };
        next.onerror = () => {
          if (requested !== index) return;
          button.disabled = true;
          button.title = vi ? 'Không tải được ảnh mẫu' : 'Sample image unavailable';
        };
        next.src = src;
      });
      modes.appendChild(button);
      return button;
    });

    // Native range gives mouse, touch, keyboard and assistive technologies
    // the same eight positions. Its visual thumb is the reel's red playhead.
    const scrub = document.createElement('input');
    scrub.type = 'range';
    scrub.min = '1';
    scrub.max = String(cells.length);
    scrub.value = '3';
    scrub.setAttribute('aria-label', vi ? 'Kéo để xem từng khung hình' : 'Scrub through frames');
    scrub.title = scrub.getAttribute('aria-label');
    const slider = document.createElement('label');
    slider.className = 'kl-scrub';
    const loupe = document.createElement('span');
    loupe.className = 'kl-loupe';
    loupe.setAttribute('aria-hidden', 'true');
    slider.append(scrub, loupe);
    let manual = false;
    scrub.addEventListener('input', () => {
      manual = true;
      select(scrub.valueAsNumber - 1);
      slider.classList.add('kl-lifting');
    });
    scrub.addEventListener('focus', () => { manual = true; });
    scrub.addEventListener('pointerdown', () => { manual = true; slider.classList.add('kl-lifting'); });
    function dismiss() { slider.classList.remove('kl-lifting'); }
    scrub.addEventListener('blur', dismiss);
    scrub.addEventListener('pointerup', dismiss);
    scrub.addEventListener('pointercancel', dismiss);
    scrub.addEventListener('keydown', event => { if (event.key === 'Escape') dismiss(); });

    let current = -1;
    function select(index) {
      if (current === index) return;
      cells[current]?.classList.remove('kl-selected');
      current = index;
      cells[current].classList.add('kl-selected');
      scrub.value = String(current + 1);
      scrub.setAttribute('aria-valuetext', vi ? 'Khung hình ' + (current + 1) + ' trên 8' : 'Frame ' + (current + 1) + ' of 8');
      loupe.style.backgroundPosition = cells[current].style.backgroundPosition;
      loupe.dataset.number = String(current + 1).padStart(3, '0');
      loupe.style.left = (14 + current * 72 / 7) + '%';
      if (readout) readout.textContent = String(current + 1).padStart(3, '0');
    }

    // Leave the logo intact on missing media or if JavaScript is unavailable.
    screen.addEventListener('load', () => {
      rig.append(screen, reel);
      stage.append(modes, rig);
      stage.classList.add('kl-stage');
      select(2);
      const strip = new Image();
      strip.addEventListener('load', () => {
        reel.appendChild(slider);
        reel.classList.add('kl-ready');
      }, { once: true });
      strip.src = 'assets/images/app/hero-main.webp.webp';

      const motion = matchMedia('(prefers-reduced-motion: no-preference)');
      const pointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
      const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
      let frame = 0;
      let x = 0, y = 0, pointing = false, visible = true;
      function render() {
        frame = 0;
        if (!motion.matches) {
          ['--kl-turn', '--kl-nod', '--kl-pan', '--kl-dive'].forEach(key => stage.style.removeProperty(key));
          if (!manual) select(2);
          return;
        }
        const rect = hero.getBoundingClientRect();
        const depth = clamp(-rect.top / Math.max(1, rect.height), 0, 1);
        const fine = pointer.matches;
        const dx = fine ? x : 0;
        const dy = fine ? y : 0;
        stage.style.setProperty('--kl-turn', (dx * 5 + depth * (fine ? 11 : 3)).toFixed(2) + 'deg');
        stage.style.setProperty('--kl-nod', (-dy * 4 + depth * (fine ? 10 : 4)).toFixed(2) + 'deg');
        stage.style.setProperty('--kl-pan', (dx * 10).toFixed(2) + 'px');
        stage.style.setProperty('--kl-dive', (dy * 8 + depth * (fine ? 48 : 14)).toFixed(2) + 'px');
        if (!manual) select(pointing && fine ? Math.round((dx + 1) * 3.5) : Math.min(7, 2 + Math.round(depth * 8)));
      }
      function request() {
        if (!frame && visible && !document.hidden) frame = requestAnimationFrame(render);
      }
      stage.addEventListener('pointermove', event => {
        if (!motion.matches || !pointer.matches || event.pointerType === 'touch') return;
        if (event.target.closest('.kl-reel, .kl-modes')) return;
        const box = stage.getBoundingClientRect();
        x = clamp((event.clientX - box.left) * 2 / box.width - 1, -1, 1);
        y = clamp((event.clientY - box.top) * 2 / box.height - 1, -1, 1);
        pointing = true;
        request();
      }, { passive: true });
      function reset() { pointing = false; x = y = 0; request(); }
      stage.addEventListener('pointerleave', reset);
      stage.addEventListener('pointercancel', reset);
      motion.addEventListener?.('change', reset);
      pointer.addEventListener?.('change', reset);
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) request();
        });
        observer.observe(hero);
      }
      window.addEventListener('scroll', () => { if (motion.matches) request(); }, { passive: true });
      window.addEventListener('resize', request, { passive: true });
      window.addEventListener('pageshow', reset);
      document.addEventListener('visibilitychange', request);
      request();
    }, { once: true });
    screen.src = layers[1][1];
  }

  // Translate entry cards on their own axis, not the transform used by the
  // site's existing carousels and tilt controls. No hidden-before-load state.
  function mountReveals() {
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    if (!motion.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches) entry.target.classList.add('kl-arrived');
      }
    }, { threshold: 0.06 });
    document.querySelectorAll(
      '#trailer video, .product-info-intro, .camera-overview, .featured-work-gallery, ' +
      '.featured-work-full, .donate-thanks, .download-install-note, .support-bar-inner'
    ).forEach(item => observer.observe(item));
  }

  function init() { mountStage(); mountReveals(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
