/**
 * Interactions for the accounting equation article (wide design). The page reads in full without
 * this script; it adds the charts, the stepper, the sandbox, the Apple explorer and the quiz.
 * No style attributes in markup (the CSP blocks them): sizes are set through the CSSOM.
 */
import { $, $$ } from './dom';

const fmt = (n: number) => n.toLocaleString('en-US');
const usd = (n: number) => `$${fmt(n)}`;
const sgn = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

type Part = { k: string; label: string; v: number; m: 'a' | 'l' | 'e' };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  return node;
}

/** Two stacked columns (assets | liabilities + equity), scaled to `max`. */
function drawBalance(
  chart: HTMLElement,
  base: HTMLElement,
  left: Part[],
  right: Part[],
  max: number,
  flash: string[] = [],
  money: (n: number) => string = fmt,
) {
  [left, right].forEach((parts, i) => {
    let col = chart.children[i] as HTMLElement | undefined;
    if (!col) {
      col = el('div', 'fx-col');
      col.append(el('div', 'fx-colstack'));
      chart.append(col);
    }
    const stack = col.firstElementChild as HTMLElement;
    const total = parts.reduce((a, p) => a + p.v, 0);
    stack.style.height = `${(total / max) * 100}%`;
    for (const p of parts) {
      let s = stack.querySelector<HTMLElement>(`[data-k="${p.k}"]`);
      if (!s) {
        s = el('div', `fx-sgm fx-${p.m}`);
        s.dataset['k'] = p.k;
        stack.append(s);
      }
      s.style.flexGrow = String(p.v);
      s.hidden = p.v <= 0;
      s.textContent = p.v > 0 ? `${p.label} ${money(p.v)}` : '';
      s.classList.toggle('fx-flash', flash.includes(p.k));
    }
  });
  const sum = (ps: Part[]) => ps.reduce((a, p) => a + p.v, 0);
  base.replaceChildren();
  const l = el('div', 'fx-a', money(sum(left)));
  l.append(el('small', '', 'Assets'));
  const r = el('div', '', money(sum(right)));
  r.append(el('small', '', 'Liabilities + Equity'));
  base.append(l, r);
  return [sum(left), sum(right)] as const;
}

/** "What moved" chips from "a:Cash +60|e:Share capital +60". */
function chips(box: HTMLElement, spec: string) {
  box.replaceChildren(
    ...spec
      .split('|')
      .filter(Boolean)
      .map((pair) => {
        const [m, text] = pair.split(':') as [string, string];
        return el('span', `fx-mv fx-${m}`, text);
      }),
  );
}

/* ---------- 2. Example: car and savings ---------- */
const repay = $<HTMLButtonElement>('#fxRepay');
if (repay) {
  let repaid = false;
  const draw = () => {
    const savings = repaid ? 3000 : 6000;
    const loan = repaid ? 6000 : 9000;
    drawBalance(
      $('#fxMini')!,
      $('#fxMiniBase')!,
      [
        { k: 'car', label: 'Car', v: 24000, m: 'a' },
        { k: 'sv', label: 'Savings', v: savings, m: 'a' },
      ],
      [
        { k: 'ln', label: 'Loan', v: loan, m: 'l' },
        { k: 'eq', label: 'Yours', v: 21000, m: 'e' },
      ],
      30000,
      repaid ? ['sv', 'ln'] : [],
      usd,
    );
    $('#fxMiniWhy')!.textContent = repaid
      ? 'Savings and the loan both fell by $3,000: $27,000 = $6,000 + $21,000. What is yours did not change.'
      : '$30,000 = $9,000 + $21,000. Press the button to repay part of the loan.';
    repay.textContent = repaid ? 'Undo the repayment' : 'Repay $3,000 of the loan';
    repay.setAttribute('aria-pressed', String(repaid));
  };
  repay.addEventListener('click', () => {
    repaid = !repaid;
    draw();
  });
  draw();
}

