/** The 24 base visuals, ported from the prototype's VIZ object. */
import { delay, movingDot, svg, text as T } from './primitives';

function compound() {
  let bars = '';
  const points: string[] = [];
  [40, 50, 62, 78, 98, 122].forEach((h, i) => {
    const x = 40 + i * 46;
    bars +=
      `<rect class="fc grow${delay(i * 0.18)}" x="${x}" y="${170 - h}" width="28" height="${h}" rx="5"/>` +
      T(x + 14, 188, `Y${i}`, 'tm');
    points.push(`${x + 14},${170 - h - 8}`);
  });
  return svg(
    T(160, 18, 'Money grows when it compounds') +
      bars +
      `<polyline points="${points.join(' ')}" pathLength="1" class="ss nf draw${delay(0.6)}" stroke-width="2.5"/>`,
  );
}

function discount() {
  let bars = '';
  [100, 91, 83, 75, 68].forEach((h, i) => {
    const x = 110 + i * 42;
    bars +=
      `<rect class="fl" x="${x}" y="60" width="26" height="110" rx="5"/><rect class="fc grow${delay(i * 0.18)}" x="${x}" y="${170 - h}" width="26" height="${h}" rx="5"/>` +
      T(x + 13, 188, `Y${i + 1}`, 'tm');
  });
  return svg(
    T(160, 18, 'Each future $110 is worth less today') +
      `<rect class="fs pulse" x="34" y="78" width="40" height="92" rx="6"/>` +
      T(54, 188, 'Today') +
      bars +
      T(196, 50, 'Grey = cash promised · colour = value today', 'tm'),
  );
}

function donut() {
  return svg(
    `<g transform="rotate(-90 95 105)"><circle cx="95" cy="105" r="62" pathLength="1" class="arc sc len60"/><circle cx="95" cy="105" r="62" pathLength="1" class="arc ss len40" stroke-dashoffset="-.6"/></g>` +
      T(95, 100, 'WACC', 'tm') +
      T(95, 124, '9.0%', 'tb') +
      `<rect x="186" y="52" width="12" height="12" rx="3" class="fc"/>` +
      T(204, 62, 'Equity 60% × 12%', 'tx', 'start') +
      `<rect x="186" y="86" width="12" height="12" rx="3" class="fs"/>` +
      T(204, 96, 'Debt 40% × 6% × (1 − 25%)', 'tx', 'start') +
      `<line x1="186" y1="118" x2="312" y2="118" class="sl" stroke-width="1.5"/>` +
      T(186, 140, '7.2% + 1.8% = 9.0%', 'tx', 'start') +
      T(186, 160, 'Debt is cheaper after tax', 'tm', 'start'),
  );
}

function statements() {
  const box = (x: number, y: number, label: string) =>
    `<rect x="${x}" y="${y}" width="112" height="44" rx="10" class="fsurf sc" stroke-width="2"/>` +
    T(x + 56, y + 27, label);
  const toCashFlow = 'M132,52 L188,52';
  const toBalanceRight = 'M244,74 Q244,152 216,152';
  const toBalanceLeft = 'M76,74 Q76,152 104,152';
  const arrows = [toCashFlow, toBalanceRight, toBalanceLeft]
    .map(
      (p, i) =>
        `<path d="${p}" pathLength="1" class="sm nf draw${delay(i * 0.3)}" stroke-width="2"/>`,
    )
    .join('');
  return svg(
    box(20, 30, 'Income statement') +
      box(188, 30, 'Cash flow') +
      box(104, 130, 'Balance sheet') +
      arrows +
      movingDot(toCashFlow, 2.4, 0) +
      movingDot(toBalanceRight, 2.4, 0.8) +
      movingDot(toBalanceLeft, 2.4, 1.6) +
      T(160, 22, 'Net income', 'tm') +
      T(290, 120, 'Ending cash', 'tm') +
      T(30, 120, 'Retained', 'tm', 'start') +
      T(30, 132, 'earnings', 'tm', 'start'),
  );
}

