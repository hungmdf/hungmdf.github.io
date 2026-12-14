export function bindNavIndicator(nav: HTMLElement) {
  const links = Array.from(nav.querySelectorAll('a'));
  let hovered: HTMLAnchorElement | undefined;

  function moveIndicator() {
    const focused = links.find((link) => link.matches(':focus-visible'));
    const current = links.find((link) => link.getAttribute('aria-current') === 'page' ||
      (link.hash && link.pathname === location.pathname && link.hash === location.hash));
    const target = hovered || focused || current;
    nav.toggleAttribute('data-indicator-visible', Boolean(target));
    if (!target) return;
    nav.style.setProperty('--indicator-x', `${target.offsetLeft}px`);
    nav.style.setProperty('--indicator-width', `${target.offsetWidth}px`);
  }

  for (const link of links) {
    link.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'touch') return;
      hovered = link;
      moveIndicator();
    });
  }
  nav.addEventListener('pointerleave', () => {
    hovered = undefined;
    moveIndicator();
  });
  nav.addEventListener('focusin', moveIndicator);
  nav.addEventListener('focusout', () => requestAnimationFrame(moveIndicator));
  window.addEventListener('hashchange', moveIndicator);
  window.addEventListener('pageshow', moveIndicator);
  if (typeof ResizeObserver === 'function') new ResizeObserver(moveIndicator).observe(nav);
  else window.addEventListener('resize', moveIndicator);
  moveIndicator();
  requestAnimationFrame(() => nav.setAttribute('data-indicator-ready', ''));
}

export function bindNavPress(nav: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let press: Animation | undefined;
  nav.addEventListener('click', (event) => {
    if (reduced.matches || event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    press?.cancel();
    const background = getComputedStyle(link).backgroundColor;
    press = link.animate([
      { scale: .94, backgroundColor: '#c5e7da' },
      { scale: 1.015, backgroundColor: '#e2f2ec', offset: .62 },
      { scale: 1, backgroundColor: background },
    ], { duration: 280, easing: 'cubic-bezier(.2,.75,.25,1)' });
  });
}