/* ---------- 3. Stepper ---------- */
const stepper = $('#fxStepper');
if (stepper) {
  const buttons = $$<HTMLButtonElement>('.fx-steps button', stepper);
  const rows = $$<HTMLTableRowElement>('#fxLedger tbody tr', stepper);
  const prev = $<HTMLButtonElement>('#fxPrev')!;
  const next = $<HTMLButtonElement>('#fxNextStep')!;
  const last = buttons.length;
  let step = 0;
  const go = (i: number) => {
    step = Math.max(0, Math.min(last, i));
    const b = buttons[step - 1];
    const [cash, roaster, beans, bank, supplier, capital, profit] = b
      ? b.dataset['s']!.split(',').map(Number)
      : [0, 0, 0, 0, 0, 0, 0];
    const [A] = drawBalance(
      $('#fxStepChart')!,
      $('#fxStepBase')!,
      [
        { k: 'cash', label: 'Cash', v: cash!, m: 'a' },
        { k: 'mach', label: 'Roaster', v: roaster!, m: 'a' },
        { k: 'stock', label: 'Beans', v: beans!, m: 'a' },
      ],
      [
        { k: 'bank', label: 'Bank', v: bank!, m: 'l' },
        { k: 'supp', label: 'Supplier', v: supplier!, m: 'l' },
        { k: 'cap', label: 'Capital', v: capital!, m: 'e' },
        { k: 're', label: 'Profit', v: profit!, m: 'e' },
      ],
      140,
      b ? flashKeys(b.dataset['moved']!) : [],
    );
    chips($('#fxMoved')!, b?.dataset['moved'] ?? '');
    const why = $('#fxWhy')!;
    why.replaceChildren(
      el('b', '', `Step ${step}. `),
      b?.dataset['why'] ?? 'An empty business. Both sides are zero.',
    );
    $('#fxCheck')!.textContent = `${A} = ${bank! + supplier!} + ${capital! + profit!}  ✓ balanced`;
    buttons.forEach((btn, n) => {
      if (n + 1 === step) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
      btn.classList.toggle('fx-done', n + 1 < step);
    });
    rows.forEach((tr, n) => {
      tr.classList.toggle('fx-on', n + 1 === step);
      tr.classList.toggle('fx-future', n + 1 > step);
    });
    prev.disabled = step === 0;
    next.textContent = step === last ? 'Start again ↺' : 'Next step →';
  };
  const flashKeys = (moved: string) => {
    const map: Record<string, string> = {
      Cash: 'cash',
      Roaster: 'mach',
      Beans: 'stock',
      'Bank loan': 'bank',
      'Owed to supplier': 'supp',
      'Share capital': 'cap',
      'Profit kept': 're',
    };
    return moved.split('|').map((p) => map[p.split(':')[1]!.replace(/ [+−]\d+$/, '')] ?? '');
  };
  buttons.forEach((btn, n) => btn.addEventListener('click', () => go(n + 1)));
  prev.addEventListener('click', () => go(step - 1));
  next.addEventListener('click', () => go(step === last ? 0 : step + 1));
  stepper.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === 'ArrowRight') go(step + 1);
    if (e.key === 'ArrowLeft') go(step - 1);
  });
  go(0);
}

