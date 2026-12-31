import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { path } from './paths';
import { normalize } from './search';

export function prepareReader(root: HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(name: string) => {
    const element = root.querySelector<T>('[data-pdf-' + name + ']');
    if (!element) throw new Error('Thiếu phần tử điều khiển PDF: ' + name);
    return element;
  };
  const source = root.dataset.pdfSource;
  if (!source) return;

  const start = find<HTMLButtonElement>('start');
  const status = find('status');
  const workspace = find('workspace');
  const pageForm = find<HTMLFormElement>('page-form');
  const pageInput = find<HTMLInputElement>('page');
  const previous = find<HTMLButtonElement>('prev');
  const next = find<HTMLButtonElement>('next');
  const minus = find<HTMLButtonElement>('minus');
  const plus = find<HTMLButtonElement>('plus');
  const full = find<HTMLButtonElement>('full');
  const viewport = find('viewport');
  const canvas = find<HTMLCanvasElement>('canvas');
  const search = find<HTMLFormElement>('search-form');
  const query = find<HTMLInputElement>('query');
  const searchStatus = find('search-status');
  const resultsLabel = find('results-label');
  const results = find<HTMLSelectElement>('results');
  const cache = new Map<number, { text: string; hasText: boolean }>();

  let pdf: PDFDocumentProxy | undefined;
  let renderTask: RenderTask | undefined;
  let renderVersion = 0;
  let searchVersion = 0;
  const key = 'hmdf-page-' + source;
  let page = 1;
  let zoom = 1;
  let width = 0;

  function announce(message: string) {
    status.hidden = !message;
    status.textContent = message;
  }

  async function render() {
    if (!pdf || workspace.hidden) return;
    const version = ++renderVersion;
    const previousTask = renderTask;
    previousTask?.cancel();
    if (previousTask) await previousTask.promise.catch(() => undefined);
    try {
      const current = await pdf.getPage(page);
      if (renderVersion !== version) return;
      const original = current.getViewport({ scale: 1 });
      width = viewport.clientWidth;
      const target = Math.min(900, Math.max(1, width - 26));
      const box = current.getViewport({ scale: target / original.width * zoom });
      const resolution = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(12_000_000 / (box.width * box.height)));
      canvas.width = Math.max(1, Math.floor(box.width * resolution));
      canvas.height = Math.max(1, Math.floor(box.height * resolution));
      canvas.style.width = Math.floor(box.width) + 'px';
      canvas.style.height = Math.floor(box.height) + 'px';
      canvas.setAttribute('aria-label', root.dataset.pdfTitle + ', trang ' + page);
      const task = current.render({
        canvas,
        viewport: box,
        transform: [resolution, 0, 0, resolution, 0, 0],
      });
      renderTask = task;
      await task.promise;
      if (version === renderVersion) {
        announce('');
        if(!matchMedia('(prefers-reduced-motion:reduce)').matches) canvas.animate([{opacity:.7,translate:'6px 0'},{opacity:1,translate:'0 0'}],{duration:180});
      }
    } catch {
      if (version === renderVersion) announce('Không thể hiển thị trang này. Hãy mở PDF trong tab mới để tiếp tục.');
    } finally {
      if (version === renderVersion) renderTask = undefined;
    }
  }

  function goTo(value: number) {
    if (!pdf || !Number.isFinite(value)) return;
    page = Math.min(pdf.numPages, Math.max(1, Math.trunc(value)));
    try { localStorage.setItem(key,String(page)); } catch { /* Private mode */ }
    pageInput.value = String(page);
    previous.disabled = page === 1;
    next.disabled = page === pdf.numPages;
    viewport.scrollTo(0, 0);
    void render();
  }

  function setZoom(value: number) {
    zoom = Math.min(3, Math.max(.6, Math.round(value * 10) / 10));
    minus.disabled = zoom <= .6;
    plus.disabled = zoom >= 3;
    void render();
  }

  start.hidden = false;
  start.addEventListener('click', async () => {
    start.disabled = true;
    announce('Đang tải catalogue…');
    try {
      const [library, worker] = await Promise.all([
        import('pdfjs-dist/legacy/build/pdf.mjs'),
        import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
      ]);
      library.GlobalWorkerOptions.workerSrc = worker.default;
      const task = library.getDocument({
        url: new URL(source, window.location.href).href,
        cMapUrl: path('pdf-assets/cmaps/'),
        cMapPacked: true,
        standardFontDataUrl: path('pdf-assets/standard_fonts/'),
        wasmUrl: path('pdf-assets/wasm/'),
        iccUrl: path('pdf-assets/iccs/'),
      });
      try {
        pdf = await task.promise;
      } catch (error) {
        await task.destroy().catch(() => undefined);
        throw error;
      }
      pageInput.max = String(pdf.numPages);
      find('total').textContent = '/ ' + pdf.numPages;
      workspace.hidden = false;
      start.hidden = true;
      full.hidden = !document.fullscreenEnabled;
      let saved = 1;
      try { saved = Number(localStorage.getItem(key)) || 1; } catch { /* Private mode */ }
      goTo(saved);
      workspace.scrollIntoView({block:'start'});
      pageInput.focus();
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(() => {
          if (Math.abs(viewport.clientWidth - width) > 1) void render();
        }).observe(viewport);
      }
    } catch {
      start.disabled = false;
      announce('Không thể mở tài liệu tại đây. Hãy dùng liên kết mở PDF trong tab mới.');
    }
  });

  pageForm.addEventListener('submit', (event) => { event.preventDefault(); goTo(pageInput.valueAsNumber); });
  previous.addEventListener('click', () => goTo(page - 1));
  next.addEventListener('click', () => goTo(page + 1));
  minus.addEventListener('click', () => setZoom(zoom - .2));
  plus.addEventListener('click', () => setZoom(zoom + .2));
  find('reset').addEventListener('click', () => setZoom(1));

  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === workspace) await document.exitFullscreen();
      else await workspace.requestFullscreen();
    } catch {
      announce('Trình duyệt hiện không hỗ trợ toàn màn hình.');
    }
  });
  document.addEventListener('fullscreenchange', () => {
    full.textContent = document.fullscreenElement === workspace ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  });

  viewport.addEventListener('keydown', (event) => {
    if (zoom <= 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      goTo(page + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let touch: Touch | undefined;
  viewport.addEventListener('touchstart', (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  viewport.addEventListener('touchend', (event) => {
    const end = event.changedTouches[0];
    if (!touch || !end || zoom > 1 || end.identifier !== touch.identifier) return;
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    touch = undefined;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(page + (dx < 0 ? 1 : -1));
  }, { passive: true });

  search.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!pdf) return;
    const term = normalize(query.value).replace(/\s+/g, ' ');
    if (!term) return;
    const version = ++searchVersion;
    const matches: number[] = [];
    let hasText = false;
    resultsLabel.hidden = true;
    results.replaceChildren();
    searchStatus.textContent = 'Đang tìm trong PDF…';
    try {
      for (let index = 1; index <= pdf.numPages; index++) {
        let item = cache.get(index);
        if (!item) {
          const content = await (await pdf.getPage(index)).getTextContent();
          if (version !== searchVersion) return;
          const text = normalize(content.items.map((entry) => 'str' in entry ? entry.str : '').join(' ')).replace(/\s+/g, ' ');
          item = { text, hasText: Boolean(text) };
          cache.set(index, item);
        }
        hasText ||= item.hasText;
        if (item.text.includes(term)) matches.push(index);
      }
      if (matches.length) {
        searchStatus.textContent = matches.length + ' trang có kết quả.';
        for (const hit of matches) results.add(new Option('Trang ' + hit, String(hit)));
        resultsLabel.hidden = false;
        goTo(matches[0]);
      } else {
        searchStatus.textContent = hasText ? 'Không tìm thấy nội dung phù hợp.' : 'Tài liệu không có lớp văn bản để tìm kiếm.';
      }
    } catch {
      if (version === searchVersion) searchStatus.textContent = 'Chưa thể tìm nội dung trong tài liệu này.';
    }
  });
  results.addEventListener('change', () => goTo(Number(results.value)));
}

