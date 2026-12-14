const controls = 'a[href], button, summary, input[type="button"], input[type="submit"], input[type="reset"], [role="button"]';
let audio: AudioContext | undefined;

export async function playPop() {
  try {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state !== 'running') await audio.resume();

    const start = audio.currentTime;
    const tone = audio.createOscillator();
    const volume = audio.createGain();

    tone.type = 'sine';
    tone.frequency.setValueAtTime(520, start);
    tone.frequency.exponentialRampToValueAtTime(850, start + 0.034);
    tone.frequency.exponentialRampToValueAtTime(670, start + 0.095);
    volume.gain.setValueAtTime(0.001, start);
    volume.gain.exponentialRampToValueAtTime(0.075, start + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.115);

    tone.connect(volume).connect(audio.destination);
    tone.onended = () => {
      tone.disconnect();
      volume.disconnect();
    };
    tone.start(start);
    tone.stop(start + 0.12);
  } catch {
    // Audio permission and device errors should never interrupt a click.
  }
}

document.addEventListener('click', (event) => {
  if (!event.isTrusted || !(event.target instanceof Element)) return;
  const control = event.target.closest(controls);
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

  void playPop();
}, { capture: true });

document.addEventListener('click', (event) => {
  if (!event.isTrusted || !audio || event.defaultPrevented || event.button !== 0 ||
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;

  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') ||
    link.getAttribute('aria-disabled') === 'true') return;

  const destination = new URL(link.href);
  if (destination.origin !== location.origin || destination.protocol !== location.protocol ||
    (destination.pathname === location.pathname && destination.search === location.search)) return;

  event.preventDefault();
  window.setTimeout(() => location.assign(destination.href), 125);
});