function balance() {
  return svg(
    `<path d="M160,132 L146,170 L174,170 Z" class="fm"/><g class="rock"><rect x="36" y="128" width="248" height="8" rx="4" class="fc"/><rect x="30" y="86" width="96" height="40" rx="10" class="fsurf sc" stroke-width="2"/>` +
      T(78, 111, 'Assets') +
      `<rect x="186" y="86" width="110" height="40" rx="10" class="fsurf ss" stroke-width="2"/>` +
      T(241, 104, 'Liabilities') +
      T(241, 118, '+ Equity') +
      `</g>` +
      T(160, 40, 'Every transaction keeps both sides equal') +
      T(160, 190, 'Assets = Liabilities + Equity', 'tm'),
  );
}

function allocation() {
  const standard = 'M160,52 C160,96 85,96 85,138';
  const custom = 'M160,52 C160,96 235,96 235,138';
  const dots =
    [0, 1.5].map((t) => movingDot(standard, 3, t, 'fc', 4)).join('') +
    [0, 0.5, 1, 1.5, 2, 2.5].map((t) => movingDot(custom, 3, t, 'fs', 4)).join('');
  return svg(
    `<rect x="104" y="12" width="112" height="40" rx="10" class="fsurf sm" stroke-width="2"/>` +
      T(160, 37, 'Overhead pool') +
      `<path d="${standard}" class="sl nf" stroke-width="2"/><path d="${custom}" class="sl nf" stroke-width="2"/>` +
      dots +
      `<rect x="28" y="138" width="114" height="40" rx="10" class="fsurf sc" stroke-width="2"/>` +
      T(85, 163, 'Standard: $11/unit') +
      `<rect x="178" y="138" width="114" height="40" rx="10" class="fsurf ss" stroke-width="2"/>` +
      T(235, 163, 'Custom: $110/unit') +
      T(160, 196, 'Setups pull most overhead to the complex product', 'tm'),
  );
}

function capacity() {
  const segments = [
    [186.7, 'fc', 1],
    [25.7, 'fc', 0.7],
    [43.8, 'fc', 0.45],
    [23.8, 'fs', 1],
  ] as const;
  let x = 20;
  let bars = '';
  segments.forEach(([width, cls, opacity], i) => {
    bars += `<rect x="${x}" y="78" width="${width}" height="44" class="${cls} growx${delay(i * 0.35)}" opacity="${opacity}"/>`;
    x += width;
  });
  return svg(
    T(160, 30, '480,000 minutes of practical capacity at $1.20 each') +
      `<rect x="20" y="78" width="280" height="44" rx="8" class="fl"/>` +
      bars +
      T(113, 148, 'Orders 320k min', 'tm') +
      T(220, 148, 'Inquiries', 'tm') +
      T(252, 166, 'Credit checks', 'tm') +
      T(288, 148, 'Idle', 'tm') +
      T(160, 190, 'Unused time shows as its own cost: $49,200'),
  );
}

export interface RangeOptions {
  t: string;
  a: string;
  b: string;
  z: string;
}

function range(options: Partial<RangeOptions> = {}) {
  const o: RangeOptions = {
    t: "Seller's minimum vs buyer's maximum",
    a: 'Seller needs at least $40',
    b: 'Buyer pays at most $65',
    z: 'Deal zone',
    ...options,
  };
  return svg(
    T(160, 22, o.t) +
      `<line x1="20" y1="170" x2="300" y2="170" class="sl" stroke-width="2"/><rect x="110" y="48" width="120" height="96" rx="10" class="fs glow" opacity=".18"/>` +
      `<g class="slideR"><rect x="110" y="60" width="190" height="24" rx="12" class="fc"/>` +
      T(205, 76, o.a) +
      `</g><g class="slideL"><rect x="20" y="104" width="210" height="24" rx="12" class="fm"/>` +
      T(125, 120, o.b) +
      `</g><line x1="110" y1="44" x2="110" y2="170" class="ss" stroke-width="2" stroke-dasharray="4 4"/><line x1="230" y1="44" x2="230" y2="170" class="ss" stroke-width="2" stroke-dasharray="4 4"/>` +
      T(170, 188, o.z),
  );
}

export type Bar = readonly [height: number, label: string, cls?: string];
export interface CompareOptions {
  t: string;
  g: ReadonlyArray<readonly [label: string, bars: readonly Bar[]]>;
}

