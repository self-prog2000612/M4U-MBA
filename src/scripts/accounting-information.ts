/**
 * Interactions for the accounting information article (wide design). The page reads in full without
 * this script; it adds the statement matcher, the materiality stepper and sandbox, the NVIDIA reader
 * lens, bars and filing timeline, and the quiz. All data comes from the server-rendered markup.
 * No style attributes in markup (the CSP blocks them): sizes are set through the CSSOM.
 */
import { materiality } from '../lib/materiality';
import { $, $$ } from './dom';

const fmt = (n: number) => n.toLocaleString('en-US');

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
}

/** Fills `target` with text where **marked** parts become <b>. */
function setBold(target: HTMLElement, text: string) {
  target.textContent = '';
  text.split(/\*\*(.+?)\*\*/).forEach((part, i) => {
    if (part) target.append(i % 2 ? el('b', '', part) : document.createTextNode(part));
  });
}

/** A horizontal gauge: fill to `value`, a dashed line at `threshold`, both on a 0..max scale. */
function gauge(g: HTMLElement, value: number, threshold: number, max: number, over: boolean) {
  $('.fx-gfill', g)!.style.width = `${Math.min(100, (value / max) * 100)}%`;
  $('.fx-gline', g)!.style.left = `${(threshold / max) * 100}%`;
  g.classList.toggle('fx-over', over);
}

// ---------- Interactive 1: which statement answers it? ----------
function matcher() {
  const box = $('#fxMatch');
  const items = $$('#fxMatchList li');
  if (!box || !items.length) return;
  const cards = $('.fx-cards', box)!;
  const picks = $$<HTMLButtonElement>('.fx-pick', box);
  const qEl = $('#fxMatchQ')!;
  const whyEl = $('#fxMatchWhy')!;
  const numEl = $('#fxMatchNum')!;
  const nextBtn = $<HTMLButtonElement>('#fxMatchNext')!;
  const scoreEl = $('#fxMatchScore')!;
  const name = (k: string) =>
    $('.fx-stmtname', $(`.fx-stmt[data-st="${k}"]`, box)!)!.textContent!.trim();
  let i = 0;
  let score = 0;
  let done = 0;

  const show = () => {
    const item = items[i]!;
    cards.classList.remove('fx-answered');
    $$('.fx-stmt', box).forEach((c) => c.classList.remove('fx-hit', 'fx-miss'));
    $$('tr.fx-on', box).forEach((r) => r.classList.remove('fx-on'));
    numEl.textContent = `Question ${i + 1} of ${items.length}`;
    qEl.textContent = $('.fx-mq', item)!.textContent;
    whyEl.textContent = 'Pick the statement where you would look.';
    picks.forEach((p) => (p.disabled = false));
    nextBtn.hidden = true;
  };

  picks.forEach((p) =>
    p.addEventListener('click', () => {
      const item = items[i]!;
      const answer = item.dataset.st!;
      const right = p.dataset.st === answer;
      done++;
      if (right) score++;
      cards.classList.add('fx-answered');
      $(`.fx-stmt[data-st="${answer}"]`, box)!.classList.add('fx-hit');
      if (!right) p.closest('.fx-stmt')!.classList.add('fx-miss');
      item.dataset
        .rows!.split(',')
        .forEach((id) => $(`tr[data-row="${id}"]`, box)?.classList.add('fx-on'));
      whyEl.textContent = '';
      whyEl.append(
        el(
          'b',
          right ? 'fx-ok' : 'fx-no',
          right ? '✓ Right. ' : `✗ Not quite: it is the ${name(answer).toLowerCase()}. `,
        ),
        document.createTextNode(item.dataset.why!),
      );
      picks.forEach((q) => (q.disabled = true));
      scoreEl.textContent = `· ${score} of ${done} right`;
      nextBtn.textContent = i < items.length - 1 ? 'Next question →' : 'Start again ↺';
      nextBtn.hidden = false;
      nextBtn.focus();
    }),
  );
  nextBtn.addEventListener('click', () => {
    if (i < items.length - 1) i++;
    else {
      i = 0;
      score = 0;
      done = 0;
      scoreEl.textContent = '';
    }
    show();
    picks[0]?.focus();
  });
  show();
}