/* ---------- 3b. Sandbox ---------- */
const sandbox = $('#fxSandbox');
if (sandbox) {
  const inputs = $$<HTMLInputElement>('input[type="range"]', sandbox);
  const get = (k: string) => inputs.find((i) => i.dataset['k'] === k)!;
  const out = (k: string, v: number) => {
    $(`#fxO-${k}`)!.textContent = `$${v}k`;
  };
  const val = (k: string) => Number(get(k).value);
  const last: Record<string, number> = {};
  const PAIR: Record<string, (d: number) => string> = {
    inv: (d) => `a:Cash ${sgn(d)}|e:Share capital ${sgn(d)}`,
    loan: (d) => `a:Cash ${sgn(d)}|l:Bank loan ${sgn(d)}`,
    mach: (d) => `a:Cash ${sgn(-d)}|a:Machines ${sgn(d)}`,
    stock: (d) => `a:Stock ${sgn(d)}|l:Owed to supplier ${sgn(d)}`,
    profit: (d) => `a:Cash ${sgn(d)}|e:Profit kept ${sgn(d)}`,
  };
  const draw = (changed?: string, delta = 0) => {
    // Machines can only be bought with cash the business has.
    const mach = get('mach');
    const cap = val('inv') + val('loan') + val('profit');
    mach.max = String(cap);
    if (Number(mach.value) > cap) mach.value = String(cap);
    for (const i of inputs) {
      last[i.dataset['k']!] = Number(i.value);
      out(i.dataset['k']!, Number(i.value));
    }
    const cash = cap - val('mach');
    const [A] = drawBalance(
      $('#fxSbChart')!,
      $('#fxSbBase')!,
      [
        { k: 'c', label: 'Cash', v: cash, m: 'a' },
        { k: 'm', label: 'Machines', v: val('mach'), m: 'a' },
        { k: 's', label: 'Stock', v: val('stock'), m: 'a' },
      ],
      [
        { k: 'b', label: 'Bank', v: val('loan'), m: 'l' },
        { k: 'su', label: 'Supplier', v: val('stock'), m: 'l' },
        { k: 'ca', label: 'Capital', v: val('inv'), m: 'e' },
        { k: 'p', label: 'Profit', v: val('profit'), m: 'e' },
      ],
      300,
    );
    const L = val('loan') + val('stock');
    const E = val('inv') + val('profit');
    const eq = $('#fxSbEq')!;
    eq.replaceChildren(
      el('span', 'fx-a', `$${A}k`),
      ' = ',
      el('span', 'fx-l', `$${L}k`),
      ' + ',
      el('span', 'fx-e', `$${E}k`),
      ' ✓',
    );
    const why = $('#fxSbWhy')!;
    if (changed && delta) {
      chips($('#fxSbMoved')!, PAIR[changed]!(delta));
      why.textContent =
        changed === 'mach'
          ? 'Two assets moved in opposite directions, so the total did not change. The equation still balances.'
          : 'One change on each side, by the same amount. The equation still balances.';
    } else if (!changed) {
      $('#fxSbMoved')!.replaceChildren();
      why.textContent = 'Move any slider. However hard you try, the two sides stay equal.';
    }
  };
  for (const i of inputs) {
    i.addEventListener('input', () => {
      const k = i.dataset['k']!;
      draw(k, Number(i.value) - (last[k] ?? 0));
    });
  }
  $('#fxReset')!.addEventListener('click', () => {
    for (const i of inputs) i.value = i.dataset['v']!;
    draw();
  });
  draw();
}