function compare(o: CompareOptions) {
  const groupWidth = 280 / o.g.length;
  let out = '';
  let n = 0;
  o.g.forEach(([label, bars], gi) => {
    const centre = 20 + groupWidth * gi + groupWidth / 2;
    const barWidth = Math.min(36, (groupWidth - 24) / bars.length);
    bars.forEach(([h, value, cls], bi) => {
      const x = centre - (bars.length * barWidth + (bars.length - 1) * 8) / 2 + bi * (barWidth + 8);
      out +=
        `<rect x="${x}" y="${160 - h}" width="${barWidth}" height="${h}" rx="5" class="${cls || (bi ? 'fc' : 'fm')} grow${delay(n++ * 0.2)}"/>` +
        T(x + barWidth / 2, 152 - h, value, 'tm');
    });
    out += T(centre, 182, label);
  });
  return svg(
    T(160, 20, o.t) +
      `<line x1="20" y1="160" x2="300" y2="160" class="sl" stroke-width="2"/>` +
      out,
  );
}

function pm() {
  return svg(
    T(160, 20, 'Change in profit from the special order') +
      `<line x1="20" y1="100" x2="300" y2="100" class="sm" stroke-width="2"/>` +
      `<rect x="70" y="52" width="60" height="48" rx="5" class="fc grow"/>` +
      T(100, 44, '+$16,000') +
      T(100, 118, 'Spare capacity', 'tm') +
      `<rect x="190" y="100" width="60" height="72" rx="5" class="fs grow from-top${delay(0.4)}"/>` +
      T(220, 188, '−$24,000') +
      T(220, 90, 'Running full', 'tm'),
  );
}

export interface BellOptions {
  t: string;
  tail: boolean;
  marker: string;
  zone: string;
}

const bellY = (x: number) => (168 - 118 * Math.exp(-(((x - 160) / 44) ** 2) / 2)).toFixed(1);

function bell(options: Partial<BellOptions> = {}) {
  const o: BellOptions = {
    t: 'How surprising is the result if nothing is going on?',
    tail: true,
    marker: 'Test statistic',
    zone: 'Reject',
    ...options,
  };
  let path = '';
  for (let x = 20; x <= 300; x += 4) path += `${x === 20 ? 'M' : 'L'}${x},${bellY(x)}`;
  let tail = '';
  if (o.tail) {
    let area = 'M248,168';
    for (let x = 248; x <= 300; x += 4) area += `L${x},${bellY(x)}`;
    tail = `<path d="${area} L300,168 Z" class="fs glow"/>` + T(284, 128, o.zone, 'tm');
  }
  const marker = o.marker
    ? `<g class="slideL"><line x1="262" y1="60" x2="262" y2="168" class="ss" stroke-width="2.5"/>` +
      T(262, 54, o.marker) +
      `</g>`
    : '';
  return svg(
    T(160, 20, o.t) +
      `<line x1="20" y1="168" x2="300" y2="168" class="sl" stroke-width="2"/>` +
      tail +
      `<path d="${path}" pathLength="1" class="sc nf draw" stroke-width="3"/>` +
      marker +
      T(160, 188, 'Mean', 'tm'),
  );
}

export interface ScatterOptions {
  t: string;
  x: string;
  y: string;
}

function scatter(options: Partial<ScatterOptions> = {}) {
  const o: ScatterOptions = {
    t: 'Fit the line that best predicts y from x',
    x: 'x',
    y: 'y',
    ...options,
  };
  const points: Array<[number, number]> = [
    [40, 150],
    [58, 140],
    [72, 146],
    [90, 128],
    [104, 132],
    [120, 116],
    [136, 120],
    [150, 104],
    [168, 108],
    [184, 92],
    [200, 96],
    [218, 80],
    [236, 84],
    [252, 70],
    [270, 64],
    [286, 58],
  ];
  return svg(
    T(160, 20, o.t) +
      `<path d="M30,172 L30,36 M30,172 L300,172" class="sl nf" stroke-width="2"/>` +
      points
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" class="fc pop${delay(i * 0.08)}"/>`)
        .join('') +
      `<path d="M34,158 L296,52" pathLength="1" class="ss nf draw${delay(1.3)}" stroke-width="3"/>` +
      T(300, 190, o.x, 'tm', 'end') +
      T(24, 40, o.y, 'tm', 'end'),
  );
}

