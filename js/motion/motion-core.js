/* Shared scroll lifecycle; all page-specific animations opt in after the base site loads. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 981px) and (hover: hover) and (pointer: fine)');
  const context = { gsap: window.gsap, ScrollTrigger: window.ScrollTrigger, reduced, desktop, lenis: null, cleanup: [] };
  window.DAAMotion = context;
  if (!context.gsap || !context.ScrollTrigger || reduced.matches) return;
  context.gsap.registerPlugin(context.ScrollTrigger);

  // Keep native scrolling on all devices.
  const refresh = () => context.ScrollTrigger.refresh();
  window.addEventListener('load', refresh, { once: true });
  const onMediaChange = () => {
    if (reduced.matches || !desktop.matches) {
      context.cleanup.splice(0).forEach(fn => fn());
      if (reduced.matches) location.reload();
    }
  };
  reduced.addEventListener('change', onMediaChange);
  desktop.addEventListener('change', onMediaChange);
  window.addEventListener('pagehide', () => { context.cleanup.splice(0).forEach(fn => fn()); }, { once: true });
})();
