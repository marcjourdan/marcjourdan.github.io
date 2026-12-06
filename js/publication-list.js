const groupOrder = {
  venue: ['Preprint', 'Journal', 'Conference', 'Thesis', 'Workshop'],
  topic: ['Pure exploration', 'Differential privacy', 'Statistical learning', 'Miscellaneous']
};
const soloGroup = 'Solo-authored';
const compoundFamilyNames = {
  'Aymen Al Marjani': 'Al Marjani',
  'Rianne de Heide': 'de Heide'
};

function familyName(name) {
  return compoundFamilyNames[name] ?? name.slice(name.lastIndexOf(' ') + 1);
}

document.querySelectorAll('.pub-browser').forEach(browser => {
  const controls = browser.querySelector('.pub-controls');
  const list = browser.querySelector('.pub-groups');
  const papers = Array.from(list.querySelectorAll('.pub-entry'));
  const coauthors = new Map(papers.map(paper => {
    const names = JSON.parse(paper.dataset.coauthors);
    return [paper, names.length ? names : [soloGroup]];
  }));
  const buttons = controls.querySelectorAll('[data-mode]');
  const filter = controls.querySelector('select');
  const search = controls.querySelector('input');
  let mode;
  let groups;

  function groupsFor(paper) {
    return mode === 'coauthor' ? coauthors.get(paper) : [paper.dataset[mode]];
  }

  function render() {
    const result = document.createDocumentFragment();
    const query = search.value.trim().toLowerCase();
    const rendered = new Set();
    for (const group of groups) {
      if (filter.value && filter.value !== group) continue;
      const matches = papers.filter(paper => groupsFor(paper).includes(group) &&
        paper.textContent.toLowerCase().includes(query));
      if (!matches.length) continue;
      const heading = document.createElement('h2');
      heading.className = 'pub-group';
      heading.textContent = group;
      result.append(heading);
      for (const paper of matches) {
        if (rendered.has(paper)) {
          const copy = paper.cloneNode(true);
          const cite = copy.querySelector('.js-cite-modal');
          if (cite) {
            // Wowchemy binds the citation handler directly to the original link.
            cite.addEventListener('click', event => {
              event.preventDefault();
              paper.querySelector('.js-cite-modal').click();
            });
          }
          result.append(copy);
        } else {
          result.append(paper);
          rendered.add(paper);
        }
      }
    }
    browser.querySelector('.pub-empty').hidden = result.childElementCount > 0;
    list.replaceChildren(result);
  }

  function groupBy(value) {
    mode = value;
    groups = Array.from(new Set(papers.flatMap(groupsFor))).sort();
    if (mode === 'year') groups.reverse();
    if (mode === 'coauthor') {
      groups.sort((a, b) => {
        if (a === soloGroup) return 1;
        if (b === soloGroup) return -1;
        return familyName(a).localeCompare(familyName(b), 'en') || a.localeCompare(b, 'en');
      });
    }
    const preferredOrder = groupOrder[mode];
    if (preferredOrder) {
      groups = [
        ...preferredOrder.filter(group => groups.includes(group)),
        ...groups.filter(group => !preferredOrder.includes(group))
      ];
    }
    const labels = {year: 'All years', venue: 'All venues', topic: 'All topics', coauthor: 'All coauthors'};
    filter.replaceChildren(new Option(labels[mode], ''), ...groups.map(group => new Option(group, group)));
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    render();
  }

  buttons.forEach(button => button.addEventListener('click', () => groupBy(button.dataset.mode)));
  filter.addEventListener('change', render);
  search.addEventListener('input', render);
  groupBy('year');
  controls.hidden = false;
});