function scurve() {
  return svg(
    T(160, 20, 'Probability of yes, between 0 and 1') +
      `<path d="M30,172 L300,172 M30,40 L300,40" class="sl nf" stroke-width="1.5" stroke-dasharray="4 4"/>` +
      `<path d="M30,166 C150,166 170,46 300,46" pathLength="1" class="sc nf draw" stroke-width="3"/>` +
      [50, 80, 110, 140]
        .map((x, i) => `<circle cx="${x}" cy="172" r="5" class="fm pop${delay(i * 0.1)}"/>`)
        .join('') +
      [180, 210, 240, 270]
        .map((x, i) => `<circle cx="${x}" cy="40" r="5" class="fs pop${delay(0.4 + i * 0.1)}"/>`)
        .join('') +
      T(308, 44, '1', 'tm', 'start') +
      T(308, 176, '0', 'tm', 'start'),
  );
}

export interface TreeOptions {
  root: string;
  mids: readonly string[];
  leaves: ReadonlyArray<readonly string[]>;
}

function tree(options: Partial<TreeOptions> = {}) {
  const o: TreeOptions = {
    root: 'Decide',
    mids: ['Option A', 'Option B'],
    leaves: [
      ['High 60%', 'Low 40%'],
      ['High 30%', 'Low 70%'],
    ],
    ...options,
  };
  const n = o.mids.length;
  let out = '';
  let leafCount = 0;
  o.mids.forEach((mid, i) => {
    const y = 24 + (152 / n) * (i + 0.5);
    out += `<path d="M58,100 C90,100 90,${y} 124,${y}" pathLength="1" class="sc nf draw${delay(i * 0.2)}" stroke-width="2.5"/>`;
    const leaves = o.leaves[i] ?? [];
    leaves.forEach((leaf, j) => {
      const gap = Math.min(36, 152 / n / Math.max(leaves.length, 1));
      const leafY = y + (j - (leaves.length - 1) / 2) * gap;
      out +=
        `<path d="M196,${y} C214,${y} 214,${leafY} 232,${leafY}" pathLength="1" class="sm nf draw${delay(0.6 + leafCount * 0.15)}" stroke-width="2"/>` +
        T(238, leafY + 4, leaf, 'tm', 'start');
      leafCount++;
    });
    out +=
      `<rect x="124" y="${y - 15}" width="72" height="30" rx="8" class="fsurf sc" stroke-width="2"/>` +
      T(160, y + 4, mid);
  });
  return svg(out + `<circle cx="38" cy="100" r="22" class="fs pulse"/>` + T(38, 104, o.root));
}

export interface CurvesOptions {
  t: string;
  a: string;
  b: string;
  dot: string;
  x: string;
  y: string;
}

function curves(options: Partial<CurvesOptions> = {}) {
  const o: CurvesOptions = {
    t: 'Where demand meets supply',
    a: 'Demand',
    b: 'Supply',
    dot: 'Equilibrium',
    x: 'Quantity',
    y: 'Price',
    ...options,
  };
  return svg(
    T(160, 20, o.t) +
      `<path d="M40,30 L40,172 L300,172" class="sl nf" stroke-width="2"/><path d="M50,46 C120,80 200,140 290,160" pathLength="1" class="sc nf draw" stroke-width="3"/><path d="M50,160 C130,140 200,90 290,44" pathLength="1" class="ss nf draw${delay(0.3)}" stroke-width="3"/>` +
      `<circle cx="168" cy="118" r="8" class="fs pulse"/>` +
      T(168, 102, o.dot) +
      T(290, 150, o.a, 'tm', 'end') +
      T(290, 38, o.b, 'tm', 'end') +
      T(300, 190, o.x, 'tm', 'end') +
      T(34, 36, o.y, 'tm', 'end'),
  );
}

