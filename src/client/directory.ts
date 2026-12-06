for (const directory of document.querySelectorAll<HTMLElement>('[data-directory]')) {
  const search = directory.querySelector<HTMLInputElement>('[data-filter-search]')!;
  const filters = [...directory.querySelectorAll<HTMLButtonElement>('[data-filter-category]')];
  const cards = [...directory.querySelectorAll<HTMLElement>('[data-filter-item]')];
  const groups = [...directory.querySelectorAll<HTMLElement>('[data-filter-group]')];
  const count = directory.querySelector<HTMLElement>('[data-filter-count]')!;
  const empty = directory.querySelector<HTMLElement>('[data-filter-empty]')!;
  const more = directory.querySelector<HTMLButtonElement>('[data-filter-more]');
  const initialLimit = Number(directory.dataset.limit) || cards.length;
  const noun = directory.dataset.noun;
  const params = new URLSearchParams(location.search);
  let category = params.get('category') ?? '';
  let expanded = false;
  if (!filters.some((filter) => filter.dataset.filterCategory === category)) category = '';
  search.value = params.get('q') ?? '';

  function update() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const limited = !expanded && !words.length && !category;
    let matches = 0;
    for (const card of cards) {
      const found = (!category || card.dataset.category === category) &&
        words.every((word) => card.dataset.search?.includes(word));
      if (found) matches++;
      card.hidden = !found || (limited && matches > initialLimit);
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-filter-item]:not([hidden])');
    const visible = limited && matches > initialLimit;
    count.textContent = document.documentElement.lang === 'zh-CN'
      ? `${visible ? `显示 ${initialLimit} 项，共 ` : '共 '}${matches} ${noun === 'guides' ? '篇指南' : noun === 'resources' ? '个资源' : '套设计系统'}`
      : `${visible ? `${initialLimit} of ` : ''}${matches} ${noun}`;
    empty.hidden = matches > 0;
    if (more) more.hidden = !limited || matches <= initialLimit;
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.filterCategory === category));
  }

  search.addEventListener('input', update);
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      category = filter.dataset.filterCategory ?? '';
      update();
    });
  }
  more?.addEventListener('click', () => {
    expanded = true;
    update();
    cards[initialLimit]?.querySelector('a')?.focus();
  });
  if (search.value || category) update();
}
