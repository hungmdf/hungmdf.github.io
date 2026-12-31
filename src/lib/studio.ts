import { normalize } from './search';
import { readFavorites, saveFavorites } from './favorites';

import type { library } from './showroom';

type Material = Awaited<ReturnType<typeof library>>['materials'][number];
type Hit = Partial<Material> & { title: string; url: string };
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
const dialog = get<HTMLDialogElement>('#studio');
const index: Hit[] = JSON.parse(dialog.dataset.index!);
const items = index.filter((m): m is Material => !!m.id);
const byId = (id: string) => items.find((m) => m.id === id);
const feedback = get('#tool-feedback');
const manual = get<HTMLTextAreaElement>('#tool-manual');
const query = get<HTMLInputElement>('#find-all');
const titles: Record<string, string> = {
  menu: 'Vật liệu',
  search: 'Tìm kiếm',
  quote: 'Yêu cầu báo giá',
  compare: 'So sánh vật liệu',
};
function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}
function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem('hmdf-' + key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
function persist(key: string, value: unknown) {
  try {
    localStorage.setItem('hmdf-' + key, JSON.stringify(value));
  } catch {
    feedback.textContent = 'Trình duyệt đang hạn chế lưu dữ liệu.';
  }
}
const lists: Record<string, Set<string>> = {
  save: readFavorites(),
  compare: new Set(load<string[]>('compare', []).filter(byId).slice(0, 4)),
  quote: new Set(load<string[]>('quote', []).filter(byId)),
};
const fields = ['Số lượng', 'Độ dày', 'Quy cách', 'Ghi chú'];
const notes = load<Record<string, string[]>>('notes', {});
const selected = (kind: string) =>
  items.filter((m) => lists[kind].has(kind === 'save' ? favoriteId(m.id) : m.id));
function favoriteId(id: string) {
  return id.startsWith('sku-') ? id.slice(4) : 'material:' + id;
}
async function copy(value: string, button: HTMLElement) {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = 'Đã sao chép';
  } catch {
    if (!dialog.open) {
      window.prompt('Sao chép nội dung', value);
      return;
    }
    manual.hidden = false;
    manual.value = value;
    manual.select();
    feedback.textContent = 'Sao chép nội dung đã chọn bên dưới.';
  }
}
function renderSaved() {
  const root = get('#saved-materials');
  if (!root) return;
  const saved = selected('save').filter((m) => !m.id.startsWith('sku-'));
  root.replaceChildren();
  if (saved.length) {
    const share = node('button', 'Sao chép danh sách vật liệu');
    share.className = 'text-link';
    share.onclick = () =>
      copy(saved.map((m) => m.title + ' ' + new URL(m.url, location.href)).join('\n'), share);
    root.append(share);
    for (const m of saved) {
      const row = node('div');
      row.append(resultLink(m), action('save', m.id, 'Bỏ lưu'));
      root.append(row);
    }
  }
  const empty = get('#favorites-empty');
  empty.hidden = selected('save').length > 0;
}
function refresh() {
  renderSaved();
  for (const button of all('[data-list]')) {
    const kind = button.dataset.list!,
      id = button.dataset.id!;
    const active = lists[kind].has(kind === 'save' ? favoriteId(id) : id);
    button.setAttribute('aria-pressed', String(active));
    if (button.classList.contains('bookmark')) continue;
    button.dataset.original ??= button.textContent || '';
    button.textContent = (active ? '✓ ' : '') + button.dataset.original;
  }
  for (const el of all('[data-total]')) {
    const n = lists[el.dataset.total!].size;
    el.textContent = n ? '(' + n + ')' : '';
  }
}
function action(kind: string, id: string, text: string) {
  const b = node('button', text);
  b.dataset.list = kind;
  b.dataset.id = id;
  return b;
}
function resultLink(item: Hit) {
  const a = node('a');
  a.href = item.url;
  a.className = 'result';
  if (item.image) {
    const img = node('img');
    img.src = item.image;
    img.alt = '';
    img.loading = 'lazy';
    a.append(img);
  }
  const label = node('span');
  label.append(node('strong', item.title), node('small', item.summary || ''));
  a.append(label);
  return a;
}
function near(a: string, b: string) {
  if (a === b) return true;
  if (a.length < 3 || Math.abs(a.length - b.length) > 1) return false;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      a.slice(i + 1) === b.slice(i) ||
      a.slice(i) === b.slice(i + 1) ||
      (a.slice(i, i + 2) ===
        b
          .slice(i, i + 2)
          .split('')
          .reverse()
          .join('') &&
        a.slice(i + 2) === b.slice(i + 2))
    );
  }
  return false;
}
function matches(m: Hit, q: string) {
  const terms = normalize([m.title, m.summary, m.terms, m.group].join(' '));
  return normalize(q)
    .split(/\s+/)
    .every(
      (t) =>
        terms.includes(t) ||
        normalize(m.title)
          .split(/\s+/)
          .some((w) => near(t, w)),
    );
}
const recent = () => load<string[]>('recent', []);
function search() {
  const q = query.value.trim(),
    results = get('#results'),
    history = get('#history');
  results.replaceChildren();
  history.replaceChildren();
  if (!q && recent().length) {
    for (const term of recent()) {
      const b = node('button', term);
      b.onclick = () => {
        query.value = term;
        search();
      };
      history.append(b);
    }
    const clear = node('button', 'Xóa lịch sử');
    clear.onclick = () => {
      persist('recent', []);
      search();
    };
    history.append(clear);
  }
  const hits = index
    .filter((m) => matches(m, q))
    .sort(
      (a, b) =>
        Number(normalize(b.title).includes(normalize(q))) -
        Number(normalize(a.title).includes(normalize(q))),
    );
  const palette = index.find(item => item.title === 'Bảng màu Tuấn Anh');
  const key = normalize(q).replace(/[\s-]/g, '').replace(/^ta/, '');
  if (palette && key) {
    const code = dialog.dataset.colors?.split(' ').find(c => normalize(c.slice(3)) === key);
    if (code) hits.unshift({ title: code, summary: palette.title, url: palette.url + '?ma=' + encodeURIComponent(code) });
  }
  get('#hits').textContent = hits.length
    ? hits.length + ' kết quả'
    : 'Không tìm thấy. Thử tên khác hoặc bỏ bớt từ khóa.';
  for (const m of hits) {
    const link = resultLink(m);
    link.onclick = () => {
      if (q) persist('recent', [q, ...recent().filter((t) => t !== q)].slice(0, 5));
    };
    results.append(link);
  }
}
query.oninput = search;
query.onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    dialog.close();
    return;
  }
  if (e.key === 'Enter') get<HTMLAnchorElement>('#results a')?.click();
};
function picker(kind: string) {
  const root = get('#' + kind + '-picks');
  root.replaceChildren();
  const select = node('select');
  select.setAttribute('aria-label', 'Thêm vật liệu');
  select.add(new Option('Thêm vật liệu…', ''));
  for (const m of items) if (!lists[kind].has(m.id)) select.add(new Option(m.title, m.id));
  select.disabled = select.length === 1 || (kind === 'compare' && lists.compare.size >= 4);
  select.onchange = () => {
    if (select.value) toggle(kind, select.value);
  };
  root.append(select);
}
function compare() {
  picker('compare');
  const root = get('#comparison'),
    chosen = selected('compare');
  root.replaceChildren();
  const table = node('table'),
    head = table.createTHead().insertRow();
  head.append(node('th', 'Vật liệu'));
  for (const m of chosen) {
    const cell = node('th', m.title);
    cell.append(action('compare', m.id, 'Bỏ'));
    head.append(cell);
  }
  if (!chosen.length) return;
  const body = table.createTBody();
  function row(label: string, values: (string | undefined)[]) {
    if (!values.some(Boolean)) return;
    const tr = body.insertRow();
    tr.append(node('th', label));
    if (label !== 'Quy cách từng mẫu' && values.every(Boolean) && new Set(values).size > 1)
      tr.className = 'different';
    for (const v of values) tr.insertCell().textContent = v || '—';
  }
  row(
    'Nhóm',
    chosen.map((m) => m.group),
  );
  row(
    'Cấu tạo',
    chosen.map((m) => m.composition),
  );
  row(
    'Ứng dụng',
    chosen.map((m) => m.application),
  );
  row(
    'Đặc điểm',
    chosen.map((m) => m.benefit),
  );
  // Keep measurements with different test conditions in their original text.
  row(
    'Quy cách từng mẫu',
    chosen.map((m) =>
      m.specs
        .filter((s) => s.value)
        .map((s) => s.label + ': ' + s.value)
        .join('\n'),
    ),
  );

  root.append(table);
}
function quote() {
  picker('quote');
  const root = get('#order');
  root.replaceChildren();
  for (const m of selected('quote')) {
    const row = node('fieldset');
    row.append(node('legend', m.title));
    const values = (notes[m.id] ??= []);
    fields.forEach((field, i) => {
      const label = node('label', field),
        input = node('input');
      input.value = values[i] || '';
      input.maxLength = 200;
      input.oninput = () => {
        values[i] = input.value;
        persist('notes', notes);
        manual.hidden = true;
        get('#copy-order').textContent = 'Sao chép yêu cầu';
      };
      label.append(input);
      row.append(label);
    });
    row.append(action('quote', m.id, 'Bỏ khỏi danh sách'));
    root.append(row);
  }
  const button = get<HTMLButtonElement>('#copy-order');
  button.disabled = !lists.quote.size;
  button.textContent = 'Sao chép yêu cầu';
  button.onclick = () =>
    copy(
      [
        'Chào Hùng MDF, cho mình xin báo giá:',
        ...selected('quote').map((m) =>
          [
            m.title,
            ...fields.flatMap((f, i) => (notes[m.id]?.[i] ? [f + ': ' + notes[m.id][i]] : [])),
          ].join(' · '),
        ),
      ].join('\n'),
      button,
    );
}
function openMode(kind: string) {
  feedback.textContent = '';
  manual.hidden = true;
  get('#studio-heading').textContent = titles[kind];
  for (const section of all('[data-mode]')) section.hidden = section.dataset.mode !== kind;
  if (kind === 'search') {
    query.value = '';
    search();
  }
  if (kind === 'quote') quote();
  if (kind === 'compare') compare();
  if (!dialog.open) dialog.showModal();
  get('.studio-scroll').scrollTop = 0;
  if (kind === 'search') query.focus();
}
function toggle(kind: string, id: string) {
  if (kind === 'save') lists.save = readFavorites();
  const list = lists[kind],
    key = kind === 'save' ? favoriteId(id) : id;
  if (!list.has(key) && kind === 'compare' && list.size >= 4) {
    openMode(kind);
    feedback.textContent = 'Đã chọn 4 mẫu. Bỏ một mẫu để thêm mẫu khác.';
    return;
  }
  if (list.has(key)) {
    list.delete(key);
    if (kind === 'quote') {
      delete notes[id];
      persist('notes', notes);
    }
  } else list.add(key);
  if (kind === 'save') {
    if (!saveFavorites(list)) {
      window.alert('Trình duyệt đang chặn lưu yêu thích.');
      lists.save = readFavorites();
    }
  } else persist(kind, [...list]);
  refresh();
  if (kind === 'quote' || (kind === 'compare' && (dialog.open || list.size >= 2))) openMode(kind);
  const message = get('#live-message');
  message.textContent = '';
  if (kind === 'compare' && !dialog.open && list.size) {
    message.textContent = 'Đã chọn một mẫu. Chọn thêm một mẫu để so sánh.';
    window.setTimeout(() => (message.textContent = ''), 3200);
  }
}
document.addEventListener('click', (e) => {
  if (!(e.target instanceof Element)) return;
  const b = e.target.closest<HTMLElement>('[data-open],[data-list],[data-close]');
  if (!b) {
    if (e.target.closest('#studio a[href]')) dialog.close();
    return;
  }
  e.preventDefault();
  if (b.dataset.open) openMode(b.dataset.open);
  else if (b.dataset.list) toggle(b.dataset.list, b.dataset.id!);
  else dialog.close();
});
document.addEventListener('keydown', (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === 'k' &&
    !document.querySelector('dialog[open]:not(#studio)')
  ) {
    e.preventDefault();
    openMode('search');
  }
});
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
window.addEventListener('pageshow', () => {
  lists.save = readFavorites();
  refresh();
});
refresh();
const field = get<HTMLInputElement>('#tim-vat-lieu');
if (field) {
  const params = new URLSearchParams(location.search);
  const legacy = params.get('vat-lieu');
  if (legacy && byId(legacy)) location.replace(byId(legacy)!.url);
  const filters = Array.from(document.querySelectorAll<HTMLSelectElement>('#facets select'));
  const [group, room, need, thickness] = filters;
  const more = get('#more'),
    drawer = get('#facets'),
    trigger = get('.finder .mobile-filters');
  // Keep the floating chat shortcut clear of controls at the bottom of the screen.
  const library = get('.library');
  const chat = get('.quick-contact');
  if (chat && 'IntersectionObserver' in window) {
    const mobile = matchMedia('(max-width: 1050px)');
    let watcher: IntersectionObserver;
    const watch = () => {
      watcher?.disconnect();
      chat.hidden = false;
      if (!mobile.matches) return;
      watcher = new IntersectionObserver(
        ([entry]) => {
          chat.hidden = entry.isIntersecting && !chat.matches('[open]');
        },
        { rootMargin: '-' + Math.max(0, innerHeight - 82) + 'px 0px 0px 0px' },
      );
      watcher.observe(library);
    };
    watch();
    window.addEventListener('resize', watch);
  }
  const tabs = all('[data-group]');
  tabs.forEach(
    (tab) =>
      (tab.onclick = () => {
        group.value = tab.dataset.group || '';
        changed();
      }),
  );
  let expanded = false;
  function update() {
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(group.value === tab.dataset.group));
    const active = filters.slice(1).filter((f) => f.value).length;
    get('#active-count').textContent = active ? ' (' + active + ')' : '';
    let count = 0;
    for (const card of all('[data-sample]')) {
      const m = byId(card.dataset.sample!)!;
      const use = m.uses.find((u) => u.room === room.value);
      const reason = getReason(m, need.value);
      const match =
        (!thickness.value ||
          m.thickness.includes(thickness.value) ||
          (m.core && Number(thickness.value) >= 8 && Number(thickness.value) <= 17)) &&
        matches(m, field.value) &&
        (!group.value || m.group === group.value) &&
        (!room.value || use) &&
        (!need.value || reason);
      const why = card.querySelector<HTMLElement>('.reason')!;
      why.textContent = use ? use.area + ' · ' + use.reason : reason || '';
      why.hidden = !why.textContent;
      if (match) count++;
      card.hidden = !match || (!expanded && count > 8);
    }
    get('#counts').textContent =
      count +
      ' vật liệu' +
      (thickness.value ? ' · Gồm các dòng có dải độ dày phù hợp. Cần xác nhận quy cách khi đặt hàng.' : '');
    get('#no-material').hidden = !!count;
    more.hidden = count <= 8;
    more.textContent = expanded ? 'Thu gọn' : 'Xem tất cả ' + count + ' vật liệu';
  }
  function getReason(m: Material, need: string) {
    if (need === 'phu') return m.group === 'Bề mặt phủ' ? m.summary : '';
    const token = need === 'am' ? 'chống ẩm' : need === 'vach' ? 'vách' : '';
    return token
      ? [m.summary, m.application, m.benefit, m.title].find((s) => s?.toLowerCase().includes(token))
      : '';
  }
  function read() {
    const q = new URLSearchParams(location.search);
    field.value = q.get('q') || '';
    for (const f of filters) {
      f.value = q.get(f.name) || '';
      if (f.selectedIndex < 0) f.selectedIndex = 0;
    }
    expanded = q.has('all');
    update();
  }
  function write() {
    const url = new URL(location.href);
    for (const [key, value] of [
      ['q', field.value],
      ['all', expanded ? '1' : ''],
      ...filters.map((f) => [f.name, f.value]),
    ]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.search) url.hash = 'vat-lieu';
    history.replaceState(null, '', url);
    update();
  }
  function changed() {
    expanded = false;
    write();
  }
  field.oninput = changed;
  filters.forEach((f) => (f.onchange = changed));
  get('[data-reset]').onclick = () => {
    field.value = '';
    filters.forEach((f) => (f.selectedIndex = 0));
    changed();
  };
  more.onclick = () => {
    expanded = !expanded;
    write();
    if (!expanded) field.scrollIntoView({ block: 'center' });
  };
  function toggleDrawer() {
    const open = drawer.classList.toggle('show');
    trigger.setAttribute('aria-expanded', String(open));
    (open ? group : trigger).focus();
  }
  document.addEventListener('pointerdown', (e) => {
    if (
      drawer.classList.contains('show') &&
      e.target instanceof Node &&
      !drawer.contains(e.target) &&
      !trigger.contains(e.target)
    )
      toggleDrawer();
  });
  drawer.addEventListener('focusout', (e) => {
    if (
      drawer.classList.contains('show') &&
      e.relatedTarget instanceof Node &&
      !drawer.contains(e.relatedTarget) &&
      !trigger.contains(e.relatedTarget)
    ) {
      drawer.classList.remove('show');
      trigger.setAttribute('aria-expanded', 'false');
    }
  });
  all('.mobile-filters').forEach((b) => (b.onclick = toggleDrawer));
  drawer.onkeydown = (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('show')) toggleDrawer();
  };
  window.addEventListener('pageshow', read);
  read();
}
const book = get<HTMLInputElement>('#book-search');
if (book)
  book.oninput = () => {
    let n = 0;
    for (const card of all('.catalogue-index [data-entry]')) {
      card.hidden = !normalize(book.value)
        .split(/\s+/)
        .every((t) => card.dataset.search?.includes(t));
      if (!card.hidden) n++;
    }
    get('#book-count').textContent = n + ' catalogue';
  };