function matrix() {
  const cells = [
    ['2, 2', true],
    ['5, 0', false],
    ['0, 5', false],
    ['4, 4', false],
  ] as const;
  const out = cells
    .map(([value, isNash], i) => {
      const x = 110 + (i % 2) * 95;
      const y = 46 + Math.floor(i / 2) * 62;
      return (
        `<rect x="${x}" y="${y}" width="90" height="56" rx="10" class="${isNash ? 'fs glow' : 'fsurf sl'}" stroke-width="2"/>` +
        T(x + 45, y + 33, value)
      );
    })
    .join('');
  return svg(
    T(160, 20, 'Price war: neither gains by switching alone') +
      T(155, 40, 'B cuts', 'tm') +
      T(250, 40, 'B holds', 'tm') +
      T(100, 78, 'A cuts', 'tm', 'end') +
      T(100, 140, 'A holds', 'tm', 'end') +
      out +
      T(160, 190, 'Nash equilibrium: both cut'),
  );
}

function flow() {
  const line = 'M10,100 L310,100';
  return svg(
    T(160, 24, 'The slowest step sets the pace') +
      `<path d="${line}" class="sl nf" stroke-width="2"/>` +
      [0, 0.6, 1.2, 1.8, 2.4].map((t) => movingDot(line, 3, t, 'fc', 5)).join('') +
      `<rect x="30" y="72" width="70" height="56" rx="10" class="fsurf sm" stroke-width="2"/>` +
      T(65, 104, 'Step 1') +
      `<rect x="138" y="86" width="50" height="28" rx="8" class="fs glow"/>` +
      T(163, 104, 'Step 2') +
      `<rect x="226" y="72" width="70" height="56" rx="10" class="fsurf sm" stroke-width="2"/>` +
      T(261, 104, 'Step 3') +
      [110, 120, 130]
        .map((x, i) => `<circle cx="${x}" cy="140" r="5" class="fs pulse${delay(i * 0.2)}"/>`)
        .join('') +
      T(120, 160, 'Queue', 'tm') +
      T(160, 188, 'Inventory = Throughput × Flow time', 'tm'),
  );
}

export interface WaveOptions {
  t: string;
  rows: readonly string[];
}

function wave(options: Partial<WaveOptions> = {}) {
  const o: WaveOptions = {
    t: 'Small demand swings grow up the chain',
    rows: ['Retailer', 'Wholesaler', 'Factory'],
    ...options,
  };
  const out = o.rows
    .map((label, i) => {
      const centre = 58 + i * 52;
      const amplitude = 6 + i * 11;
      let path = '';
      for (let x = 100; x <= 300; x += 5) {
        const y = (centre - amplitude * Math.sin((x - 100) / 16)).toFixed(1);
        path += `${x === 100 ? 'M' : 'L'}${x},${y}`;
      }
      return (
        `<path d="${path}" pathLength="1" class="${i === 2 ? 'ss' : 'sc'} nf draw${delay(i * 0.3)}" stroke-width="2.5"/>` +
        T(90, centre + 4, label, 'tx', 'end')
      );
    })
    .join('');
  return svg(T(160, 20, o.t) + out);
}

function sml() {
  const points = [
    [90, 122],
    [165, 96],
    [240, 70],
  ] as const;
  return svg(
    T(160, 20, 'Expected return rises with beta') +
      `<path d="M40,30 L40,172 L300,172" class="sl nf" stroke-width="2"/><path d="M40,140 L290,52" pathLength="1" class="sc nf draw" stroke-width="3"/>` +
      points
        .map(
          ([x, y], i) =>
            `<circle cx="${x}" cy="${y}" r="6" class="fc pop${delay(0.8 + i * 0.2)}"/>`,
        )
        .join('') +
      `<circle cx="190" cy="66" r="7" class="fs pulse"/>` +
      T(198, 56, 'Positive alpha', 'tx', 'start') +
      T(46, 134, 'Risk-free', 'tm', 'start') +
      T(300, 190, 'Beta', 'tm', 'end') +
      T(34, 36, 'Return', 'tm', 'end'),
  );
}

function hockey() {
  return svg(
    T(160, 20, 'A call pays nothing below K, then rises') +
      `<path d="M30,150 L300,150 M30,30 L30,172" class="sl nf" stroke-width="2"/><path d="M30,150 L160,150 L290,44" pathLength="1" class="sc nf draw" stroke-width="3.5"/>` +
      `<circle cx="160" cy="150" r="7" class="fs pulse"/>` +
      T(160, 172, 'K (strike)') +
      T(300, 190, 'Share price at expiry', 'tm', 'end') +
      T(36, 36, 'Payoff', 'tm', 'start'),
  );
}

