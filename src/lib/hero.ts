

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
  const initial = media?.querySelector<HTMLImageElement>('[data-hero-image]');
  if (!media || !heading || !accent || !copy || !count || !initial) return;
  const slides = JSON.parse(hero.dataset.hero || '[]') as Slide[];
  if (slides.length < 2) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
    timer = window.setTimeout(() => { void select((displayed + 1) % slides.length, 1, true); }, 7200);
  };

  const scenes = Array.from(hero.querySelectorAll<HTMLButtonElement>('[data-scene]'));
  scenes.forEach((button,i)=>button.onclick=()=>void select(i));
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
    image.sizes = initial.sizes;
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
    const origin=scenes[displayed].getBoundingClientRect();
    const frame=media.getBoundingClientRect();
    const center=Math.round(origin.left+origin.width/2-frame.left)+'px '+Math.round(origin.top+origin.height/2-frame.top)+'px';
    scenes.forEach((button,i)=>{
      let slot=(i-displayed+slides.length)%slides.length;
      if(slot>slides.length/2)slot-=slides.length;
      const wraps=Math.abs(Number(button.style.getPropertyValue('--slot'))-slot)>slides.length/2;
      if(wraps && !reduced.matches){
        button.animate([{opacity:1},{opacity:0,offset:.08},{opacity:0,offset:.56},{opacity:1}],{duration:760});
      }
      button.style.setProperty('--slot',String(slot));
      button.setAttribute('aria-pressed',String(i===displayed));
    });
    const number = hero.querySelector('[data-slide-number]');
    if (number) number.textContent = String(displayed + 1).padStart(2, '0');
    hero.querySelectorAll('.hero-track i').forEach((bar, i) => bar.classList.toggle('current', i === displayed));
    heading.textContent = next.title;
    accent.textContent = next.accent;
    copy.textContent = next.text;
    count.setAttribute('aria-live', automatic ? 'off' : 'polite');
    count.textContent = 'Ảnh ' + String(displayed + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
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
      { clipPath:'circle(0px at '+center+')', transform:'scale(1.09)' },
      { clipPath:'circle(155% at '+center+')', transform:'scale(1)' },
    ], { duration: 950, easing: ease });
    const push = previous.animate([
      { transform: 'translateX(0) scale(1)' },
      { transform: `translateX(${-direction * 1.5}%) scale(1.04)` },
    ], { duration: 950, easing: ease });
    const cleanup = () => {
      previous.remove();
      if (background === previous) background = undefined;
    };
    void reveal.finished.then(cleanup, cleanup);
    effects = [reveal, push, ...[heading, accent, copy].map((element, index) => element.animate(
      [{ opacity: 0, transform: `translateY(${index < 2 ? '.78em' : '.55em'})` }, { opacity: 1, transform: 'translateY(0)' }],
      { duration: 690, delay: 100 + 85 * index, easing: ease, fill: 'backwards' },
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
  const pause = hero.querySelector<HTMLButtonElement>('[data-pause]')!;
  const sync = () => { hero.classList.toggle('paused',paused); pause.textContent = paused ? 'Phát tiếp' : 'Tạm dừng'; refreshAutoplay(); };
  sync();
  pause.onclick = () => { paused = !paused; sync(); };
  reduced.onchange = () => { if (reduced.matches) { paused = true; sync(); } };
  hero.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button => {
    button.onclick = () => void change(Number(button.dataset.step));
  });
  hero.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || !event.detail ||
      !(event.target instanceof Element) || event.target.closest('a, button')) return;
    const selection = window.getSelection();
    if (selection?.anchorNode && !selection.isCollapsed && hero.contains(selection.anchorNode)) return;
    const bounds = hero.getBoundingClientRect();

    void change(event.clientX < bounds.left + bounds.width / 2 ? -1 : 1);
  });
  hero.addEventListener('keydown', (event) => {
    if (event.target !== hero) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      void change(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === ' ' && !event.repeat) {
      event.preventDefault();
      paused = !paused; sync();
      count.setAttribute('aria-live', 'polite');
      count.textContent = paused ? 'Đã tạm dừng chuyển ảnh tự động' : 'Đã bật chuyển ảnh tự động';
      refreshAutoplay();
    }
  });
  hero.addEventListener('touchstart', (event) => {
    const onControl = event.target instanceof Element && event.target.closest('a, button');
    touch = event.touches.length === 1 && !onControl ? event.touches[0] : undefined;
  }, { passive: true });
  hero.addEventListener('touchcancel', () => { touch = undefined; }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    const start = touch;
    touch = undefined;
    const end = event.changedTouches[0];
    if (!start || !end || start.identifier !== end.identifier) return;
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      if (event.cancelable) event.preventDefault();
      void change(dx > 0 ? -1 : 1);
    }
  }, { passive: false });
}
