const controls = 'a[href], button, summary, input[type="button"], input[type="submit"], input[type="reset"], [role="button"]';
const playbackByClick = new WeakMap<MouseEvent, Promise<boolean>>();

export async function playPop(): Promise<boolean> {
  const audio = document.querySelector<HTMLAudioElement>('[data-button-sound]');
  if (!audio || audio.muted) return false;

  try {
    if (audio.currentTime > 0) audio.currentTime = 0;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

document.addEventListener('click', (event) => {
  if (!event.isTrusted || !(event.target instanceof Element)) return;
  const control = event.target.closest(controls);
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

  playbackByClick.set(event, playPop());
}, { capture: true });

document.addEventListener('click', (event) => {
  const playback = playbackByClick.get(event);
  if (!playback || event.defaultPrevented || event.button !== 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;

  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') ||
    link.getAttribute('aria-disabled') === 'true') return;

  const destination = new URL(link.href);
  if (destination.origin !== location.origin || destination.protocol !== location.protocol ||
    (destination.pathname === location.pathname && destination.search === location.search)) return;

  event.preventDefault();
  const startedAt = performance.now();
  const maxWait = 115;
  let leaving = false;
  const navigate = () => {
    if (leaving) return;
    leaving = true;
    location.assign(destination.href);
  };
  const fallback = window.setTimeout(navigate, maxWait);
  void playback.then((playing) => {
    if (leaving) return;
    window.clearTimeout(fallback);
    const timeLeft = Math.max(0, maxWait - (performance.now() - startedAt));
    const soundLength = (document.querySelector<HTMLAudioElement>('[data-button-sound]')?.duration ?? 0) * 1000;
    const soundWait = Number.isFinite(soundLength) && soundLength > 0 ? soundLength : 76;
    window.setTimeout(navigate, playing ? Math.min(soundWait, timeLeft) : 0);
  });
});
