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
      if (target.dataset.typeReveal !== undefined) {
        const delay = Number(target.dataset.typeReveal || 0);
        target.animate(
          [{ opacity: .4, translate: '0 .38em' }, { opacity: 1, translate: '0 0' }],
          { duration: 570, delay, easing, fill: 'backwards' },
        );
        target.querySelector('em')?.animate(
          [{ opacity: .5, translate: '0 .23em' }, { opacity: 1, translate: '0 0' }],
          { duration: 630, delay: delay + 95, easing, fill: 'backwards' },
        );
        continue;
      }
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
  for (const element of document.querySelectorAll('[data-reveal], [data-type-reveal]')) observer.observe(element);
}

