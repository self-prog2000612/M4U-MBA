/**
 * Subject page: fuzzy topic search. Reads the topics from the page itself (the .node links, their
 * data-aliases and their concept panels), so it needs no per-subject data. Ported from the v2 design.
 */
import { $, $$ } from './dom';

const STOP = new Set(['vs', 'and', 'of', 'the', 'a', 'to', 'in', 'for']);

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const words = (s: string) => norm(s).split(' ').filter(Boolean);

/** Edit distance where swapping two neighbouring letters ("sqaure") counts as one typo. */
function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] | null = null;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j]! + 1,
        cur[j - 1]! + 1,
        prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (prev2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cur[j] = Math.min(cur[j]!, prev2[j - 2]! + 1);
      best = Math.min(best, cur[j]!);
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length]!;
}

/** How well one typed word matches a list of words: exact > prefix > inside > typo. */
function wordScore(q: string, list: string[], full: number, typo: number): number {
  let best = 0;
  for (const w of list) {
    if (w === q) return full;
    if (w.startsWith(q)) best = Math.max(best, full * 0.85);
    else if (q.length > 3 && w.includes(q)) best = Math.max(best, full * 0.6);
    else if (typo && q.length > 3) {
      const tol = q.length > 8 ? 2 : 1;
      // Short words only match whole-word typos; longer words may also match the start of a word.
      if (lev(q, w, tol) <= tol || (q.length > 4 && lev(q, w.slice(0, q.length), tol) <= tol))
        best = Math.max(best, typo);
    }
  }
  return best;
}

const page = $('[data-subject]');
const input = $<HTMLInputElement>('#topicSearch');
if (page && input) {
  const status = $('#topicSearchStatus');

  const topics = $$<HTMLAnchorElement>('.node', page).map((node) => {
    const id = (node.getAttribute('href') ?? '').replace(/^#t-/, '');
    const panel = document.getElementById(`t-${id}`);
    const nameEl = $('.nname', node);
    const first = nameEl?.firstChild;
    const textNode = first && first.nodeType === Node.TEXT_NODE ? first : null;
    const name = textNode?.nodeValue ?? node.textContent ?? '';
    const aliases = node.dataset['aliases'] ?? '';
    const stageBody = node.closest('.stage-body');
    const stageName = (stageBody && $('h3', stageBody)?.textContent) ?? '';
    return {
      node,
      nameEl,
      textNode,
      name,
      nameWords: words(name),
      initials: name
        .split(/[\s-]+/)
        .filter((w) => w && !STOP.has(w.toLowerCase()))
        .map((w) => w[0]!.toLowerCase())
        .join(''),
      alias: words(aliases),
      text: norm(`${name} ${aliases}`),
      body: words(`${(panel && $('.concept', panel)?.textContent) ?? ''} ${stageName}`),
    };
  });
  type Entry = (typeof topics)[number];
  const stages = $$('.road > .stage', page);

  const score = (t: Entry, q: string) => {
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
    if (phrase.length > 2 && ` ${t.text} `.includes(` ${phrase}`)) s += 12; // whole phrase in name or aliases
    let missed = 0;
    for (const w of qw) {
      const v = Math.max(
        wordScore(w, t.nameWords, 10, 6),
        wordScore(w, t.alias, 9, 5),
        wordScore(w, t.body, 3, 0),
      );
      if (!v) missed++;
      s += v;
      if (t.nameWords.some((n) => n.startsWith(w))) s += 1; // prefer topics whose name matches
    }
    return missed && s < 14 ? 0 : s;
  };

  const highlight = (t: Entry, q: string) => {
    if (!t.textNode || !t.nameEl) return;
    const terms = words(q)
      .filter((w) => w.length > 1)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // Rebuild only the visible name text; the hidden ".state" span the roadmap script uses stays.
    const frag = document.createDocumentFragment();
    if (!terms.length) {
      frag.append(t.name);
    } else {
      const re = new RegExp(`(${terms.join('|')})`, 'ig');
      let last = 0;
      for (const m of t.name.matchAll(re)) {
        if (m.index > last) frag.append(t.name.slice(last, m.index));
        const mark = document.createElement('mark');
        mark.textContent = m[0];
        frag.append(mark);
        last = m.index + m[0].length;
      }
      if (last < t.name.length) frag.append(t.name.slice(last));
    }
    const state = $('.state', t.nameEl);
    while (t.nameEl.firstChild && t.nameEl.firstChild !== state)
      t.nameEl.removeChild(t.nameEl.firstChild);
    t.nameEl.insertBefore(frag, t.nameEl.firstChild);
  };

  let best: Entry | null = null;
  const run = () => {
    const q = input.value.trim();
    best = null;
    let bestScore = 0;
    let shown = 0;
    const scores = topics.map((t) => (q ? score(t, q) : 1));
    const top = Math.max(0, ...scores);
    topics.forEach((t, i) => {
      // Hide weak matches when a much stronger one exists.
      const s = scores[i]! && scores[i]! >= top * 0.45 ? scores[i]! : 0;
      t.node.hidden = !s;
      if (s) shown++;
      if (q && s > bestScore) {
        bestScore = s;
        best = t;
      }
      highlight(t, q);
    });
    for (const st of stages) st.hidden = !$('.node:not([hidden])', st);
    if (!status) return;
    if (!q) status.textContent = '';
    else if (!shown)
      status.textContent = `No topic matches “${q}”. Try a shorter word or a short form.`;
    else
      status.textContent = `${shown} of ${topics.length} topics match. Press Enter to open “${(best as Entry | null)?.name.trim() ?? ''}”.`;
  };

  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    const target = best as Entry | null;
    if (e.key === 'Enter' && target) {
      e.preventDefault();
      target.node.click(); // the roadmap script opens the topic's panel
      target.node.focus({ preventScroll: true });
    } else if (e.key === 'Escape') {
      input.value = '';
      run();
    }
  });
  // "/" jumps to the search box, like most sites.
  document.addEventListener('keydown', (e) => {
    const active = document.activeElement?.tagName ?? '';
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(active)) {
      e.preventDefault();
      input.focus();
    }
  });
}
