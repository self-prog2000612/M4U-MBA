// Fuzzy topic search for subject roadmap pages.
// Reads the topics from the page itself (.node links and their .concept-item panels),
// so the same file works on every subject page with no per-subject data.
// Plain JavaScript, no imports: safe to ship as-is next to the Astro bundle.
(function () {
  const page = document.querySelector('[data-subject]');
  const input = document.getElementById('topicSearch');
  if (!page || !input) return;
  const status = document.getElementById('topicSearchStatus');

  // Extra words students type that aren't in a topic's name. Keyed by the topic's panel id
  // (the part after "#t-"). Any node can also carry data-aliases="..." in the HTML.
  const ALIASES = {
    'cost-behaviour': 'fixed variable mixed contribution margin',
    'cost-volume-profit-analysis': 'cvp break even breakeven contribution margin of safety',
    'activity-based-costing': 'abc overhead allocation cost driver activity pool',
    'time-driven-abc': 'tdabc tdabc capacity minutes unused',
    'relevant-costs': 'sunk opportunity cost make or buy special order incremental',
    'cost-management': 'target costing lean kaizen',
    'responsibility-centres': 'responsibility centers cost centre profit centre investment centre',
    'transfer-pricing': 'tp internal price divisions',
    'roi-vs-residual-income': 'return on investment ri residual income',
    'eva': 'economic value added nopat wacc',
    'balanced-scorecard': 'bsc kpi strategy map',
    'variances': 'variance standard costing price efficiency flexible budget',
    'budgets-and-internal-controls': 'budget master budget controls'
  };
  const STOP = new Set(['vs', 'and', 'of', 'the', 'a', 'to', 'in', 'for']);

  const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const words = (s) => norm(s).split(' ').filter(Boolean);

  // Edit distance where swapping two neighbouring letters ("sqaure") counts as one typo.
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev2 = null;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (prev2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
        best = Math.min(best, cur[j]);
      }
      if (best > max) return max + 1;
      prev2 = prev;
      prev = cur;
    }
    return prev[b.length];
  }

  // How well one typed word matches a list of words: exact > prefix > inside > typo.
  function wordScore(q, list, full, typo) {
    let best = 0;
    for (const w of list) {
      if (w === q) return full;
      if (w.startsWith(q)) best = Math.max(best, full * 0.85);
      else if (q.length > 3 && w.includes(q)) best = Math.max(best, full * 0.6);
      else if (typo && q.length > 3) {
        const tol = q.length > 8 ? 2 : 1;
        // Short words only match whole-word typos; longer words may also match the start of a word.
        if (lev(q, w, tol) <= tol || (q.length > 4 && lev(q, w.slice(0, q.length), tol) <= tol)) best = Math.max(best, typo);
      }
    }
    return best;
  }

  const topics = [...page.querySelectorAll('.node')].map((node) => {
    const id = (node.getAttribute('href') || '').replace(/^#t-/, '');
    const panel = document.getElementById('t-' + id);
    const nameEl = node.querySelector('.nname');
    const textNode = nameEl && nameEl.firstChild && nameEl.firstChild.nodeType === 3 ? nameEl.firstChild : null;
    const name = textNode ? textNode.nodeValue : node.textContent;
    const nameWords = words(name);
    const initials = name.split(/[\s-]+/).filter((w) => w && !STOP.has(w.toLowerCase())).map((w) => w[0].toLowerCase()).join('');
    return {
      node, nameEl, textNode, name,
      stage: node.closest('.stage'),
      nameWords,
      initials,
      alias: words((node.dataset.aliases || '') + ' ' + (ALIASES[id] || '')),
      text: norm(name + ' ' + (node.dataset.aliases || '') + ' ' + (ALIASES[id] || '')),
      body: words((panel && panel.querySelector('.concept') ? panel.querySelector('.concept').textContent : '') + ' ' +
        (node.closest('.stage-body') && node.closest('.stage-body').querySelector('h3') ? node.closest('.stage-body').querySelector('h3').textContent : ''))
    };
  });
  const stages = [...page.querySelectorAll('.road > .stage')];

  function score(t, q) {
    const all = words(q);
    if (!all.length) return 1;
    // One-letter pieces ("p value", "a/b", "r squared") match almost everything, so drop them,
    // or join them when the whole query is made of them ("a/b" -> "ab").
    let qw = all.filter((w) => w.length > 1);
    if (!qw.length) qw = [all.join('')];
    const joined = all.join('');
    const phrase = all.join(' ');
    let s = 0;
    if (joined.length > 1 && t.initials.startsWith(joined)) s += 14;
    if (phrase.length > 2 && (' ' + t.text + ' ').includes(' ' + phrase)) s += 12; // whole phrase found in name or aliases
    let missed = 0;
    for (const w of qw) {
      const v = Math.max(wordScore(w, t.nameWords, 10, 6), wordScore(w, t.alias, 9, 5), wordScore(w, t.body, 3, 0));
      if (!v) missed++;
      s += v;
      if (t.nameWords.some((n) => n.startsWith(w))) s += 1; // prefer topics whose name matches
    }
    return missed && s < 14 ? 0 : s;
  }

  function highlight(t, q) {
    if (!t.textNode) return;
    const terms = words(q).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // Rebuild only the visible name text; the hidden ".state" span the roadmap script uses stays untouched.
    const frag = document.createDocumentFragment();
    if (!terms.length) {
      frag.append(t.name);
    } else {
      const re = new RegExp('(' + terms.join('|') + ')', 'ig');
      let last = 0;
      t.name.replace(re, (m, _g, i) => {
        if (i > last) frag.append(t.name.slice(last, i));
        const mark = document.createElement('mark');
        mark.textContent = m;
        frag.append(mark);
        last = i + m.length;
        return m;
      });
      if (last < t.name.length) frag.append(t.name.slice(last));
    }
    while (t.nameEl.firstChild && t.nameEl.firstChild !== t.nameEl.querySelector('.state')) t.nameEl.removeChild(t.nameEl.firstChild);
    t.nameEl.insertBefore(frag, t.nameEl.firstChild);
  }

  let best = null;
  function run() {
    const q = input.value.trim();
    best = null;
    let bestScore = 0;
    let shown = 0;
    const scores = topics.map((t) => (q ? score(t, q) : 1));
    const top = Math.max(0, ...scores);
    topics.forEach((t, i) => {
      // Hide weak matches when a much stronger one exists.
      const s = scores[i] && scores[i] >= top * 0.45 ? scores[i] : 0;
      t.node.hidden = !s;
      if (s) shown++;
      if (q && s > bestScore) { bestScore = s; best = t; }
      highlight(t, q);
    });
    for (const st of stages) st.hidden = !st.querySelector('.node:not([hidden])');
    if (!status) return;
    if (!q) status.textContent = '';
    else if (!shown) status.textContent = `No topic matches “${q}”. Try a shorter word or a short form.`;
    else status.textContent = `${shown} of ${topics.length} topics match. Press Enter to open “${best.name.trim()}”.`;
  }

  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && best) {
      e.preventDefault();
      best.node.click(); // the roadmap script opens the topic's panel
      best.node.focus({ preventScroll: true });
    } else if (e.key === 'Escape') {
      input.value = '';
      run();
    }
  });
  // "/" jumps to the search box, like most sites.
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });
})();