function stack() {
  const columns = [
    [110, 40, 'Entry'],
    [70, 85, 'Year 3'],
    [30, 140, 'Exit'],
  ] as const;
  const out = columns
    .map(([debt, equity, label], i) => {
      const x = 50 + i * 85;
      return (
        `<rect x="${x}" y="${172 - debt}" width="54" height="${debt}" rx="4" class="fm grow${delay(i * 0.3)}"/><rect x="${x}" y="${172 - debt - equity}" width="54" height="${equity}" rx="4" class="fc grow${delay(i * 0.3 + 0.15)}"/>` +
        T(x + 27, 190, label)
      );
    })
    .join('');
  return svg(
    T(140, 18, 'Debt is paid down, equity value grows') +
      out +
      `<rect x="276" y="40" width="10" height="10" class="fc"/>` +
      T(290, 49, 'Equity', 'tm', 'start') +
      `<rect x="276" y="58" width="10" height="10" class="fm"/>` +
      T(290, 67, 'Debt', 'tm', 'start'),
  );
}

function forces() {
  const outer = [
    [160, 30, 'New entrants'],
    [160, 172, 'Substitutes'],
    [56, 100, 'Suppliers'],
    [264, 100, 'Buyers'],
  ] as const;
  const out = outer
    .map(([x, y, label], i) => {
      const dx = 160 - x;
      const dy = 100 - y;
      const length = Math.hypot(dx, dy);
      const ux = dx / length;
      const uy = dy / length;
      return (
        `<path d="M${x + ux * 50},${y + uy * 15} L${160 - ux * 36},${100 - uy * 36}" pathLength="1" class="sm nf draw${delay(i * 0.2)}" stroke-width="2.5"/>` +
        `<rect x="${x - 50}" y="${y - 15}" width="100" height="30" rx="15" class="fsurf sc pulse${delay(i * 0.4)}" stroke-width="2"/>` +
        T(x, y + 4, label)
      );
    })
    .join('');
  return svg(out + `<circle cx="160" cy="100" r="34" class="fs"/>` + T(160, 104, 'Rivalry'));
}

export interface FunnelOptions {
  t: string;
  rows: readonly string[];
}

function funnel(options: Partial<FunnelOptions> = {}) {
  const o: FunnelOptions = {
    rows: ['Segment', 'Target', 'Position'],
    t: 'From the whole market to your customer',
    ...options,
  };
  const layers = [
    [30, 290],
    [70, 250],
    [110, 210],
  ] as const;
  const out = layers
    .map(([a, b], i) => {
      const y = 36 + i * 48;
      return (
        `<path d="M${a},${y} L${b},${y} L${b - 20},${y + 42} L${a + 20},${y + 42} Z" class="fc" opacity="${0.3 + i * 0.25}"/>` +
        T(160, y + 26, o.rows[i] ?? '')
      );
    })
    .join('');
  const drops = [
    [150, 0],
    [170, 0.7],
    [160, 1.4],
  ] as const;
  return svg(
    T(160, 20, o.t) +
      out +
      drops.map(([x, begin]) => movingDot(`M${x},30 L160,186`, 2.1, begin, 'fs', 4)).join(''),
  );
}

function dcf() {
  const bars = [42, 50, 58, 64, 70]
    .map((h, i) => {
      const x = 30 + i * 40;
      return (
        `<rect x="${x}" y="${168 - h}" width="28" height="${h}" rx="5" class="fc grow${delay(i * 0.15)}"/>` +
        T(x + 14, 186, `Y${i + 1}`, 'tm')
      );
    })
    .join('');
  return svg(
    T(160, 18, 'Forecast cash flows + terminal value') +
      bars +
      `<rect x="240" y="48" width="48" height="120" rx="6" class="fs grow${delay(0.9)}"/>` +
      T(264, 186, 'TV') +
      T(130, 62, 'Discount all of it to today', 'tm'),
  );
}

export const VIZ = {
  compound,
  discount,
  donut,
  statements,
  balance,
  allocation,
  capacity,
  range,
  compare,
  pm,
  bell,
  scatter,
  scurve,
  tree,
  curves,
  matrix,
  flow,
  wave,
  sml,
  hockey,
  stack,
  forces,
  funnel,
  dcf,
};
