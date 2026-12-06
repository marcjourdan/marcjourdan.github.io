document.querySelectorAll('.talk-browser').forEach(browser => {
  const list = browser.querySelector('.talk-groups');
  const controls = browser.querySelector('.pub-controls');
  const entries = Array.from(list.querySelectorAll('.talk-entry'));
  const buttons = controls.querySelectorAll('button[data-mode]');

  buttons.forEach(button => button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    const groups = Array.from(new Set(entries.map(entry => entry.dataset[mode])));
    // Entries already run newest first. Show seminars before conferences.
    if (mode === 'venue') groups.sort((a, b) => Number(b === 'Seminar') - Number(a === 'Seminar') || a.localeCompare(b));
    const result = document.createDocumentFragment();
    for (const group of groups) {
      const heading = document.createElement('h2');
      heading.className = 'pub-group';
      heading.textContent = group;
      result.append(heading, ...entries.filter(entry => entry.dataset[mode] === group));
    }
    list.replaceChildren(result);
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  controls.hidden = false;
});
