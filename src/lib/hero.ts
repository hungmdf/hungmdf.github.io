type Slide = {
  title: string; accent: string; text: string;
  image: string; small: string; alt: string; width: number; smallWidth: number;
};

export function bindHero(hero: HTMLElement) {
  const media = hero.querySelector<HTMLElement>('[data-hero-media]');
  const heading = hero.querySelector<HTMLElement>('[data-hero-title]');
  const accent = hero.querySelector<HTMLElement>('[data-hero-accent]');
  const copy = hero.querySelector<HTMLElement>('[data-hero-text]');
  const count = hero.querySelector<HTMLElement>('[data-hero-count]');
  const autoplay = hero.querySelector<HTMLButtonElement>('[data-hero-autoplay]');
  const initial = media?.querySelector<HTMLImageElement>('[data-hero-image]');
  if (!media || !heading || !accent || !copy || !count || !initial) return;
  const slides = JSON.parse(hero.dataset.hero || '[]') as Slide[];
  if (slides.length < 2) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const track = [...hero.querySelectorAll<HTMLButtonElement>('[data-hero-select]')];
  let current = initial;
  let requested = 0;
  let displayed = 0;
  let sequence = 0;
  let effects: Animation[] = [];
  let background: HTMLImageElement | undefined;
  let touch: Touch | undefined;
  let paused = reduced.matches;
  let inView = true;
  let timer: number | undefined;
  let pendingAutomatic = false;

  const schedule = () => {
    window.clearTimeout(timer);
    if (paused || !inView || document.hidden || requested !== displayed) return;
    timer = window.setTimeout(() => { void select((displayed + 1) % slides.length, 1, true); }, 5000);
  };

  const select = async (index: number, direction = index > displayed ? 1 : -1, automatic = false) => {
    window.clearTimeout(timer);
    pendingAutomatic = automatic;
    requested = index;
    const version = ++sequence;
    if (requested === displayed) {
      schedule();
      return;
    }
    const next = slides[requested];
    const image = new Image();
    image.alt = next.alt;
    image.sizes = '100vw';
    image.decoding = 'async';
    if (next.small && next.smallWidth && next.width) {
      image.srcset = next.small + ' ' + next.smallWidth + 'w, ' + next.image + ' ' + next.width + 'w';
    }
    image.src = next.image;
    try { await image.decode(); }
    catch {
      if (version === sequence) {
        pendingAutomatic = false;
        requested = displayed;
        count.textContent = 'Chưa tải được ảnh. Anh/chị có thể thử lại.';
        schedule();
      }
      return;
    }
    if (version !== sequence) return;
    pendingAutomatic = false;

    const previous = current;
    for (const effect of effects) effect.cancel();
    background?.remove();
    background = previous;
    current = image;
    displayed = requested;
    heading.textContent = next.title;
    accent.textContent = next.accent;
    copy.textContent = next.text;
    count.setAttribute('aria-live', automatic ? 'off' : 'polite');
    count.textContent = 'Ảnh ' + String(displayed + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    track.forEach((item, index) => { item.setAttribute('aria-pressed', String(index === displayed)); });
    previous.setAttribute('aria-hidden', 'true');
    media.append(image);
    schedule();
    if (reduced.matches) {
      previous.remove();
      background = undefined;
      return;
    }

    const ease = 'cubic-bezier(.22, 1, .36, 1)';
    const reveal = image.animate([
      { clipPath: direction > 0 ? 'inset(0 0 0 93%)' : 'inset(0 93% 0 0)', transform: 'scale(1.045)' },
      { clipPath: 'inset(0)', transform: 'scale(1)' },
    ], { duration: 630, easing: ease });
    const push = previous.animate([
      { transform: 'translateX(0) scale(1)' },
      { transform: `translateX(${-direction * 2}%) scale(1.04)` },
    ], { duration: 630, easing: ease });
    const cleanup = () => {
      previous.remove();
      if (background === previous) background = undefined;
    };
    void reveal.finished.then(cleanup, cleanup);
    effects = [reveal, push, ...[heading, accent, copy].map((element, index) => element.animate(
      [{ opacity: 0, transform: `translateY(${index < 2 ? 72 : 22}%)` }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 460, delay: 42 * index, easing: ease, fill: 'backwards' },
    ))];
  };

  const refreshAutoplay = () => {
    if ((paused || !inView || document.hidden) && pendingAutomatic) {
      sequence++;
      requested = displayed;
      pendingAutomatic = false;
    }
    schedule();
  };

  if (autoplay) {
    const updateButton = () => {
      autoplay.dataset.paused = String(paused);
      autoplay.setAttribute('aria-label', paused ? 'Bật chuyển ảnh tự động' : 'Tạm dừng chuyển ảnh tự động');
    };
    autoplay.hidden = false;
    updateButton();
    autoplay.addEventListener('click', () => {
      paused = !paused;
      updateButton();
      refreshAutoplay();
    });
  }
  document.addEventListener('visibilitychange', refreshAutoplay);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= .2;
      if (visible === inView) return;
      inView = visible;
      refreshAutoplay();
    }, { threshold: .2 }).observe(hero);
  }
  schedule();

  const change = (step: number) => select((requested + step + slides.length) % slides.length, Math.sign(step));
  track.forEach((button, index) => button.addEventListener('click', () => { void select(index); }));
  hero.querySelectorAll<HTMLButtonElement>('[data-hero-step]').forEach((button) => {
    button.addEventListener('click', () => { void change(Number(button.dataset.heroStep)); });
  });
  hero.addEventListener('keydown', (event) => {
    if (!(event.target instanceof HTMLElement) || !event.target.matches('[data-hero-step],[data-hero-select]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      const index = (requested + step + slides.length) % slides.length;
      if (event.target.matches('[data-hero-select]')) track[index]?.focus();
      void change(step);
    }
  });
  hero.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  hero.addEventListener('touchcancel', () => { touch = undefined; }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    const start = touch;
    touch = undefined;
    const end = event.changedTouches[0];
    if (!start || !end || start.identifier !== end.identifier) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) void change(dx > 0 ? -1 : 1);
  }, { passive: true });
}

