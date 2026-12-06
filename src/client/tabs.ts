for (const list of document.querySelectorAll<HTMLElement>('[data-tablist]')) {
  const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role=tab]'));
  function select(index: number, focus = false) {
    tabs.forEach((tab, current) => {
      const selected = index === current;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
      document.getElementById(tab.getAttribute('aria-controls')!)!.hidden = !selected;
    });
    if (focus) tabs[index].focus();
    list.dispatchEvent(new CustomEvent('tab-selected', { detail: tabs[index] }));
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', (event) => {
      const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next, true);
    });
  });
}
