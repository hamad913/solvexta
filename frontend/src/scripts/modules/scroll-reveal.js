// Adds subtle scroll reveals while respecting browser preferences.
export function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = document.querySelectorAll('.section__heading, .work-card, .outcome-card, .process-card');
  targets.forEach((target) => target.animate(
    [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 500, delay: 100, easing: 'ease-out', fill: 'forwards' },
  ));
}