// ---------- Interactive 2: five findings ----------
function findings() {
  const box = $('#fxMat');
  if (!box) return;
  const pbt = Number(box.dataset.pbt);
  const btns = $$<HTMLButtonElement>('.fx-steps button', box);
  const rows = $$('#fxMatLedger tbody tr');
  const g = $('#fxMatGauge')!;
  const prev = $<HTMLButtonElement>('#fxMatPrev')!;
  const next = $<HTMLButtonElement>('#fxMatNext')!;
  const verdict = $('#fxMatVerdict')!;
  let cur = 0;

  const go = (i: number) => {
    cur = Math.max(0, Math.min(btns.length - 1, i));
    const b = btns[cur]!;
    const v = Number(b.dataset.v);
    const material = b.dataset.material === '1';
    btns.forEach((x, j) => {
      if (j === cur) x.setAttribute('aria-current', 'step');
      else x.removeAttribute('aria-current');
      x.classList.toggle('fx-done', j < cur);
    });
    rows.forEach((r, j) => {
      r.classList.toggle('fx-on', j === cur);
      r.classList.toggle('fx-future', j > cur);
    });
    gauge(g, v, pbt * 0.05, 200, material);
    $('#fxMatV')!.textContent = `$${v}k`;
    $('#fxMatEq')!.textContent = `${v} ÷ ${fmt(pbt)} = ${((v / pbt) * 100).toFixed(1)}%`;
    $('#fxMatWhy')!.textContent = b.dataset.why!;
    verdict.textContent = material ? '✗ Material' : '✓ Not material';
    verdict.classList.toggle('fx-badchip', material);
    prev.disabled = cur === 0;
    next.disabled = cur === btns.length - 1;
  };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  prev.addEventListener('click', () => go(cur - 1));
  next.addEventListener('click', () => go(cur + 1));
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(cur + 1);
    else if (e.key === 'ArrowLeft') go(cur - 1);
    else return;
    e.preventDefault();
  });
  go(0);
}

// ---------- Interactive 3: you are the auditor ----------
function sandbox() {
  const box = $('#fxMs');
  if (!box) return;
  const sl: Record<string, HTMLInputElement> = {};
  $$<HTMLInputElement>('input[type=range]', box).forEach((s) => (sl[s.dataset.k!] = s));
  const flags = $$<HTMLInputElement>('input[type=checkbox]', box);
  const g = $('#fxMsGauge')!;
  const scale = $('#fxMsScale')!;
  const verdict = $('#fxMsVerdict')!;
  const why = $('#fxMsWhy')!;
  const pt = $('.fx-pt', box)!;
  const pe = $('.fx-pe', box)!;

  const draw = () => {
    const pbt = Number(sl.pbt!.value);
    const err = Number(sl.err!.value);
    const thr = Number(sl.thr!.value);
    for (const s of Object.values(sl)) {
      $(`#fxMO-${s.dataset.k}`, box)!.textContent =
        `${s.dataset.pre}${fmt(Number(s.value))}${s.dataset.suf}`;
    }
    const r = materiality(
      pbt,
      err,
      thr,
      flags.filter((f) => f.checked).map((f) => f.dataset.reason!),
    );
    const max = Math.max(thr * 2, Math.ceil(r.pct / 5) * 5, 10);
    gauge(g, r.pct, thr, max, r.material);
    $('#fxMsPct')!.textContent = `${r.pct.toFixed(1)}%`;
    $('#fxMsLine')!.textContent = `${thr}% = $${fmt(Math.round((pbt * thr) / 100))}k`;
    scale.textContent = '';
    for (let k = 0; k <= 4; k++) {
      const t = (max * k) / 4;
      scale.append(el('span', '', `${t % 1 ? t.toFixed(1) : t}%`));
    }
    const truth = pbt - err;
    pt.style.flexGrow = String(Math.max(truth, 0));
    pe.style.flexGrow = String(Math.min(err, pbt));
    pt.firstElementChild!.textContent = `True profit $${fmt(truth)}k`;
    pe.firstElementChild!.textContent = err / pbt >= 0.15 ? `Error $${err}k` : '';
    $('#fxMsEq')!.textContent = `${err} ÷ ${fmt(pbt)} = ${r.pct.toFixed(1)}%`;
    verdict.textContent =
      err === 0
        ? 'No error found'
        : r.material
          ? '✗ Material: correct it'
          : '✓ Not material on its own';
    verdict.classList.toggle('fx-bad', r.material);
    why.textContent = '';
    r.reasons.forEach((t) => why.append(el('li', '', t)));
  };
  $$('input', box).forEach((i) => i.addEventListener('input', draw));
  $('#fxMsReset')!.addEventListener('click', () => {
    for (const s of Object.values(sl)) s.value = s.dataset.v!;
    flags.forEach((f) => (f.checked = false));
    draw();
  });
  draw();
}

