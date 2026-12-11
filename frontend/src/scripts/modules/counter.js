// Animates verified numeric facts once without changing their static fallback.
export function initCounters() {
  const counters = [...document.querySelectorAll('[data-counter]')];
  if (counters.length === 0 || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new window.IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      const target = Number(element.dataset.counterTarget);
      if (!Number.isFinite(target)) return;
      const duration = 600;
      const start = window.performance.now();
      const animate = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        element.textContent = String(Math.round(target * progress));
        if (progress < 1) window.requestAnimationFrame(animate);
      };
      element.textContent = '0';
      window.requestAnimationFrame(animate);
      currentObserver.unobserve(element);
    });
  }, { threshold: 0.75 });
  counters.forEach((counter) => observer.observe(counter));
}
