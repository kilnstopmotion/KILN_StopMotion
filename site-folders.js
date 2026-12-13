(() => {
  const stage = document.querySelector('[data-folder-stage]');
  if (!stage || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    if (!reduced.matches) stage.classList.add('is-playing');
  }, { threshold: .48 });
  observer.observe(stage);
})();