// ---------- Interactive 4: NVIDIA reader lens, bars and filing timeline ----------
function nvidia() {
  const list = $('#fx10k');
  const lenses = $$('#fxLensList li');
  if (!list || !lenses.length) return;
  const btns = $$('#fxLens [data-lens]');
  const pick = (n: number) => {
    const L = lenses[n]!;
    const on = L.dataset.items!.split(',');
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
    list.classList.add('fx-lensing');
    $$('li', list).forEach((li) => li.classList.toggle('fx-on', on.includes(li.dataset.item!)));
    $('#fxLensQ')!.textContent = `“${L.dataset.q}”`;
    setBold($('#fxLensA')!, L.dataset.a!);
  };
  btns.forEach((b, j) => b.addEventListener('click', () => pick(j)));
  pick(0);

  // Bars: revenue, net income and cash from operations for each year, read from the table.
  const bars = $('#fxBars')!;
  const series = (['rev', 'ni', 'ocf'] as const).map((k) =>
    $$('td', $(`#fxNvTbl tr[data-bar="${k}"]`)!).map((td) => Number(td.dataset.v)),
  );
  const years = $$('#fxNvTbl thead th')
    .slice(1)
    .map((th) => th.textContent!.trim());
  const max = Math.max(...series.flat()) * 1.02;
  years.forEach((y, yi) => {
    const grp = el('div', 'fx-bargrp');
    const cols = el('div', 'fx-barcols');
    ['fx-l', 'fx-l fx-solid', 'fx-e'].forEach((cls, si) => {
      const v = series[si]![yi]!;
      const bar = el('div', `fx-bar ${cls}`);
      bar.append(el('span', '', `$${Math.round(v / 1000)}bn`));
      bar.dataset.h = String((v / max) * 100);
      cols.append(bar);
    });
    grp.append(cols, el('div', 'fx-baryr', y));
    bars.append(grp);
  });
  const tl = $('#fxTl')!;
  $$('.fx-tlm', tl).forEach((m) => (m.style.left = `${Number(m.dataset.d)}%`));
  const grow = () => {
    $$('.fx-bar', bars).forEach((b) => (b.style.height = `${b.dataset.h}%`));
    $('.fx-tlfill', tl)!.style.width = '31%';
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        grow();
        io.disconnect();
      }
    });
    io.observe(bars);
  } else grow();
}

// ---------- Check yourself ----------
function quiz() {
  const box = $('#fxQuiz');
  if (!box) return;
  const sets = $$<HTMLFieldSetElement>('fieldset', box);
  const score = $('#fxScore')!;
  box.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const fs = input.closest('fieldset')!;
    const right = input.value === fs.dataset.answer;
    $$('label', fs).forEach((l) => l.classList.remove('fx-right', 'fx-wrong'));
    input.closest('label')!.classList.add(right ? 'fx-right' : 'fx-wrong');
    const fb = $('.fx-fb', fs)!;
    fb.textContent = '';
    fb.append(
      el('b', right ? 'fx-ok' : 'fx-no', right ? '✓ Correct. ' : '✗ Not quite. '),
      document.createTextNode(fb.dataset.x!),
    );
    const answered = sets.filter((s) => $('input:checked', s));
    const n = answered.filter(
      (s) => $<HTMLInputElement>('input:checked', s)!.value === s.dataset.answer,
    ).length;
    score.textContent =
      answered.length === sets.length ? `You got ${n} of ${sets.length} right.` : '';
  });
}

matcher();
findings();
sandbox();
nvidia();
quiz();
