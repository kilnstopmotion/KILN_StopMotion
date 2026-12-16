(() => {
  function init() {
    const motion = window.DAAMotion;
    if (!motion || motion.reduced.matches || !motion.gsap || !motion.ScrollTrigger) return;
    const { gsap } = motion;
    const desktop = motion.desktop.matches;
    const title = document.querySelector('.developer-hero .editorial-title');
    if (title) gsap.fromTo(title, { rotationX: desktop ? 8 : 0, letterSpacing: '.025em' },
      { rotationX: 0, letterSpacing: '-.055em', ease: 'none', scrollTrigger: { trigger: '.developer-hero', start: 'top 30%', end: 'bottom 22%', scrub: true } });
    const card = document.querySelector('.developer-card');
    if (card && desktop) gsap.fromTo(card, { rotationY: -4, z: -30 },
      { rotationY: 0, z: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 35%', scrub: true } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
