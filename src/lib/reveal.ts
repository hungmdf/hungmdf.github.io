export function startReveals() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reduce.matches) continue;
      const delay = Number((entry.target as HTMLElement).dataset.reveal || 0);
      entry.target.animate(
        [{ opacity: .72, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 620, delay: Math.min(delay, 150), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
      );
    }
  }, { threshold: .12 });
  for (const element of document.querySelectorAll('[data-reveal]')) observer.observe(element);
}