/* ---------- 4. Apple explorer ---------- */
const explorer = $('#fxExplorer');
if (explorer) {
  const rows = $$<HTMLTableRowElement>('tr[data-k]', explorer);
  const twin = $('#fxTwin')!;
  const total = 364980;
  const sides = { a: el('div', 'fx-colstack'), r: el('div', 'fx-colstack') };
  twin.append(sides.a, sides.r);
  for (const tr of rows) {
    const v = Number(tr.dataset['v']);
    const m = tr.dataset['c']!;
    const s = el('div', `fx-sgm fx-${m}`, v > 20000 ? tr.dataset['short']! : '');
    s.dataset['k'] = tr.dataset['k']!;
    s.style.flex = `${v} 1 0`;
    (m === 'a' ? sides.a : sides.r).append(s);
  }
  const arrowPath = $('#fxArrowPath')!;
  const drawArrow = (k: string) => {
    if (getComputedStyle($('#fxArrow')!).display === 'none') return;
    const box = explorer.getBoundingClientRect();
    const tr = explorer.querySelector(`tr[data-k="${k}"]`)!.getBoundingClientRect();
    const sg = twin.querySelector(`[data-k="${k}"]`)!.getBoundingClientRect();
    const x1 = tr.right - box.left + 4;
    const y1 = tr.top + tr.height / 2 - box.top;
    const x2 = sg.left - box.left - 6;
    const y2 = sg.top + sg.height / 2 - box.top;
    const mx = (x1 + x2) / 2;
    arrowPath.setAttribute('d', `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`);
  };
  let current = '';
  const pick = (k: string) => {
    current = k;
    const tr = rows.find((r) => r.dataset['k'] === k)!;
    rows.forEach((r) => r.classList.toggle('fx-on', r === tr));
    for (const s of $$<HTMLElement>('.fx-sgm', twin)) {
      s.classList.toggle('fx-dim', s.dataset['k'] !== k);
      s.classList.toggle('fx-flash', s.dataset['k'] === k);
    }
    const v = Number(tr.dataset['v']);
    const side = tr.dataset['c'] === 'a' ? 'total assets' : 'liabilities + equity';
    const name = tr.cells[0]!.textContent!.replace('*', '').trim();
    $('#fxExplain')!.replaceChildren(
      el('b', '', `${name}: ${usd(v)}m`),
      el('br', ''),
      `${((v / total) * 100).toFixed(1)}% of ${side}.`,
      el('br', ''),
      tr.dataset['note']!,
    );
    drawArrow(k);
  };
  for (const ev of ['mouseover', 'focusin', 'click'] as const) {
    explorer.addEventListener(ev, (e) => {
      const tr = (e.target as Element).closest<HTMLTableRowElement>('tr[data-k]');
      if (tr && tr.dataset['k'] !== current) pick(tr.dataset['k']!);
    });
  }
  twin.addEventListener('click', (e) => {
    const s = (e.target as Element).closest<HTMLElement>('.fx-sgm');
    if (s) pick(s.dataset['k']!);
  });
  addEventListener('resize', () => current && drawArrow(current));

  const years = $$<HTMLButtonElement>('#fxYears button');
  const split = $('#fxSplit')!;
  const liab = el('div', 'fx-l');
  const eq = el('div', 'fx-e');
  split.append(liab, eq);
  const year = (b: HTMLButtonElement) => {
    const a = Number(b.dataset['a']);
    const e = Number(b.dataset['e']);
    const l = a - e;
    const pe = (e / a) * 100;
    liab.style.flexGrow = String(l);
    eq.style.flexGrow = String(e);
    liab.textContent = `Liabilities ${(100 - pe).toFixed(1)}%`;
    eq.textContent = `Equity ${pe.toFixed(1)}%`;
    for (const y of years) y.setAttribute('aria-pressed', String(y === b));
    $('#fxYearNote')!.textContent =
      `At ${b.dataset['d']}: assets ${usd(a)}m = liabilities ${usd(l)}m + equity ${usd(e)}m. ` +
      'Liabilities are our calculation (assets minus equity).';
  };
  for (const b of years) b.addEventListener('click', () => year(b));
  if (years[0]) year(years[0]);
}

/* ---------- Quiz ---------- */
const quiz = $('#fxQuiz');
if (quiz) {
  const sets = $$<HTMLFieldSetElement>('fieldset', quiz);
  let right = 0;
  let answered = 0;
  for (const fs of sets) {
    fs.addEventListener('change', (e) => {
      if (fs.dataset['done']) return;
      fs.dataset['done'] = '1';
      const answer = Number(fs.dataset['answer']);
      const chosen = Number((e.target as HTMLInputElement).value);
      const ok = chosen === answer;
      answered++;
      if (ok) right++;
      $$('label', fs).forEach((l, n) => {
        if (n === answer) l.classList.add('fx-right');
        else if (n === chosen) l.classList.add('fx-wrong');
      });
      const fb = $('.fx-fb', fs)!;
      fb.replaceChildren(
        el('b', ok ? 'fx-ok' : 'fx-no', ok ? 'Correct. ' : 'Not quite. '),
        fb.dataset['x']!,
      );
      $('#fxScore')!.textContent =
        answered === sets.length ? `You got ${right} of ${sets.length}.` : '';
    });
  }
}
