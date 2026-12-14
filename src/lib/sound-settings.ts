function rememberVolume(root: HTMLElement, kind: 'click' | 'radio', change: (value: number) => void) {
  const slider = root.querySelector<HTMLInputElement>(`#${kind}-volume`)!;
  const output = root.querySelector<HTMLOutputElement>(`[data-level="${kind}"]`);
  const key = `hungmdf-${kind}-volume`;
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) slider.value = stored;
  } catch { /* Sound settings still work without storage. */ }

  const update = () => {
    const value = Number(slider.value);
    if (output) output.value = `${value}%`;
    change(value);
    try { localStorage.setItem(key, slider.value); } catch { /* Storage is optional. */ }
  };

  slider.addEventListener('input', update);
  update();
}

function clickVolume(audio: HTMLAudioElement, source: string, volume: number) {
  audio.muted = volume === 0;
  if (volume === 0) return;

  if (volume === 100) {
    if (audio.getAttribute('src') !== source) audio.src = source;
    return;
  }

  // Scale the short PCM clip itself so the slider also works where media volume is system-controlled.
  const bytes = Uint8Array.from(atob(source.split(',')[1]), (char) => char.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  for (let offset = 12; offset + 8 <= bytes.length;) {
    const length = view.getUint32(offset + 4, true);
    const start = offset + 8;
    if (view.getUint32(offset) === 0x64617461) {
      for (let sample = start; sample + 1 < Math.min(start + length, bytes.length); sample += 2) {
        view.setInt16(sample, Math.round(view.getInt16(sample, true) * volume / 100), true);
      }
      audio.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...bytes));
      return;
    }
    offset = start + length + (length % 2);
  }
}

export function bindSoundSettings(root: HTMLDetailsElement) {
  const clickAudio = document.querySelector<HTMLAudioElement>('[data-button-sound]');
  const clickSource = clickAudio?.getAttribute('src');
  if (clickAudio && clickSource) rememberVolume(root, 'click', (value) => clickVolume(clickAudio, clickSource, value));
  root.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') root.open = true;
  });
  root.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && !root.querySelector(':focus-visible')) root.open = false;
  });
  root.addEventListener('focusout', (event) => {
    if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) root.open = false;
  });
}

export function bindRadio(root: HTMLElement) {
  const audio = root.querySelector('audio')!;

  let closed = false;
  const close = () => {
    closed = true;
    audio.pause();
    root.hidden = true;
    document.removeEventListener('click', start, true);
  };
  const start = () => {
    if (closed) return;
    void audio.play().catch((error: unknown) => {
      if (closed) return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        document.addEventListener('click', start, { once: true, capture: true });
      }
    });
  };

  rememberVolume(root, 'radio', (volume) => {
    audio.volume = volume / 100;
    audio.muted = volume === 0;
  });
  audio.addEventListener('playing', () => {
    document.removeEventListener('click', start, true);
    root.hidden = false;
  });
  audio.addEventListener('ended', close);
  start();
}
