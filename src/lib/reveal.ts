export function startReveals() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const easing = 'cubic-bezier(.22,1,.36,1)';
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reduce.matches) continue;
      const target = entry.target as HTMLElement;
      const delay = Math.min(Number(target.dataset.reveal || 0), 150);
      target.animate(
        [{ opacity: .48, transform: 'translateY(19px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 520, delay, easing, fill: 'backwards' },
      );
      const image = target.querySelector<HTMLImageElement>('img[data-reveal-image]');
      if (!image) continue;
      const revealImage = () => {
        const bounds = image.getBoundingClientRect();
        if (reduce.matches || bounds.bottom <= 0 || bounds.top >= innerHeight) return;
        image.animate([
          { opacity: .52, clipPath: 'inset(0 0 20% 0)', scale: 1.07 },
          { opacity: 1, clipPath: 'inset(0)', scale: 1 },
        ], { duration: 760, delay, easing, fill: 'backwards' });
      };
      if (image.complete && image.naturalWidth) revealImage();
      else image.addEventListener('load', revealImage, { once: true });
    }
  }, { threshold: .12 });
  for (const element of document.querySelectorAll('[data-reveal]')) observer.observe(element);
}

