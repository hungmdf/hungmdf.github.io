export function bindNavIndicator(nav: HTMLElement) {
  const links = Array.from(nav.querySelectorAll('a'));
  function moveIndicator() {
    document.querySelectorAll<HTMLAnchorElement>('.desktop-nav a, .mobile-nav nav a').forEach((link) => {
      if (!link.hash || link.getAttribute('aria-current') === 'page') return;
      if (link.pathname === location.pathname && link.hash === location.hash) {
        link.setAttribute('aria-current', 'location');
      } else if (link.getAttribute('aria-current') === 'location') {
        link.removeAttribute('aria-current');
      }
    });
    const target = links.find((link) => link.getAttribute('aria-current') === 'page' ||
      (link.hash && link.pathname === location.pathname && link.hash === location.hash));
    nav.toggleAttribute('data-indicator-visible', Boolean(target));
    if (!target) return;
    const label = target.querySelector<HTMLElement>('.nav-label') ?? target;
    const bounds = label.getBoundingClientRect();
    nav.style.setProperty('--indicator-x', `${bounds.left - nav.getBoundingClientRect().left}px`);
    nav.style.setProperty('--indicator-width', `${bounds.width}px`);
  }

  window.addEventListener('hashchange', moveIndicator);
  window.addEventListener('pageshow', moveIndicator);
  if (typeof ResizeObserver === 'function') new ResizeObserver(moveIndicator).observe(nav);
  else window.addEventListener('resize', moveIndicator);
  moveIndicator();
  requestAnimationFrame(() => nav.setAttribute('data-indicator-ready', ''));
}
