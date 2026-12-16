import { normalize } from './search';

export function bindMaterialExplorer(root: HTMLElement) {
  const controls = root.querySelector<HTMLElement>('[data-material-controls]');
  const status = root.querySelector<HTMLElement>('[data-material-status]');
  const groups = [...root.querySelectorAll<HTMLButtonElement>('[data-material-group]')];
  const choices = [...root.querySelectorAll<HTMLButtonElement>('[data-material-choice]')];
  const optionGroups = [...root.querySelectorAll<HTMLElement>('[data-material-options]')];
  const panels = new Map([...root.querySelectorAll<HTMLElement>('[data-material-panel]')]
    .map((panel) => [panel.dataset.materialPanel, panel] as const));
  if (!controls || !status || !choices.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const previousChoices = new Map<string, HTMLButtonElement>();
  const previousOptions = new Map<HTMLButtonElement, string>();
  const panelOrder = [...panels.values()];
  let activePanel: HTMLElement | undefined;
  let motion: Animation[] = [];

  const show = (choice: HTMLButtonElement, animate: boolean, option?: string) => {
    const id = option ?? previousOptions.get(choice) ?? choice.dataset.materialChoice;
    const next = panels.get(id);
    const group = choice.dataset.choiceGroup;
    if (!id || !next || !group || next === activePanel) return;
    const direction = activePanel && panelOrder.indexOf(next) < panelOrder.indexOf(activePanel) ? -1 : 1;
    activePanel = next;
    previousChoices.set(group, choice);
    previousOptions.set(choice, id);
    for (const control of groups) {
      control.setAttribute('aria-pressed', String(control.dataset.materialGroup === group));
    }
    for (const control of choices) {
      control.hidden = control.dataset.choiceGroup !== group;
      control.setAttribute('aria-pressed', String(control === choice));
    }
    for (const optionGroup of optionGroups) {
      optionGroup.hidden = optionGroup.dataset.materialOptions !== choice.dataset.materialChoice;
      for (const button of optionGroup.querySelectorAll<HTMLButtonElement>('[data-material-option]')) {
        button.setAttribute('aria-pressed', String(button.dataset.materialOption === id));
      }
    }
    for (const animation of motion) animation.cancel();
    motion = [];
    for (const panel of panels.values()) panel.hidden = panel !== next;
    if (!animate) return;
    status.textContent = 'Đang xem ' + next.querySelector('h3')?.textContent;
    for (const image of next.querySelectorAll('img')) image.loading = 'eager';
    const url = new URL(window.location.href);
    url.searchParams.set('vat-lieu', id);
    url.hash = 'vat-lieu';
    history.replaceState(history.state, '', url);
    if (reduced.matches) return;

    const easing = 'cubic-bezier(.22,1,.36,1)';
    const visual = next.querySelector('.material-visual');
    const copy = next.querySelector('.material-copy');
    if (visual) motion.push(visual.animate([
      { clipPath: direction > 0 ? 'inset(0 9% 0 0)' : 'inset(0 0 0 9%)', opacity: .52 },
      { clipPath: 'inset(0)', opacity: 1 },
    ], { duration: 420, easing }));
    if (copy) motion.push(copy.animate([
      { opacity: .3, transform: `translateX(${direction * 14}px)` },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 350, easing }));
  };

  const showGroup = (group: HTMLButtonElement) => {
    const id = group.dataset.materialGroup;
    if (!id) return;
    const choice = previousChoices.get(id) || choices.find((button) => button.dataset.choiceGroup === id);
    if (choice) void show(choice, true);
  };

  // Native buttons handle Enter and Space. Arrow keys also move within each control group.
  const bindKeys = (buttons: HTMLButtonElement[], select: (button: HTMLButtonElement) => void) => {
    for (const button of buttons) {
      button.addEventListener('keydown', (event) => {
        const visible = buttons.filter((item) => !item.hidden);
        const index = visible.indexOf(button);
        const destinations: Record<string, number> = {
          Home: 0, End: visible.length - 1,
          ArrowLeft: (index - 1 + visible.length) % visible.length,
          ArrowRight: (index + 1) % visible.length,
        };
        const next = visible[destinations[event.key]];
        if (!next) return;
        event.preventDefault();
        next.focus();
        select(next);
      });
    }
  };

  controls.hidden = false;
  const choiceById = new Map(choices.map((button) => [button.dataset.materialChoice, button]));
  for (const group of groups) group.addEventListener('click', () => showGroup(group));
  for (const choice of choices) choice.addEventListener('click', () => { void show(choice, true); });
  bindKeys(groups, showGroup);
  bindKeys(choices, (choice) => { void show(choice, true); });
  for (const optionGroup of optionGroups) {
    const choice = choices.find((button) => button.dataset.materialChoice === optionGroup.dataset.materialOptions);
    if (!choice) continue;
    const options = [...optionGroup.querySelectorAll<HTMLButtonElement>('[data-material-option]')];
    const select = (button: HTMLButtonElement) => { void show(choice, true, button.dataset.materialOption); };
    for (const button of options) choiceById.set(button.dataset.materialOption, choice);
    for (const button of options) button.addEventListener('click', () => select(button));
    bindKeys(options, select);
  }
  const requestedId = new URLSearchParams(window.location.search).get('vat-lieu') ?? undefined;
  const requestedChoice = choiceById.get(requestedId);
  show(requestedChoice ?? choices[0], false, requestedChoice ? requestedId : undefined);

  if (navigator.clipboard?.writeText) {
    for (const button of root.querySelectorAll<HTMLButtonElement>('[data-material-copy]')) {
      const feedback = button.parentElement?.querySelector('[data-material-copy-feedback]');
      const id = button.dataset.materialCopy;
      if (!feedback || !id) continue;
      button.hidden = false;
      button.addEventListener('click', async () => {
        const url = new URL(location.href);
        url.searchParams.set('vat-lieu', id);
        url.hash = 'vat-lieu';
        try {
          await navigator.clipboard.writeText(url.href);
          feedback.textContent = 'Đã sao chép liên kết.';
        } catch {
          feedback.textContent = 'Trình duyệt chưa cho phép sao chép.';
        }
      });
    }
  }

  const form = controls.querySelector<HTMLFormElement>('[data-material-search]');
  const input = form?.querySelector('input');
  const results = form?.querySelector<HTMLElement>('[data-material-search-results]');
  const feedback = form?.querySelector<HTMLElement>('[data-material-search-feedback]');
  if (!form || !input || !results || !feedback) return;
  const resultButtons = [...results.querySelectorAll<HTMLButtonElement>('[data-material-result]')];
  const filter = () => {
    const query = normalize(input.value).trim();
    const words = query.split(/\s+/).filter(Boolean);
    const score = ({ dataset }: HTMLButtonElement) => {
      const name = dataset.materialName ?? '';
      if (name === query) return 3;
      if (name.split(/\s+/).includes(query)) return 2;
      return Number(words.every((word) => name.includes(word)));
    };
    const matches = words.length ? resultButtons.filter((button) =>
      words.every((word) => button.dataset.materialTerms?.includes(word))).sort((a, b) => score(b) - score(a)) : [];
    for (const button of resultButtons) {
      if (button.parentElement) button.parentElement.hidden = !matches.includes(button);
    }
    for (const button of matches) {
      if (button.parentElement) results.append(button.parentElement);
    }
    results.hidden = matches.length === 0;
    feedback.textContent = words.length > 0 && !matches.length ? 'Không tìm thấy vật liệu phù hợp.' : '';
    return matches;
  };
  const pick = (button: HTMLButtonElement) => {
    const id = button.dataset.materialResult;
    const choice = choiceById.get(id);
    if (!choice) return;
    input.value = '';
    filter();
    input.focus({ preventScroll: true });
    show(choice, true, id);
  };
  input.addEventListener('input', filter);
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' || results.hidden) return;
    event.preventDefault();
    results.querySelector<HTMLButtonElement>('li:not([hidden]) button')?.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const first = filter()[0];
    if (first) pick(first);
  });
  form.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !input.value) return;
    event.preventDefault();
    input.value = '';
    filter();
    input.focus();
  });
  for (const button of resultButtons) button.addEventListener('click', () => pick(button));
}

