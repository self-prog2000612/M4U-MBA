/** Every number in a guide's or article's worked example is recomputed here, and checked against the text. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  activityRate,
  efficiencyVariance,
  eva,
  irr,
  npv,
  priceVariance,
  specialOrderProfit,
  tStatistic,
  twoSidedP,
  wacc,
} from '../../src/lib/finance';
import { materiality } from '../../src/lib/materiality';

describe('finance helpers', () => {
  it('reports no IRR when NPV never changes sign', () => {
    expect(irr([100, 100])).toBeNaN();
  });
});

/** Article bodies are Astro components; compare their text with whitespace collapsed. */
const articleText = (file: string) =>
  readFileSync(`src/components/articles/${file}.astro`, 'utf8').replace(/\s+/g, ' ');
const articleSays = (file: string, ...phrases: string[]) => {
  const body = articleText(file);
  for (const phrase of phrases) expect(body, `${file} should say "${phrase}"`).toContain(phrase);
};

describe('Activity-based costing article', () => {
  const A = 'activity-based-costing';

  it('dinner bill: equal split hides who ate what', () => {
    const ate = [300, 1500, 1500, 1500];
    const total = ate.reduce((a, b) => a + b, 0);
    expect(total).toBe(4800);
    expect(total / 4).toBe(1200);
    expect(ate.map((x) => total / 4 - x)).toEqual([900, -300, -300, -300]);
    articleSays(A, '₹4,800', '₹1,200', '+₹900', '−₹300');
  });

  // Crestline Pumps
  const S = { units: 10000, mh: 20000, setups: 20, insp: 100, price: 110, direct: 50 };
  const C = { units: 1000, mh: 4000, setups: 60, insp: 300, price: 220, direct: 80 };
  const pools = { setups: 240000, insp: 120000, mh: 240000 };
  const overhead = pools.setups + pools.insp + pools.mh;

  it('traditional costing: one machine-hour rate', () => {
    expect(overhead).toBe(600000);
    const rate = overhead / (S.mh + C.mh);
    expect(rate).toBe(25);
    const sCost = S.direct + (S.mh / S.units) * rate;
    const cCost = C.direct + (C.mh / C.units) * rate;
    expect([sCost, cCost]).toEqual([100, 180]);
    expect(
      [(S.price - sCost) / S.price, (C.price - cCost) / C.price].map((x) => Math.round(x * 100)),
    ).toEqual([9, 18]);
    expect([(S.price - sCost) * S.units, (C.price - cCost) * C.units]).toEqual([100000, 40000]);
    articleSays(
      A,
      '$600,000 ÷ 24,000 hours = <b>$25 per machine hour</b>',
      '2 h × $25 = $50',
      '4 h × $25 = $100',
      '$10 (9%)',
      '$40 (18%)',
    );
  });

  it('activity rates and ABC overhead', () => {
    const rSet = activityRate(pools.setups, S.setups + C.setups);
    const rIns = activityRate(pools.insp, S.insp + C.insp);
    const rMh = activityRate(pools.mh, S.mh + C.mh);
    expect([rSet, rIns, rMh]).toEqual([3000, 300, 10]);
    const sOh = S.setups * rSet + S.insp * rIns + S.mh * rMh;
    const cOh = C.setups * rSet + C.insp * rIns + C.mh * rMh;
    expect([sOh, cOh]).toEqual([290000, 310000]);
    expect(sOh + cOh).toBe(overhead);
    expect([sOh / S.units, cOh / C.units]).toEqual([29, 310]);
    articleSays(
      A,
      '$3,000 per setup',
      '$300 per inspection',
      '$10 per machine hour',
      '20 × $3,000 = $60,000',
      '60 × $3,000 = $180,000',
      '100 × $300 = $30,000',
      '300 × $300 = $90,000',
      '20,000 × $10 = $200,000',
      '4,000 × $10 = $40,000',
      '$290,000',
      '$310,000',
    );
  });

  it('comparison, the $210,000 shift and the decisions', () => {
    const sAbc = S.direct + 29;
    const cAbc = C.direct + 310;
    expect([sAbc, cAbc]).toEqual([79, 390]);
    expect([S.price - sAbc, C.price - cAbc]).toEqual([31, -170]);
    expect([(S.price - sAbc) * S.units, (C.price - cAbc) * C.units]).toEqual([310000, -170000]);
    expect(310000 - 170000).toBe(100000 + 40000);
    expect(310000 - 100000).toBe(210000);
    expect(Math.round(((S.price - sAbc) / S.price) * 100)).toBe(28);
    expect(C.units * C.price).toBe(220000);
    const contribution = C.units * (C.price - C.direct);
    expect(contribution).toBe(140000);
    expect(contribution).toBeLessThan(310000);
    expect(95 - sAbc).toBe(16);
    expect(Math.round((cAbc / C.price) * 100)).toBe(177);
    articleSays(
      A,
      '$79',
      '$390',
      '−$170',
      '−$170,000',
      '$140,000',
      '28% per unit',
      '$210,000',
      '$220,000 of revenue',
      '$80,000 of direct cost',
      '$140,000 of contribution',
      'you still make $16',
      '177% of its $220 price',
    );
  });
});

/** Rounds to whole cents, so money compares exactly. */
const cents = (x: number) => Math.round(x * 100) / 100;
const pct = (x: number, dp = 0) => Number((x * 100).toFixed(dp));

describe('Cost-volume-profit analysis article', () => {
  const A = 'cost-volume-profit-analysis';
  it('lemonade stall', () => {
    const cm = 50 - 20;
    expect(cm).toBe(30);
    expect(600 / cm).toBe(20);
    expect((30 - 20) * cm).toBe(300);
    expect(10 * cm - 600).toBe(-300);
    expect([20 + 600 / 20, 20 + 600 / 30]).toEqual([50, 40]);
    articleSays(
      A,
      '₹50 − ₹20 = <b>₹30</b>',
      '₹600 ÷ ₹30 = <b>20 cups</b>',
      '<b>₹300</b>',
      'it is ₹50',
      'it is ₹40',
    );
  });
  const price = 5,
    vc = 2,
    fixed = 9000;
  const profit = (cups: number, p = price, f = fixed) => cups * (p - vc) - f;
  it('Brightcup: contribution, break-even, target profit and margin of safety', () => {
    expect(price - vc).toBe(3);
    expect((price - vc) / price).toBe(0.6);
    expect(fixed / 3).toBe(3000);
    expect(fixed / 0.6).toBeCloseTo(15000, 6);
    expect((fixed + 3000) / 3).toBe(4000);
    expect(pct((4500 - 3000) / 4500, 1)).toBe(33.3);
    expect([2000, 3000, 4000, 4500].map((c) => [c * 5, c * 2, c * 3, profit(c)])).toEqual([
      [10000, 4000, 6000, -3000],
      [15000, 6000, 9000, 0],
      [20000, 8000, 12000, 3000],
      [22500, 9000, 13500, 4500],
    ]);
    articleSays(
      A,
      '$5 − $2 = $3',
      '$3 ÷ $5 = 60%',
      '$9,000 ÷ $3 = 3,000 cups',
      '$9,000 ÷ 60% = $15,000',
      '($9,000 + $3,000) ÷ $3 = 4,000 cups',
      '(4,500 − 3,000) ÷ 4,500 = 33.3%',
      '−$3,000',
      '$22,500',
      '$13,500',
    );
  });
  it('what-ifs and operating leverage', () => {
    expect(fixed / 2.5).toBe(3600);
    expect(profit(4500, 4.5)).toBe(2250);
    expect((fixed + 1500) / 3).toBe(3500);
    expect(profit(4500, 5, fixed + 1500)).toBe(3000);
    expect((fixed + 4500) / 2.5).toBe(5400);
    expect(5400 / 4500 - 1).toBeCloseTo(0.2, 10);
    expect(13500 / 4500).toBe(3);
    expect(profit(4950)).toBe(5850);
    expect(5850 / 4500 - 1).toBeCloseTo(0.3, 10);
    articleSays(
      A,
      '3,600',
      '$2,250',
      '$10,500',
      '3,500',
      '<b>5,400 cups</b>',
      '20% more customers',
      'by 30%, to $5,850',
    );
  });
  it('after-tax target and two products', () => {
    expect(3000 / 0.75).toBe(4000);
    expect(Math.ceil((9000 + 4000) / 3)).toBe(4334);
    expect(3 * 3 + 2.5).toBe(11.5);
    expect(Math.round(9000 / 11.5)).toBe(783);
    expect(783 * 3).toBe(2349);
    articleSays(
      A,
      '$3,000 ÷ 0.75 = $4,000',
      '<b>4,334 cups</b>',
      '3 × $3 + $2.50 = $11.50',
      '$9,000 ÷ $11.50 = 782.6',
      '2,349 coffees and 783 pastries',
    );
  });
  it('airlines: IATA figures and the rough break-even load factor', () => {
    expect(pct(30.5 / 996, 1)).toBe(3.1);
    expect(pct(0.825 * (936 / 996), 1)).toBe(77.5);
    expect(Math.round(82.5 - 77.5)).toBe(5);
    articleSays(
      A,
      '$996 billion',
      '$59.9 billion',
      '$936 billion',
      '$30.5 billion, a 3.1% margin',
      '82.5%',
      '$6.14 per passenger',
      '5.7%',
      'over 9%',
      '82.5% × ($936 billion ÷ $996 billion) ≈ 77.5%',
      'about 5 percentage points',
    );
  });
});

describe('Absorption vs variable costing article', () => {
  const A = 'absorption-vs-variable-costing';
  const P = 50,
    VM = 20,
    VS = 2,
    FOH = 10000,
    FSA = 5000;
  const absorption = (made: number, sold: number, unitFixed = FOH / made) =>
    sold * P - sold * (VM + unitFixed) - sold * VS - FSA;
  const variable = (sold: number) => sold * (P - VM - VS) - FOH - FSA;
  it('bakery', () => {
    expect(1000 / 100).toBe(10);
    expect([20 * 15, 20 * 25, 20 * 25 - 20 * 15]).toEqual([300, 500, 200]);
    articleSays(
      A,
      '20 × ₹15 = ₹300',
      '₹10 of oven (₹1,000 ÷ 100)',
      '₹25 each, ₹500',
      '₹200 of Monday’s oven cost',
    );
  });
  it('year 1: make 1,000, sell 800', () => {
    expect(FOH / 1000).toBe(10);
    expect(absorption(1000, 800)).toBe(9400);
    expect(variable(800)).toBe(7400);
    expect(absorption(1000, 800) - variable(800)).toBe(200 * 10);
    expect([800 * 30, 40000 - 24000, 800 * 2, 40000 - 16000 - 1600]).toEqual([
      24000, 16000, 1600, 22400,
    ]);
    expect([200 * 30, 200 * 20]).toEqual([6000, 4000]);
    articleSays(
      A,
      '$10,000 ÷ 1,000 units = $10',
      '$20 + $10 = $30',
      '>9,400<',
      '>7,400<',
      '>22,400<',
      '>−24,000<',
      '$9,400 − $7,400 = <b>$2,000</b>',
      'Closing stock is $6,000 (200 × $30)',
      '$4,000 (200 × $20)',
    );
  });
  it('year 2 reverses the gap, and two years agree', () => {
    const abs2 = 1200 * P - 1200 * 30 - 1200 * VS - FSA;
    expect(abs2).toBe(16600);
    expect(variable(1200)).toBe(18600);
    expect(9400 + abs2).toBe(7400 + variable(1200));
    expect(9400 + abs2).toBe(26000);
    articleSays(
      A,
      '1,200 × $30 = −$36,000',
      '1,200 × $20 = −$24,000',
      '$16,600',
      '$18,600',
      '$26,000',
    );
  });
  it('overproduction lifts absorption profit by $4,000', () => {
    expect(FOH / 2000).toBe(5);
    expect(absorption(2000, 800)).toBe(13400);
    expect(absorption(2000, 800) - absorption(1000, 800)).toBe(4000);
    expect([1200 * 5, 200 * 10, 1000 * VM]).toEqual([6000, 2000, 20000]);
    articleSays(
      A,
      '$10,000 ÷ 2,000 = $5',
      'unit cost = $25',
      '$40,000 − (800 × $25) − $1,600 − $5,000 = $13,400',
      'jumps by $4,000',
      '$6,000 of fixed overhead',
      '$20,000 more',
    );
  });
  it('car makers', () => {
    articleSays(A, '2005 to 2006', '1% of rebate', '2% fall', 'APEAL');
  });
});

describe('Time-driven ABC article', () => {
  const A = 'time-driven-abc';
  it('phone plan', () => {
    expect(600 / 1000).toBe(0.6);
    expect([400 * 0.6, 300 * 0.6]).toEqual([240, 180]);
    expect(Math.round((400 / 700) * 100)).toBe(57);
    expect([Math.round((600 * 400) / 700), Math.round((600 * 300) / 700)]).toEqual([343, 257]);
    articleSays(
      A,
      '₹0.60',
      '400 × ₹0.60 = ₹240',
      '300 × ₹0.60 = ₹180',
      'cost ₹180',
      '₹343',
      '₹257',
    );
  });
  it('$1.20 a minute with $49,200 unused', () => {
    const practical = 20 * 30000 * 0.8;
    const rate = activityRate(576_000, practical);
    expect(practical).toBe(480000);
    expect(rate).toBeCloseTo(1.2, 10);
    expect(500 * 60).toBe(30000);
    const rows = [
      [8, 40000],
      [44, 1000],
      [50, 1500],
    ] as const;
    expect(rows.map(([m]) => cents(m * rate))).toEqual([9.6, 52.8, 60]);
    expect(rows.map(([m, v]) => m * v)).toEqual([320000, 44000, 75000]);
    expect(rows.map(([m, v]) => Math.round(m * v * rate))).toEqual([384000, 52800, 90000]);
    const used = rows.reduce((t, [m, v]) => t + m * v, 0);
    expect(used).toBe(439000);
    expect(practical - used).toBe(41000);
    expect(Math.round((practical - used) * rate)).toBe(49200);
    expect(pct((practical - used) / practical, 1)).toBe(8.5);
    articleSays(
      A,
      '30,000 × 80% = 24,000',
      '20 × 24,000 = 480,000',
      '$576,000 ÷ 480,000 = $1.20',
      '$9.60',
      '$52.80',
      '$60.00',
      '$384,000',
      '$52,800',
      '$90,000',
      '439,000',
      '41,000',
      'about 8.5%',
      '<b>$49,200</b>',
    );
  });
  it('survey shares overstate every activity', () => {
    const shares = [0.7, 0.1, 0.2].map((s) => Math.round(576000 * s));
    expect(shares).toEqual([403200, 57600, 115200]);
    expect([403200 / 40000, 57600 / 1000, 115200 / 1500]).toEqual([10.08, 57.6, 76.8]);
    articleSays(
      A,
      '($403,200 ÷ 40,000)',
      '$10.08',
      '($57,600 ÷ 1,000)',
      '$57.60',
      '($115,200 ÷ 1,500)',
      '$76.80',
    );
  });
  it('time equation', () => {
    expect([cents(8 * 1.2), cents(13 * 1.2)]).toEqual([9.6, 15.6]);
    articleSays(A, '8 × $1.20 = $9.60', '13 × $1.20 = $15.60');
  });
  it('Lewis-Goetz and practical capacity', () => {
    articleSays(
      A,
      '<b>27% of its capacity</b>',
      '80% to 85%',
      'more than 100 companies',
      'less than a year',
    );
  });
});

describe('Customer profitability article', () => {
  const A = 'customer-profitability';
  const rates = [50, 100, 250, 40, 200];
  const customers = {
    A: { revenue: 200000, uses: [20, 20, 0, 5, 6] },
    B: { revenue: 150000, uses: [200, 150, 30, 60, 24] },
    C: { revenue: 50000, uses: [12, 12, 0, 2, 2] },
    D: { revenue: 30000, uses: [120, 100, 20, 40, 12] },
  };
  const serve = (uses: number[]) => uses.reduce((t, u, i) => t + u * rates[i]!, 0);
  const profit = (c: { revenue: number; uses: number[] }) => c.revenue * 0.25 - serve(c.uses);
  it('gym', () => {
    expect(4 * 400).toBe(1600);
    articleSays(A, '₹1,600 of her ₹2,000');
  });
  it('customer P&L', () => {
    const list = Object.values(customers);
    expect(list.map((c) => serve(c.uses))).toEqual([4400, 39700, 2280, 25000]);
    expect(list.map(profit)).toEqual([45600, -2200, 10220, -17500]);
    const lines = rates.map((r, i) => list.reduce((t, c) => t + r * c.uses[i]!, 0));
    expect(lines).toEqual([17600, 28200, 12500, 4280, 8800]);
    expect(lines.reduce((a, b) => a + b)).toBe(71380);
    expect(list.reduce((t, c) => t + c.revenue * 0.25, 0)).toBe(107500);
    expect(list.reduce((t, c) => t + profit(c), 0)).toBe(36120);
    articleSays(
      A,
      '−$4,400',
      '−$39,700',
      '−$2,280',
      '−$25,000',
      '−$71,380',
      '$45,600',
      '−$2,200',
      '$10,220',
      '−$17,500',
      '$36,120',
      '−$17,600',
      '−$28,200',
      '−$12,500',
      '−$4,280',
      '−$8,800',
      '$107,500',
    );
  });
  it('old view spreads cost by revenue', () => {
    expect(pct(71380 / 430000, 1)).toBe(16.6);
    expect(pct(36120 / 430000, 1)).toBe(8.4);
    expect(Object.values(customers).map((c) => Math.round((c.revenue * 36120) / 430000))).toEqual([
      16800, 12600, 4200, 2520,
    ]);
    articleSays(
      A,
      '16.6%',
      '8.4% margin ($36,120 ÷ $430,000)',
      '$16,800',
      '$12,600',
      '$4,200',
      '$2,520',
    );
  });
  it('whale curve points', () => {
    const cum = [45600, 45600 + 10220, 45600 + 10220 - 2200, 36120];
    expect(cum).toEqual([45600, 55820, 53620, 36120]);
    expect(cum.map((c) => Math.round((c / 36120) * 100))).toEqual([126, 155, 148, 100]);
    articleSays(
      A,
      '$45,600 = 126%',
      '$55,820 = 155%',
      '$53,620 = 148%',
      '$36,120 = 100%',
      'give back 55 points',
    );
  });
  it('fixes for D and B', () => {
    const d = serve([30, 30, 0, 10, 4]);
    expect(d).toBe(5700);
    expect(7500 - d).toBe(1800);
    expect(30 * 250).toBe(7500);
    expect(-2200 + 7500).toBe(5300);
    articleSays(
      A,
      'fall to $5,700',
      'it would earn $1,800',
      'would recover $7,500',
      '+$5,300',
      '$7,500 of margin',
    );
  });
  it('Best Buy', () => {
    articleSays(A, '100 million of its 500 million');
  });
});

describe('Relevant costs article', () => {
  const A = 'relevant-costs';
  it('concert', () => {
    expect(2 * 600).toBe(1200);
    articleSays(A, '(₹1,200)');
  });
  it('special order: +$20,000 with spare capacity, −$15,000 when full', () => {
    expect(specialOrderProfit(1000, 50, 30)).toBe(20000);
    expect(specialOrderProfit(1000, 50, 30, 65 - 30)).toBe(-15000);
    expect(30 + 15).toBe(45);
    expect(50 - 45).toBe(5);
    expect([30 + 0, 30 + 35]).toEqual([30, 65]);
    articleSays(
      A,
      '$50,000',
      '−$30,000',
      '−$35,000',
      '+$20,000',
      '−$15,000',
      'only $5 above the $45',
      '$35 of contribution ($65 − $30)',
      '$30 + $0 = $30',
      '$30 + $35 = $65',
    );
  });
  it('machine replacement ignores book value', () => {
    expect(-50000 + 10000 + 5 * 15000).toBe(35000);
    expect(60000 - 10000).toBe(50000);
    articleSays(A, '5 × $15,000 = +$75,000', '+$35,000', '$50,000 loss” ($60,000 − $10,000)');
  });
});

describe('Make-or-buy, special orders and dropping a product article', () => {
  const A = 'make-or-buy-special-orders-and-dropping-a-product';
  it('cook or order in', () => {
    expect([150 + 300, 200 - 150, 300 - 50]).toEqual([450, 50, 250]);
    articleSays(A, 'look like ₹450', 'saves ₹50', 'better by ₹250');
  });
  it('make or buy the element', () => {
    const avoidable = 4 + 3 + 1;
    expect(avoidable).toBe(8);
    expect(avoidable + 4).toBe(12);
    expect((12 - 7.5) * 20000).toBe(90000);
    expect((avoidable - 7.5) * 20000).toBe(10000);
    expect(4 * 20000).toBe(80000);
    expect(10000 + 30000).toBe(40000);
    expect((8.5 - avoidable) * 20000).toBe(10000);
    expect(30000 - 10000).toBe(20000);
    articleSays(
      A,
      '$4.50 a unit, $90,000',
      'Buying saves <b>$10,000</b> ($0.50 × 20,000) a year',
      '$80,000 of allocated overhead',
      '$10,000 + $30,000 = <b>$40,000</b>',
      'making is $10,000 cheaper',
      'buying still wins by $20,000',
    );
  });
  it('hotel special order', () => {
    expect(2000 * (28 - 22 - 1)).toBe(10000);
    expect(10000 - 3000).toBe(7000);
    expect(2000 * (40 - 22)).toBe(36000);
    expect(7000 - 36000).toBe(-29000);
    articleSays(
      A,
      '2,000 × ($28 − $22 − $1) = $10,000',
      '+$7,000',
      '$18 ($40 − $22)',
      '$36,000 lost',
      'by $29,000',
    );
  });
  it('keep the Travel kettle', () => {
    const rev = [300000, 200000, 100000],
      vc = [180000, 100000, 70000];
    const own = [40000, 30000, 20000],
      shared = rev.map((r) => (r / 600000) * 120000);
    expect(shared).toEqual([60000, 40000, 20000]);
    const profit = rev.map((r, i) => r - vc[i]! - own[i]! - shared[i]!);
    expect(profit).toEqual([20000, 30000, -10000]);
    expect(profit.reduce((a, b) => a + b)).toBe(40000);
    const after = 220000 - 70000 - 120000;
    expect(after).toBe(30000);
    expect(after - 40000).toBe(-10000);
    expect(30000 - 20000).toBe(10000);
    articleSays(
      A,
      'contribution $220,000 (Basic + Deluxe) − their avoidable costs $70,000 − shared costs $120,000 = $30,000',
      '$30,000 − $40,000 = −$10,000',
      '$10,000 ($30,000 − $20,000)',
      '−$350,000',
      '$250,000',
      '−$90,000',
      '−$120,000',
    );
  });
  it('Boeing', () => {
    articleSays(A, 'about $580 million in cash', 'July 2009');
  });
});

describe('Decisions with a scarce resource article', () => {
  const A = 'decisions-with-a-scarce-resource';
  it('exam minutes', () => {
    expect([20 / 40, 12 / 15]).toEqual([0.5, 0.8]);
    expect(12 + 25 * 0.5).toBe(24.5);
    articleSays(A, '0.5 marks a minute', 'Y gives 0.8', '(12.5 marks)', '<b>24.5 marks</b>');
  });
  const desk = { cm: 60 - 48, h: 4, demand: 1500 },
    shelf = { cm: 30 - 22, h: 2, demand: 3000 };
  const plan = (first: typeof desk, second: typeof desk, hours = 10000) => {
    const a = Math.min(first.demand, hours / first.h);
    const b = Math.min(second.demand, (hours - a * first.h) / second.h);
    return { a, b, contribution: a * first.cm + b * second.cm };
  };
  it('ranking per machine hour earns $2,000 more', () => {
    expect([desk.cm, shelf.cm]).toEqual([12, 8]);
    expect(desk.demand * desk.h + shelf.demand * shelf.h).toBe(12000);
    expect([desk.cm / desk.h, shelf.cm / shelf.h]).toEqual([3, 4]);
    expect(plan(desk, shelf)).toEqual({ a: 1500, b: 2000, contribution: 34000 });
    expect(plan(shelf, desk)).toEqual({ a: 3000, b: 1000, contribution: 36000 });
    expect([1500 * 12, 2000 * 8, 3000 * 8, 1000 * 12]).toEqual([18000, 16000, 24000, 12000]);
    expect(2000 * (4 - 3)).toBe(2000);
    expect(2000 * 3).toBe(6000);
    articleSays(
      A,
      '1,500 × 4 + 3,000 × 2 = 6,000 + 6,000 = 12,000',
      '$12 ÷ 4 hours = $3',
      '$8 ÷ 2 hours = $4',
      '$34,000',
      '$36,000',
      '($18,000)',
      '($16,000)',
      '($24,000)',
      '($12,000)',
      '<b>$2,000 more</b>',
      '2,000 × $3 = $6,000',
    );
  });
  it('GM', () => {
    articleSays(A, '$1.5 billion to $2.5 billion', '$60.6 billion');
  });
});

describe('Variances article', () => {
  const A = 'variances';
  it('fuel', () => {
    expect(1500 / 15).toBe(100);
    expect(priceVariance(95, 100, 110)).toBe(-550);
    expect(efficiencyVariance(110, 100, 100)).toBe(1000);
    expect(110 * 95 - 100 * 100).toBe(450);
    articleSays(A, '₹550 F', '₹1,000 U', '₹10,450 − ₹10,000', '₹450 U');
  });
  it('material: $440 F, $1,000 U, $560 U', () => {
    const price = priceVariance(4.8, 5, 2_200);
    const efficiency = efficiencyVariance(2_200, 1000 * 2, 5);
    expect(price).toBeCloseTo(-440, 6);
    expect(efficiency).toBeCloseTo(1_000, 6);
    expect(2_200 * 4.8 - 2_000 * 5).toBeCloseTo(560, 6);
    articleSays(
      A,
      '1,000 × 2 kg = 2,000 kg, at $5 = $10,000',
      '$440 F',
      '$1,000 U',
      '$10,560 actual − $10,000 standard',
      '$560 U',
    );
  });
  it('labour: $480 U, $400 F, $80 U', () => {
    expect(priceVariance(21, 20, 480)).toBe(480);
    expect(efficiencyVariance(480, 1000 * 0.5, 20)).toBe(-400);
    expect(480 * 21 - 500 * 20).toBe(80);
    expect(560 + 80).toBe(640);
    expect(pct(640 / 20000, 1)).toBe(3.2);
    articleSays(
      A,
      '1,000 × 0.5 h = 500 hours, at $20 = $10,000',
      '$480 U',
      '$400 F',
      '$10,080 actual − $10,000 standard',
      '$80 U',
      '$640 U against a standard of $20,000',
      'about 3%',
    );
  });
  it('Chipotle', () => {
    const before = 838403 / 2875253,
      now = 913346 / 3088242;
    expect([pct(before, 1), pct(now, 1)]).toEqual([29.2, 29.6]);
    expect(Math.round((before * 3088242) / 1000)).toBe(901);
    expect(Math.round((913346 - before * 3088242) / 1000)).toBe(13);
    articleSays(
      A,
      '$2,875 million',
      '$3,088 million',
      '$838 million',
      '$913 million',
      '29.2%',
      '29.6%',
      'about $901 million',
      '<b>$13 million</b>',
    );
  });
});

describe('Transfer pricing article', () => {
  const A = 'transfer-pricing';
  it('bakery', () => {
    expect(500 - 300).toBe(200);
    expect(300 + (600 - 300)).toBe(600);
    articleSays(A, '₹200 a cake', '₹300 plus the ₹300', '₹600. Ravi');
  });
  it('Riverside: the three cases', () => {
    expect((65 - 40) * 10000).toBe(250000);
    expect([(50 - 40) * 10000, (65 - 50) * 10000]).toEqual([100000, 150000]);
    expect(40 + (70 - 40)).toBe(70);
    expect(65 - 70).toBe(-5);
    expect(Math.round((40 + 15) * 1.2)).toBe(66);
    articleSays(
      A,
      '($65 − $40) × 10,000 = $250,000',
      '$10 × 10,000 = $100,000',
      '$15 × 10,000 = $150,000',
      '$40 + ($70 − $40) = $70',
      '$5 worse per motor',
      '($40 + $15) × 1.2 = <b>$66</b>',
    );
  });
  it('GSK', () => {
    articleSays(A, 'about $3.4 billion', '$1.8 billion refund', '1989 to 2005', 'over 60%');
  });
});

describe('ROI vs residual income article', () => {
  const A = 'roi-vs-residual-income';
  const ri = (profit: number, capital: number, rate = 0.08) => profit - rate * capital;
  it('Northern Division', () => {
    expect(200 / 1000).toBe(0.2);
    expect([200 / 2000, 2000 / 1000]).toEqual([0.1, 2]);
    expect(ri(200, 1000)).toBe(120);
    expect(pct(42 / 300)).toBe(14);
    expect(ri(42, 300)).toBe(18);
    expect(pct(242 / 1300, 1)).toBe(18.6);
    expect(ri(242, 1300)).toBe(138);
    articleSays(
      A,
      '200 ÷ 1,000 = 20%',
      '10% margin (200 ÷ 2,000) × 2.0 turnover',
      '200 − 80 = 120',
      '42 ÷ 300 = 14%',
      '42 − 24 = 18',
      '18.6%',
      '>138<',
    );
  });
  it('mirror image and size', () => {
    expect(pct(18 / 300)).toBe(6);
    expect(ri(18, 300)).toBe(-6);
    expect(ri(30, 100)).toBe(22);
    articleSays(A, '18 − 24 = <b>−6</b>', 'RI of 22');
  });
  it('DuPont', () => {
    articleSays(A, '1908', 'In 1914', 'In 1921', 'until 1946');
  });
});

describe('EVA article', () => {
  const A = 'eva';
  it('food truck', () => {
    expect(1_000_000 * 0.12).toBe(120000);
    expect(100000 - 120000).toBe(-20000);
    articleSays(A, '₹120,000 a year', '<b>−₹20,000</b>');
  });
  it('Solent: NOPAT 100, charge 80, EVA 20', () => {
    expect(eva(125, 0.2, 0.1, 800)).toBeCloseTo(20, 10);
    expect(125 * 0.8).toBe(100);
    expect(pct(100 / 800, 1)).toBe(12.5);
    expect(cents((0.125 - 0.1) * 800)).toBe(20);
    articleSays(
      A,
      '125 × (1 − 20%) = 100',
      '10% × 800 = 80',
      '100 − 80 = 20',
      '100 ÷ 800 = 12.5%',
      '2.5-point spread',
    );
  });
  it('advertising adjustment', () => {
    const op = 125 + 40 - 40 / 4;
    expect(op).toBe(155);
    expect(op * 0.8).toBe(124);
    expect(800 + 40 - 10).toBe(830);
    expect(eva(op, 0.2, 0.1, 830)).toBeCloseTo(41, 10);
    articleSays(A, '125 + 40 − 10 = 155', '>124<', '800 + 30 = 830', '>83<', '>41<');
  });
  it('same profit on more capital destroys value', () => {
    expect(100 - 0.1 * 1200).toBe(-20);
    expect(pct(100 / 1200, 1)).toBe(8.3);
    articleSays(A, 'EVA would be <b>−20</b>', '8.3%');
  });
  it('Coca-Cola column', () => {
    expect(1000 * 0.1).toBe(100);
    expect(120 - 100).toBe(20);
    articleSays(A, '$100 on $1,000', '$20 of EVA', '11% hurdle');
  });
});

describe('Balanced scorecard article', () => {
  const A = 'balanced-scorecard';
  it('Copperline: the value of the chain', () => {
    const extra = 20000 * (0.45 - 0.4);
    expect(Math.round(extra)).toBe(1000);
    expect(1000 * 25).toBe(25000);
    expect(25000 * 0.6).toBe(15000);
    expect(15000 / 4000).toBe(3.75);
    expect(12 - 10).toBe(2);
    articleSays(
      A,
      '20,000 × (45% − 40%) = 1,000',
      '1,000 × $25 extra = $25,000',
      '$25,000 × 60% = $15,000',
      '$15,000 ÷ $4,000 = 3.75',
      'margin is 2 points short',
    );
  });
  it('Mobil', () => {
    articleSays(
      A,
      '1992',
      'in 1994',
      '20% cut',
      '70%',
      '80%',
      '63%',
      'more than 2% a year',
      'Only 20%',
      'more than 80%',
    );
  });
});

/** Present value of a bond paying `coupon` a year for `years`, then `face`. */
const bond = (coupon: number, face: number, y: number, years: number) =>
  npv(y, [0, ...Array.from({ length: years }, (_, i) => coupon + (i === years - 1 ? face : 0))]);
const money = (x: number) => Math.round(x).toLocaleString('en-US');

describe('Time value of money article', () => {
  const A = 'time-value-of-money';
  it('birthday money', () => {
    expect(Math.round(10000 / 1.07)).toBe(9346);
    expect(Math.round(11000 / 1.07)).toBe(10280);
    articleSays(A, '₹9,346', '₹10,280', '₹10,700');
  });
  it('future and present value', () => {
    expect(money(10000 * 1.06 ** 10)).toBe('17,908');
    expect(money(10000 * (1 + 0.06 / 12) ** 120)).toBe('18,194');
    expect(money(20000 / 1.06 ** 8)).toBe('12,548');
    expect(Math.round(10000 * 1.06 ** 10) - 16000).toBe(1908);
    expect(Math.round(10000 * (1 + 0.06 / 12) ** 120) - Math.round(10000 * 1.06 ** 10)).toBe(286);
    expect(pct((1 + 0.06 / 12) ** 12 - 1, 2)).toBe(6.17);
    articleSays(A, '$17,908', '$16,000', '$18,194', '$1,908', '$286', '$12,548', '6.17%');
  });
  it('two offers and the rule of 72', () => {
    expect(money(10000 / 1.06 ** 2)).toBe('8,900');
    expect(pct(Math.sqrt(10000 / 9000) - 1, 2)).toBe(5.41);
    expect(Math.log(2) / Math.log(1.06)).toBeCloseTo(11.9, 1);
    articleSays(A, '<b>$8,900</b>', '<b>5.41%</b>', '<b>12 years</b>', '11.9 years');
  });
  it('Powerball', () => {
    const first = 2040 / ((1.05 ** 30 - 1) / 0.05);
    const pv = (r: number) =>
      npv(
        r,
        Array.from({ length: 30 }, (_, t) => first * 1.05 ** t),
      );
    expect(first).toBeCloseTo(30.7, 1);
    expect(first * 1.05 ** 29).toBeCloseTo(126, 0);
    expect(Math.round(pv(0.05))).toBe(921);
    expect(Math.round(pv(0.04))).toBe(1062);
    // Taking the annuity instead of the cash: give up $997.6m now, keep the first payment.
    const flows = [first - 997.6, ...Array.from({ length: 29 }, (_, t) => first * 1.05 ** (t + 1))];
    expect(pct(irr(flows), 1)).toBe(4.4);
    articleSays(
      A,
      '<b>$2.04 billion</b>',
      '<b>$997.6 million</b>',
      '$30.7 million',
      '$126 million',
      '<b>$921 million</b>',
      '$1,062 million',
      '<b>4.4%</b>',
    );
  });
});

describe('Annuities and perpetuities article', () => {
  const A = 'annuities-and-perpetuities';
  const annuity = (r: number, n: number) => (1 - (1 + r) ** -n) / r;
  it('scholarship', () => {
    expect(50000 / 0.05).toBe(1_000_000);
    expect(money(50000 / 0.03)).toBe('1,666,667');
    articleSays(A, '<b>₹1,000,000</b>', '₹1,666,667');
  });
  it('car loan and pension', () => {
    expect(cents(30000 / annuity(0.06, 5))).toBe(7121.89);
    expect(cents(30000 / annuity(0.005, 60))).toBe(579.98);
    expect(money(579.98 * 60)).toBe('34,799');
    expect(money(50000 * annuity(0.05, 20))).toBe('623,111');
    expect(money(1_000_000 - 50000 * annuity(0.05, 20))).toBe('376,889');
    articleSays(
      A,
      '$7,121.89',
      '$579.98',
      '$34,799',
      '<b>$4,799</b>',
      '$623,111',
      '$376,889',
      '$1,666,667',
    );
  });
  it('UK undated gilts', () => {
    expect(218.4 * 0.04).toBeCloseTo(8.7, 1);
    expect(1938.6 * 0.035).toBeCloseTo(67.9, 1);
    expect((1938.6 * 0.035) / 0.025 / 1000).toBeCloseTo(2.7, 1);
    expect(1260 / 218).toBeGreaterThan(5.5);
    articleSays(
      A,
      '£8.7 million',
      '£1.26 billion',
      '£67.9 million',
      '£2.7 billion',
      '£2.6 billion',
      '1 February 2015',
      '9 March 2015',
      '5 July 2015',
    );
  });
});

describe('Valuing bonds article', () => {
  const A = 'valuing-bonds';
  it('3-year bond at 6% and 4%', () => {
    expect(cents(50 / 1.06)).toBe(47.17);
    expect(cents(50 / 1.06 ** 2)).toBe(44.5);
    expect(cents(1050 / 1.06 ** 3)).toBe(881.6);
    expect(cents(bond(50, 1000, 0.06, 3))).toBe(973.27);
    expect(cents(bond(50, 1000, 0.04, 3))).toBe(1027.75);
    expect(cents(1000 - bond(50, 1000, 0.06, 3))).toBe(26.73);
    articleSays(
      A,
      '$47.17',
      '$44.50',
      '$881.60',
      '<b>$973.27</b>',
      '$26.73',
      '$48.08 + $46.23 + $933.45 = $1,027.75',
    );
  });
  it('30-year bond moves more', () => {
    expect(cents(bond(50, 1000, 0.04, 30))).toBe(1172.92);
    expect(cents(bond(50, 1000, 0.06, 30))).toBe(862.35);
    expect(bond(50, 1000, 0.04, 3) / 1000 - 1).toBeLessThan(0.03);
    expect(pct(1 - bond(50, 1000, 0.06, 30) / 1000, 0)).toBe(14);
    expect(pct(bond(50, 1000, 0.04, 30) / 1000 - 1, 0)).toBe(17);
    articleSays(A, '$1,172.92', '$862.35', 'about 14% to 17%');
  });
  it('Austria 2120', () => {
    expect(Math.round(bond(0.85, 100, 0.024, 96))).toBe(42);
    articleSays(A, '0.85%', '30 June 2120', '€139', '€33', '<b>€42</b>', '2.4%');
  });
});

describe('Valuing stocks article', () => {
  const A = 'valuing-stocks';
  it('corner shop', () => {
    expect(money(10000 / 0.07)).toBe('142,857');
    expect(money(10000 / 0.09)).toBe('111,111');
    articleSays(A, '<b>₹142,857</b>', '₹111,111');
  });
  it('base case and sensitivity', () => {
    expect(cents(2 * 1.04)).toBe(2.08);
    expect(cents(2.08 / 0.05)).toBe(41.6);
    expect(cents(2.08 / 0.06)).toBe(34.67);
    expect(cents(2.1 / 0.04)).toBe(52.5);
    expect(pct(1 - 34.67 / 41.6, 0)).toBe(17);
    expect(pct(52.5 / 41.6 - 1, 0)).toBe(26);
    expect(cents(3.2 * 0.65)).toBe(2.08);
    expect(41.6 / 3.2).toBeCloseTo(13, 10);
    expect(2.08 / 41.6).toBeCloseTo(0.05, 10);
    articleSays(
      A,
      '$2.00 × 1.04 = $2.08',
      '$41.60',
      '$34.67',
      '$52.50',
      'by 17%',
      'adds 26%',
      '<b>13 times earnings</b>',
      '5% + 4% = <b>9%</b>',
    );
  });
  it('Coca-Cola', () => {
    expect(pct(2.04 / 1.94 - 1, 0)).toBe(5);
    expect(Math.round(2.04 / 0.04)).toBe(51);
    expect(Math.round(2.04 / 0.03)).toBe(68);
    expect(68 / 51).toBeCloseTo(4 / 3, 10);
    expect(0.65 / 0.05).toBeCloseTo(13, 10);
    expect(pct(0.114 * 0.35, 0)).toBe(4);
    articleSays(
      A,
      '<b>63rd</b>',
      '$0.485',
      '$0.51',
      '$2.04',
      '$1.94',
      '$8.4 billion',
      '<b>$51</b>',
      '<b>$68</b>',
      'from $51 to $68',
      '65% ÷ 5% = 13',
    );
  });
});

describe('NPV and IRR article', () => {
  const A = 'npv-and-irr';
  const flows = [-1000, 400, 400, 400];
  it('coffee machine', () => {
    const pvs = [1, 2, 3].map((t) => 20000 / 1.1 ** t);
    expect(pvs.map(money)).toEqual(['18,182', '16,529', '15,026']);
    expect(money(pvs.reduce((x, y) => x + y))).toBe('49,737');
    expect(Math.round(npv(0.1, [-50000, 20000, 20000, 20000]))).toBe(-263);
    articleSays(A, '₹18,182', '₹16,529', '₹15,026', '₹49,737', '<b>−₹263</b>');
  });
  it('NPV is −5.3 and IRR about 9.7%', () => {
    expect(npv(0.1, flows)).toBeCloseTo(-5.3, 1);
    expect(irr(flows)).toBeCloseTo(0.097, 3);
    const factors = [1, 2, 3].map((year) => 1 / 1.1 ** year);
    [0.909, 0.826, 0.751].forEach((f, i) => expect(factors[i]).toBeCloseTo(f, 3));
    [363.6, 330.6, 300.5].forEach((v, i) => expect(400 * factors[i]!).toBeCloseTo(v, 1));
    articleSays(A, '−$5.3', 'about 9.7%', '$363.6', '$330.6', '$300.5', '$1,200 in total');
  });
  it('small vs large', () => {
    const S = [-1000, 1300];
    const L = [-5000, 2000, 2000, 2000, 2000];
    expect(cents(npv(0.1, S))).toBe(181.82);
    expect(irr(S)).toBeCloseTo(0.3, 6);
    expect(cents(npv(0.1, L))).toBe(1339.73);
    expect(pct(irr(L), 1)).toBe(21.9);
    expect(pct(irr([-4000, 700, 2000, 2000, 2000]), 1)).toBe(21.1);
    expect(cents(npv(0.1, [-4000, 700, 2000, 2000, 2000]))).toBe(1157.91);
    articleSays(A, '$181.82', '30.0%', '21.9%', '<b>$1,339.73</b>', 'about 21.1%', '$1,157.91');
  });
  it('Channel Tunnel', () => {
    expect(pct(4.65 / 2.6 - 1, 0)).toBe(79);
    articleSays(
      A,
      '£2.6 billion',
      '£4.65',
      '<b>80%</b>',
      '140%',
      '15.9 million',
      '2.9 million',
      '6 May 1994',
    );
  });
});

describe('Payback and other investment rules article', () => {
  const A = 'payback-and-other-investment-rules';
  const flows = [-100000, 30000, 40000, 50000, 20000];
  it('payback and discounted payback', () => {
    const pvs = flows.slice(1).map((c, i) => c / 1.1 ** (i + 1));
    expect(pvs.map(money)).toEqual(['27,273', '33,058', '37,566', '13,660']);
    const cum = pvs.map((_, i) => pvs.slice(0, i + 1).reduce((x, y) => x + y));
    expect(cum.map(money)).toEqual(['27,273', '60,331', '97,896', '111,557']);
    expect(2 + 30000 / 50000).toBe(2.6);
    expect(money(100000 - cum[2]!)).toBe('2,104');
    expect(3 + (100000 - cum[2]!) / pvs[3]!).toBeCloseTo(3.15, 2);
    articleSays(
      A,
      '<b>2.6 years</b>',
      '$2,104',
      '<b>3.15 years</b>',
      '$60,331',
      '$97,896',
      '$111,557',
    );
  });
  it('NPV, PI, ARR and project B', () => {
    expect(money(npv(0.1, flows))).toBe('11,557');
    expect((npv(0.1, flows) + 100000) / 100000).toBeCloseTo(1.12, 2);
    expect((140000 - 100000) / 4 / 50000).toBe(0.2);
    expect(money(npv(0.1, [-100000, 50000, 50000]))).toBe('-13,223');
    expect(pct(irr(flows), 1)).toBe(15.3);
    articleSays(
      A,
      'about 15.3%',
      '$11,557',
      '= 1.12',
      '<b>20%</b>',
      '<b>2 years</b>',
      '<b>−$13,223</b>',
    );
  });
  it('survey', () => {
    articleSays(A, '392', '74.9%', '75.7%', '56.7%');
  });
});

describe('Free cash flow article', () => {
  const A = 'free-cash-flow';
  it('builds FCF and compares with net income', () => {
    expect(500 * 0.75).toBe(375);
    expect(375 + 120 - 200 - 60).toBe(235);
    expect((500 - 40) * 0.75).toBe(345);
    expect(375 + 120 - 500 - 60).toBe(-65);
    articleSays(
      A,
      '>375<',
      '>235<',
      '<b>$345m</b>',
      '<b>$235m</b>',
      '375 + 120 − 500 − 60 = <b>−$65m</b>',
    );
  });
  it('Amazon', () => {
    expect(100000 - 80000 - 50000).toBe(-30000);
    expect(-65 - 40 * 0.75).toBe(-95);
    expect(200 + 60 - 120).toBe(140);
    articleSays(
      A,
      'free cash flow per share',
      '38%',
      '$477 million',
      '−₹30,000',
      'the gap is $95m',
      '375 − 140 = 235',
    );
  });
});

describe('Risk, return and beta article', () => {
  const A = 'risk-return-and-beta';
  it('CAPM, beta and alpha', () => {
    expect(4 + 0.5 * 5.5).toBe(6.75);
    expect(4 + 1 * 5.5).toBe(9.5);
    expect(4 + 1.5 * 5.5).toBe(12.25);
    expect(0.024 / 0.02).toBeCloseTo(1.2, 10);
    expect(4 + 1.2 * 5.5).toBeCloseTo(10.6, 10);
    expect(13 - 10.6).toBeCloseTo(2.4, 10);
    articleSays(A, '= 6.75%', '= 9.5%', '= 12.25%', '<b>1.2</b>', '<b>10.6%</b>', '<b>+2.4%</b>');
  });
  it('industry betas', () => {
    expect(pct((4 + 0.41 * 5.5) / 100, 1)).toBe(6.3);
    expect(pct((4 + 1.52 * 5.5) / 100, 1)).toBe(12.4);
    articleSays(
      A,
      '0.41',
      '0.48',
      '0.61',
      '1.28',
      '1.52',
      '<b>6.3%</b>',
      '<b>12.4%</b>',
      '$1.16 million',
      '$2,578',
    );
  });
});

describe('WACC article', () => {
  const A = 'wacc';
  it('flat example', () => {
    expect(0.2 * 12 + 0.8 * 9).toBeCloseTo(9.6, 10);
    articleSays(A, '2.4% + 7.2% = 9.6%');
  });
  it('is 9.0%, and 7.71% on book weights', () => {
    expect(3.6 + 1.2 * 7).toBeCloseTo(12, 10);
    expect(wacc(600, 400, 0.12, 0.06, 0.25)).toBeCloseTo(0.09, 10);
    expect(0.6 * 0.12).toBeCloseTo(0.072, 10);
    expect(0.4 * 0.06 * 0.75).toBeCloseTo(0.018, 10);
    expect(pct(wacc(300, 400, 0.12, 0.06, 0.25), 2)).toBe(7.71);
    articleSays(A, '<b>12.0%</b>', '7.2%', '1.8%', '9.0%', '4.5%', '<b>7.71%</b>');
  });
  it('Ofwat', () => {
    expect(0.45 * 5.1 + 0.55 * 3.15).toBeCloseTo(4.03, 2);
    articleSays(
      A,
      '<b>4.03%</b>',
      '5.10%',
      '3.15%',
      '1.52%',
      '55% debt',
      '5.7%',
      '2.30% + 1.73% = 4.03%',
    );
  });
});

describe('Modigliani-Miller article', () => {
  const A = 'modigliani-miller';
  it('house', () => {
    expect(800000 / 2000000).toBe(0.4);
    articleSays(A, 'wipes out 40%');
  });
  it('levered firm', () => {
    expect(400 * 0.06).toBe(24);
    expect(pct(76 / 600, 2)).toBe(12.67);
    expect(pct(0.1 + (400 / 600) * (0.1 - 0.06), 2)).toBe(12.67);
    expect(0.6 * (76 / 600) + 0.4 * 0.06).toBeCloseTo(0.1, 10);
    expect(1000 + 0.25 * 400).toBe(1100);
    articleSays(
      A,
      '>$24<',
      '>$76<',
      '<b>12.67%</b>',
      '7.6% + 2.4% = <b>10%</b>',
      '25% × $400 = $100',
      '<b>$1,100</b>',
    );
  });
});

describe('Capital structure article', () => {
  const A = 'capital-structure';
  it('value by debt level and coverage', () => {
    expect((200 * 0.75) / 0.1).toBe(1500);
    expect([500, 1000, 1500].map((d, i) => 1500 + 0.25 * d - [10, 120, 400][i]!)).toEqual([
      1615, 1630, 1475,
    ]);
    expect(400 - 120).toBe(280);
    expect(200 / 60).toBeCloseTo(3.33, 2);
    expect(200 / 120).toBeCloseTo(1.67, 2);
    expect(200 * 0.6).toBe(120);
    articleSays(
      A,
      '<b>$1,500m</b>',
      '>1,615<',
      '>1,630<',
      '>1,475<',
      '$280m',
      '<b>3.33 times</b>',
      '<b>1.67 times</b>',
    );
  });
  it('Toys R Us', () => {
    articleSays(
      A,
      '<b>$6.6 billion</b>',
      '$4.9 billion',
      '<b>$400 million</b>',
      '$5.2 billion',
      '800 US stores',
    );
  });
});

describe('Payout policy article', () => {
  const A = 'payout-policy';
  it('family shop', () => {
    expect(1_200_000 / 4).toBe(300000);
    expect((1_200_000 - 400000) / 4 + 100000).toBe(300000);
    expect((1_200_000 - 300000) / 3).toBe(300000);
    articleSays(A, '₹800,000', '₹900,000', '₹300,000');
  });
  it('dividend vs buyback', () => {
    expect(1000 / 100).toBe(10);
    expect(4000 / 100).toBe(40);
    expect(1000 / 50).toBe(20);
    expect(4000 / 80).toBe(50);
    expect(400 / 80).toBe(5);
    expect(50 / 4).toBe(12.5);
    expect(50 / 5).toBe(10);
    articleSays(
      A,
      '<b>$40</b>',
      '$1,000 ÷ $50 = 20 shares',
      '$4,000 ÷ 80 = <b>$50</b>',
      '$5.00',
      'from 12.5 to 10',
    );
  });
  it('Apple', () => {
    expect(pct(110 / 90 - 1, 0)).toBe(22);
    articleSays(A, '<b>$110 billion</b>', '22%', '$90 billion', '$0.25', 'twelfth year');
  });
});

describe('Real options article', () => {
  const A = 'real-options';
  it('wait and abandon', () => {
    expect(0.5 * 1400 + 0.5 * 700).toBe(1050);
    expect(1050 / 1.1 - 1000).toBeCloseTo(-45.5, 1);
    expect((0.5 * 400) / 1.1).toBeCloseTo(181.8, 1);
    expect((0.5 * 400) / 1.1 - (1050 / 1.1 - 1000)).toBeCloseTo(227.3, 1);
    expect((0.5 * 1400 + 0.5 * 800) / 1.1 - 1000).toBeCloseTo(0, 10);
    articleSays(
      A,
      '= $1,050',
      '= −$45.5',
      '$181.8',
      '$1,100',
      '<b>$0</b>',
      '$0 − (−$45.5) = $45.5',
      '<b>$227.3</b>',
    );
  });
  it('DUCs', () => {
    articleSays(A, '4,117', '8,504', '4,333', 'December 2013');
  });
});

/** The DCF company shared by several valuation articles. */
const FCF = [100, 110, 120, 130, 140];
const dcf = (w: number, g: number) => {
  const pvYears = FCF.reduce((s, f, i) => s + f / (1 + w) ** (i + 1), 0);
  const tv = (FCF[4]! * (1 + g)) / (w - g);
  const pvTv = tv / (1 + w) ** 5;
  return { pvYears, tv, pvTv, ev: pvYears + pvTv, perShare: (pvYears + pvTv - 300) / 100 };
};
const fmt2 = (x: number) =>
  cents(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

describe('Three-statement model article', () => {
  const A = 'three-statement-model';
  it('household year', () => {
    expect(1_200_000 - 50_000 - 900_000 - 100_000).toBe(150_000);
    articleSays(A, '₹1,200,000', '₹150,000', '₹300,000');
  });
  it('income statement, cash flow and balance sheet tie', () => {
    const ebit = 1000 - 760 - 40;
    const interest = 0.08 * 250;
    const tax = 0.25 * (ebit - interest);
    const ni = ebit - interest - tax;
    expect([ebit, interest, tax, ni]).toEqual([200, 20, 45, 135]);
    const cfo = ni + 40 - 10;
    const change = cfo - 60 - 35;
    expect([cfo, change]).toEqual([165, 70]);
    const assets = 100 + change + 60 + (300 + 60 - 40);
    const claims = 250 + 50 + (150 + ni - 35);
    expect(assets).toBe(550);
    expect(claims).toBe(550);
    articleSays(A, '>135<', '>165<', '>70<', '>320<', '>550<', '25% × $180m');
  });
  it('extra depreciation', () => {
    expect(10 * (1 - 0.25)).toBe(7.5);
    expect(-7.5 + 10).toBe(2.5);
    articleSays(A, 'falls by <b>$7.5m</b>', '<b>rises by $2.5m</b>');
  });
  it('Coca-Cola ties', () => {
    expect(10703 + 1128 + 614 - 846).toBe(11599);
    expect(254 - 2 - 1019 + 175 - 492 + 1741 - 43).toBe(614);
    expect(11599 - 3349 - 8310 - 73).toBe(-133);
    expect(9825 - 133).toBe(9692);
    expect(71019 + 10714 - 7951).toBe(73782);
    articleSays(A, '$11,599m', '$9,692m', '71,019 + 10,714', '= 73,782', 'net $614m');
  });
});

describe('Forecast drivers article', () => {
  const A = 'forecast-drivers';
  it('tea stall', () => {
    expect(400 * 20).toBe(8000);
    expect(500 * 20).toBe(10000);
    expect(10000 / 8000 - 1).toBe(0.25);
    articleSays(A, '₹8,000', '₹10,000', '25% rise');
  });
  it('store chain base case', () => {
    const rows = [110, 120, 130].map((stores) => {
      const rev = stores * 2;
      const ebitda = rev * 0.15;
      const capex = 10 * 1.5 + stores * 0.1;
      return Math.round(ebitda - capex - 0.05 * 20);
    });
    expect(rows).toEqual([6, 8, 10]);
    expect(cents(10 * 1.5 + 110 * 0.1)).toBe(26);
  });
  it('faster growth turns cash negative', () => {
    const cash = 120 * 2 * 0.15 - (20 * 1.5 + 120 * 0.1) - 0.05 * 40;
    expect(cents(cash)).toBe(-8);
    articleSays(A, '36 − 42 − 2', '<b>−$8m</b>');
  });
  it('Netflix drivers', () => {
    expect(Math.round(277.73 * 11.7 * 12)).toBe(38993);
    expect(pct(277.73 / 240.89 - 1)).toBe(15);
    articleSays(A, '277.73m × $11.70 × 12 months = $38,993m', '$39,001m', 'about 15%');
  });
});

describe('Value drivers article', () => {
  const A = 'value-drivers-growth-and-roic';
  it('four cases', () => {
    const value = (g: number, roic: number) => (100 * (1 - g / roic)) / (0.1 - g);
    expect(value(0, 0.2)).toBeCloseTo(1000, 9);
    expect(value(0.05, 0.2)).toBeCloseTo(1500, 9);
    expect(value(0.05, 0.1)).toBeCloseTo(1000, 9);
    expect(value(0.05, 0.08)).toBeCloseTo(750, 9);
    expect(0.05 / 0.08).toBe(0.625);
    articleSays(A, '$1,500m', '$750m', '62.5%', '$37.5m', 'destroyed $250m');
  });
  it("See's Candies", () => {
    articleSays(
      A,
      '$25m',
      '$82m',
      '$40m',
      '$1.35 billion',
      '$32m',
      '2.4 percentage points',
      '$17.9 billion',
    );
  });
});

describe('DCF valuation article', () => {
  const A = 'dcf-valuation';
  it('flat', () => {
    expect(Math.round((300000 * 1.03) / 0.05)).toBe(6180000);
    articleSays(A, '₹6,180,000');
  });
  it('company', () => {
    const d = dcf(0.1, 0.03);
    const each = FCF.map((f, i) => fmt2(f / 1.1 ** (i + 1)));
    expect(each).toEqual(['90.91', '90.91', '90.16', '88.79', '86.93']);
    expect(fmt2(d.pvYears)).toBe('447.70');
    expect(cents(d.tv)).toBe(2060);
    expect(fmt2(d.pvTv)).toBe('1,279.10');
    expect(fmt2(d.ev)).toBe('1,726.79');
    // The text adds the rounded parts.
    expect(fmt2(cents(d.pvYears) + cents(d.pvTv))).toBe('1,726.80');
    expect(fmt2(d.perShare)).toBe('14.27');
    expect((d.pvTv / d.ev) * 100).toBeCloseTo(74.1, 1);
    articleSays(A, '447.70', '$1,279.10m', '$1,726.80m', '$1,426.80m', '$14.27 a share', '74.1%');
  });
  it('Twitter', () => {
    articleSays(A, '$54.20', '$39.10 to $60.90', '$36.50 to $57.60', '$1,364m', '+$2,099m');
  });
});

describe('Terminal value article', () => {
  const A = 'terminal-value';
  it('growth rates', () => {
    const rows = [0.02, 0.03, 0.04].map((g) => {
      const d = dcf(0.1, g);
      return [fmt2(d.tv), fmt2(d.pvTv), fmt2(cents(d.pvYears) + cents(d.pvTv))];
    });
    expect(rows).toEqual([
      ['1,785.00', '1,108.34', '1,556.04'],
      ['2,060.00', '1,279.10', '1,726.80'],
      ['2,426.67', '1,506.77', '1,954.47'],
    ]);
    for (const r of rows) for (const v of r) articleSays(A, v);
    // A one-point change moves value by about 10–13%.
    expect(1 - 1556.04 / 1726.79).toBeGreaterThan(0.098);
    expect(1954.47 / 1726.79 - 1).toBeLessThan(0.134);
  });
  it('exit multiple cross-check', () => {
    expect(260 * 8).toBe(2080);
    expect(((2080 * 0.1 - 140) / (2080 + 140)) * 100).toBeCloseTo(3.06, 2);
    articleSays(A, '<b>$2,080m</b>', '<b>3.06%</b>');
  });
  it('Twitter terminal share (our calculation)', () => {
    const f = [-303, 379, 834, 1133, 1616, 2099];
    const r = 0.1075;
    const g = 0.065;
    const years = f.reduce((s, x, i) => s + x / (1 + r) ** (i + 1), 0);
    const tv = (f[5]! * (1 + g)) / (r - g) / (1 + r) ** 6;
    expect(pct(tv / (tv + years))).toBe(89);
    expect(pct(57.6 / 36.5 - 1)).toBe(58);
    articleSays(A, '<b>89%</b>', '58% above', '<b>5.6% to 9.0%</b>');
  });
});

describe('Enterprise to equity value article', () => {
  const A = 'enterprise-to-equity-value';
  it('house', () => {
    expect(8_000_000 + 100_000 - 3_000_000 - 200_000).toBe(4_900_000);
    articleSays(A, '₹4,900,000');
  });
  it('bridge and diluted shares', () => {
    const equity = 1700 + 150 - 400 - 100 - 30 - 60;
    expect(equity).toBe(1260);
    const buyback = (10 * 6) / 12;
    expect(buyback).toBe(5);
    expect(equity / (100 + 10 - buyback)).toBe(12);
    expect(equity / 100).toBe(12.6);
    articleSays(A, '>1,260<', '<b>105m</b>', '<b>$12.00 a share</b>', '$12.60: 5% too high');
  });
  it('Activision (our calculation)', () => {
    expect(cents((95 * 779.2) / 1000)).toBeCloseTo(74.02, 2);
    expect(cents((10423 - 3608) / 1000)).toBeCloseTo(6.82, 2);
    expect(Math.round((74.0 - 6.8) * 10) / 10).toBe(67.2);
    articleSays(
      A,
      '$68.7 billion',
      '<b>$74.0 billion</b>',
      '<b>$67.2 billion</b>',
      '$75.4 billion',
    );
  });
});

describe('Trading comparables article', () => {
  const A = 'trading-comparables';
  it('flat', () => {
    expect(1000 * 10000).toBe(10_000_000);
    articleSays(A, '₹10,000,000');
  });
  it('peers', () => {
    expect((1400 + 500 - 100) / 200).toBe(9);
    const m = [7.5, 8, 9, 10, 14];
    expect(m.reduce((a, b) => a + b) / m.length).toBe(9.7);
    for (const [x, share] of [
      [8, 13],
      [9, 15],
      [10, 17],
    ])
      expect((x! * 200 - 300) / 100).toBe(share);
    articleSays(A, '<b>9.0×</b>', '9.0× (9.7×)', '<b>8.0× to 10.0×</b>');
  });
  it('P/E differs with debt', () => {
    expect(cents(1000 / (80 * 0.75))).toBe(16.67);
    expect(cents(500 / ((80 - 30) * 0.75))).toBe(13.33);
    articleSays(A, '<b>16.7</b>', '<b>13.3</b>', '$37.5m');
  });
  it('Activision peers', () => {
    articleSays(A, '<b>8.4 to 19.1 times</b>', '<b>$69.08 to $89.05</b>', '$77.93 to $91.67');
  });
});

describe('Precedent transactions article', () => {
  const A = 'precedent-transactions';
  it('deals', () => {
    expect([950 / 100, 2625 / 250, 1650 / 150, 3600 / 300]).toEqual([9.5, 10.5, 11, 12]);
    expect((10.5 + 11) / 2).toBe(10.75);
    expect((10 * 200 - 300) / 100).toBe(17);
    expect((12 * 200 - 300) / 100).toBe(21);
    expect(pct(19 / 15 - 1)).toBe(27);
    articleSays(A, '10.75×', '<b>$17 a share</b>', '<b>$21 a share</b>', '<b>27%</b>');
  });
  it('Twitter', () => {
    articleSays(
      A,
      '<b>28.2 to 35.7 times</b>',
      '<b>$50.30 to $62.90</b>',
      '$50.00 to $63.40',
      '$766m',
    );
  });
});

describe('Sensitivity tables article', () => {
  const A = 'sensitivity-tables';
  it('grid', () => {
    const grid = [0.09, 0.1, 0.11].map((w) =>
      [0.02, 0.03, 0.04].map((g) => `$${fmt2(dcf(w, g).perShare)}`),
    );
    expect(grid).toEqual([
      ['$14.86', '$17.22', '$20.53'],
      ['$12.56', '$14.27', '$16.54'],
      ['$10.77', '$12.06', '$13.70'],
    ]);
    for (const row of grid) for (const v of row) articleSays(A, v);
    const d = dcf(0.09, 0.03);
    expect(fmt2(d.tv)).toBe('2,403.33');
    expect(fmt2(d.ev)).toBe('2,022.08');
    articleSays(A, '$2,403.33m', '$2,022.08m', '$1,722.08m');
  });
  it('scenarios', () => {
    expect(cents(0.25 * 10 + 0.5 * 14 + 0.25 * 20)).toBe(14.5);
    articleSays(A, '<b>$14.50</b>');
  });
  it('Activision', () => {
    articleSays(A, '<b>$84.73</b>', '<b>$123.87</b>', '6.50% to 8.00%', '2.25% to 2.75%');
  });
});

describe('Football field article', () => {
  const A = 'football-field';
  it('ranges match the other articles', () => {
    expect(fmt2(dcf(0.11, 0.03).perShare)).toBe('12.06');
    expect(fmt2(dcf(0.09, 0.03).perShare)).toBe('17.22');
    expect(cents((19 / 16 - 1) * 100)).toBe(18.75);
    articleSays(A, '$12.06', '$17.22', '18.75%', '<b>$17–$21</b>');
  });
  it('Twitter: $54.20 is inside every valuation bar', () => {
    const bars = [
      [46.4, 56.6],
      [45.5, 60.1],
      [39.1, 60.9],
      [50.3, 62.9],
      [49.7, 57.5],
      [50.0, 63.4],
      [36.5, 57.6],
    ];
    for (const [lo, hi] of bars) expect(54.2 > lo! && 54.2 < hi!).toBe(true);
    expect(Math.max(...bars.map((b) => b[0]!))).toBe(50.3);
    expect(Math.min(...bars.map((b) => b[1]!))).toBe(56.6);
    expect(pct(54.2 / 39.31 - 1)).toBe(38);
    expect(pct(1 - 54.2 / 71.69)).toBe(24);
    articleSays(A, '$39.31', '$71.69', '38% above', '24% below');
  });
});

describe('Sum of the parts article', () => {
  const A = 'sum-of-the-parts';
  it('three divisions', () => {
    const ev = 300 * 14 + 150 * 8 + 200 * 12 - 50 * 8;
    expect(ev).toBe(7400);
    expect((ev - 1400) / 300).toBe(20);
    expect(1 - 16 / 20).toBeCloseTo(0.2, 12);
    expect((300 + 150 + 200 - 50) * 8).toBe(4800);
    articleSays(
      A,
      '>7,400<',
      '>6,000<',
      '<b>$20 a share</b>',
      '<b>20% conglomerate discount</b>',
      '$4,800m',
    );
  });
  it('GE', () => {
    articleSays(A, '<b>$119 billion</b>', '<b>$192 billion</b>', '25% against 61%');
  });
});

describe('Acquisitions and synergies article', () => {
  const A = 'valuing-acquisitions-and-synergies';
  it('premium vs synergies', () => {
    const pvSyn = 50 / 0.1;
    expect(pvSyn).toBe(500);
    expect(1000 + pvSyn - 100 - (1300 + 30)).toBe(70);
    expect(1000 + pvSyn - 100 - 30).toBe(1370);
    expect(300 + 70 + 30).toBe(400);
    expect(1000 + 25 / 0.1 - 100 - 1330).toBe(-180);
    articleSays(A, '<b>+$70m</b>', '<b>$1,370m</b>, a 37% premium', 'a loss of <b>$180m</b>');
  });
  it('Kraft Heinz', () => {
    articleSays(
      A,
      '$16.50',
      '$1.5 billion',
      '$1.7 billion',
      '<b>$15.4 billion</b>',
      '36%',
      '26%',
      '$62 million',
      '$208 million',
    );
  });
});

describe('High-growth firms article', () => {
  const A = 'valuing-high-growth-and-loss-making-firms';
  it('five years, terminal value and survival', () => {
    const growth = [0.5, 0.4, 0.3, 0.2, 0.1];
    const margin = [-0.1, 0, 0.05, 0.1, 0.15];
    let prev = 100;
    let pv = 0;
    const out: string[][] = [];
    growth.forEach((g, i) => {
      const rev = prev * (1 + g);
      const ebit = rev * margin[i]!;
      const re = (rev - prev) / 2;
      const f = ebit - re;
      const d = f / 1.12 ** (i + 1);
      pv += d;
      out.push([rev, ebit, re, f, d].map(fmt2));
      prev = rev;
    });
    expect(out.map((r) => r[0])).toEqual(['150.00', '210.00', '273.00', '327.60', '360.36']);
    expect(out.map((r) => r[3])).toEqual(['-40.00', '-30.00', '-17.85', '5.46', '37.67']);
    expect(out.map((r) => r[4])).toEqual(['-35.71', '-23.92', '-12.71', '3.47', '21.38']);
    expect(fmt2(pv)).toBe('-47.49');
    const r6 = prev * 1.03;
    const f6 = r6 * 0.15 - (r6 - prev) / 2;
    const tv = f6 / 0.09;
    const pvTv = tv / 1.12 ** 5;
    expect([r6, r6 * 0.15, (r6 - prev) / 2, f6, tv, pvTv].map(fmt2)).toEqual([
      '371.17',
      '55.68',
      '5.41',
      '50.27',
      '558.56',
      '316.94',
    ]);
    expect(fmt2(pv + pvTv)).toBe('269.45');
    expect(fmt2(0.8 * (pv + pvTv))).toBe('215.56');
    // With 25% tax from Year 6.
    const f6t = r6 * 0.15 * 0.75 - (r6 - prev) / 2;
    const pvTvT = f6t / 0.09 / 1.12 ** 5;
    expect(fmt2(f6t)).toBe('36.35');
    expect(fmt2(pvTvT)).toBe('229.19');
    expect(fmt2(0.8 * (pv + pvTvT))).toBe('145.36');
    articleSays(A, '$36.35m', '$229.19m', '<b>$145.36m</b>');
    articleSays(A, '−47.49', '<b>$316.94m</b>', '<b>$269.45m</b>', '<b>$215.56m</b>', '3.6 times');
  });
  it('Uber', () => {
    expect(pct(11270 / 7932 - 1)).toBe(42);
    articleSays(
      A,
      '42% to $11.3 billion',
      '<b>$3.0 billion</b>',
      '$45',
      '<b>$61.7 billion</b>',
      '$47 billion to $124 billion',
    );
  });
});

describe('Accounting equation article', () => {
  const A = 'accounting-equation';
  it('personal finances, in dollars', () => {
    expect(24000 + 6000).toBe(30000);
    expect(30000 - 9000).toBe(21000);
    expect(24000 + 3000).toBe(6000 + 21000);
    articleSays(
      A,
      '$30,000 − $9,000 = $21,000',
      '<td class="num fx-a">$3,000 (−$3,000)</td>',
      '<td class="num fx-l">$6,000 (−$3,000)</td>',
    );
    expect(articleText(A)).not.toMatch(/₹|lakh|crore/);
  });
  it('six transactions end at 120 = 48 + 72, and the stepper data matches', () => {
    let cash = 0;
    let machine = 0;
    let stock = 0;
    let loan = 0;
    let supplier = 0;
    let capital = 0;
    let profit = 0;
    const states: number[][] = [];
    const snap = () => states.push([cash, machine, stock, loan, supplier, capital, profit]);
    cash += 60;
    capital += 60;
    snap();
    cash += 40;
    loan += 40;
    snap();
    cash -= 30;
    machine += 30;
    snap();
    stock += 20;
    supplier += 20;
    snap();
    cash += 22;
    stock -= 10;
    profit += 12;
    snap();
    cash -= 12;
    supplier -= 12;
    snap();
    // The stepper's state for each step, as written in the article.
    const body = articleText(A);
    const written = [...body.matchAll(/s: \[([\d, ]+)\]/g)].map((m) =>
      m[1]!.split(',').map(Number),
    );
    expect(written).toEqual(states);
    for (const [c, m, st, l, su, ca, p] of states) expect(c! + m! + st!).toBe(l! + su! + ca! + p!);
    expect(states.map(([c, m, st, l, su, ca, p]) => [c! + m! + st!, l! + su!, ca! + p!])).toEqual([
      [60, 0, 60],
      [100, 40, 60],
      [100, 40, 60],
      [120, 60, 60],
      [132, 60, 72],
      [120, 48, 72],
    ]);
    articleSays(
      A,
      'cash of 80 (60 + 40 − 30 + 22 − 12)',
      'liabilities of 48',
      'Equity is 60 + 12 = 72, and 120 = 48 + 72',
      'Assets rise by 22 − 10 = $12k',
    );
  });
  it('Apple: lines add up to the reported totals', () => {
    const assets = [29943, 35228, 33410, 54406, 91479, 45680, 74834];
    const liabilities = [68960, 9967, 10912, 8249, 78304, 85750, 45888];
    expect(assets.reduce((a, b) => a + b)).toBe(364980);
    expect(liabilities.reduce((a, b) => a + b)).toBe(308030);
    expect(308030 + 56950).toBe(364980);
    // The "other" lines are the rest of each subtotal.
    expect(152987 - 29943 - 35228 - 33410).toBe(54406);
    expect(211993 - 91479 - 45680).toBe(74834);
    expect(176392 - 68960 - 9967 - 10912 - 8249).toBe(78304);
    expect(131638 - 85750).toBe(45888);
    expect(152987 + 211993).toBe(364980);
    expect(176392 + 131638).toBe(308030);
    expect(pct(56950 / 364980)).toBe(16);
    expect((45680 / 364980) * 100).toBeCloseTo(12.5, 1);
    articleSays(A, '$364,980m', '$308,030m', '$56,950m', '308,030 + 56,950 = 364,980');
    articleSays(A, '$152,987m', '$211,993m', '$176,392m', '$131,638m', '$8,249m');
  });
  it('Apple: equity share over three years', () => {
    const share = (e: number, a: number) => ((e / a) * 100).toFixed(1);
    expect([share(56950, 364980), share(73733, 359241), share(112093, 404548)]).toEqual([
      '15.6',
      '20.5',
      '27.7',
    ]);
    expect(404548 - 112093).toBe(292455);
    articleSays(
      A,
      "['FY2025', 359241, 73733, '27 Sep 2025']",
      "['FY2026', 404548, 112093, '26 Sep 2026']",
      'Equity was 15.6% of assets at 28 Sep 2024, 20.5% at 27 Sep 2025 and 27.7% at 26 Sep 2026',
    );
  });
  it('interview answers balance', () => {
    // Depreciation +10 at 25% tax.
    const tax = 10 * 0.25;
    expect(-10 + tax).toBe(-7.5);
    expect(-(10 - tax)).toBe(-7.5);
    // Borrow 100 to buy back shares: assets 0 = +100 − 100.
    expect(100 - 100).toBe(0);
    // Subscription: 1,200 a year is 100 a month.
    expect(1200 / 12).toBe(100);
    // Obsolete stock.
    expect(-50).toBe(0 + -50);
    articleSays(
      A,
      'Assets −7.5 = Liabilities 0 + Equity −7.5 ✓',
      'tax bill falls by $2.50',
      'profit falls by $7.50',
      'Assets 0 = Liabilities +100 + Equity −100 ✓',
      'Month 1: 0 = −100 + 100 ✓',
      'Assets −50 = Liabilities 0 + Equity −50 ✓',
      'shareholders’ deficit of $1,791m',
      'one of $7,449m',
    );
  });
});

describe('Debits and credits article', () => {
  const A = 'debits-credits-and-t-accounts';
  it('trial balance balances', () => {
    const cash = 100 - 10 + 25;
    const receivables = 40 - 25;
    const debits = cash + receivables + 15 + 10;
    const credits = 15 + 100 + 40;
    expect([cash, receivables, debits, credits]).toEqual([115, 15, 155, 155]);
    expect(40 - 10).toBe(30);
    expect(115 + 15 + 15).toBe(145);
    expect(15 + 100 + 30).toBe(145);
    articleSays(A, '<b>debit of 115</b>', '155 = 155', '145 = 15 + 130');
  });
  it('Satyam', () => {
    articleSays(
      A,
      'Rs 5,361 crore',
      'Rs 5,040 crore',
      'Rs 376 crore',
      'Rs 490 crore',
      '6,603',
      '$379.6m',
      '$10.8m',
    );
  });
});

describe('Accruals article', () => {
  const A = 'accruals';
  it('gym', () => {
    expect(12000 / 12).toBe(1000);
    articleSays(A, '₹12,000', '₹1,000');
  });
  it('January and the first quarter', () => {
    expect(10000 - 1200 / 12 - 300).toBe(9600);
    expect(1200 - 100).toBe(1100);
    expect(10000 - 1200 - 300).toBe(8500);
    expect(10000 - 300 - 300).toBe(9400);
    expect(9400 - 8500).toBe(900);
    expect(1200 * (9 / 12)).toBe(900);
    articleSays(
      A,
      '<b>−$1,200</b>',
      '>9,600<',
      '$1,100',
      '<b>$8,500</b>',
      '$9,400',
      '$900 difference',
    );
  });
  it('Microsoft', () => {
    expect(64555 + 2710).toBe(67265);
    articleSays(
      A,
      '<b>$67,265m</b>',
      '$186,957m',
      '$179,876m',
      '$281,724m',
      '<b>$69,905m</b>',
      '$375 billion',
    );
  });
});

describe('Revenue recognition article', () => {
  const A = 'revenue-recognition';
  it('laptop and support', () => {
    const laptop = (1500 * 1200) / 1600;
    const support = (1500 * 400) / 1600;
    expect([laptop, support, support / 12]).toEqual([1125, 375, 31.25]);
    expect(laptop + 3 * (support / 12)).toBe(1218.75);
    expect(support - 3 * (support / 12)).toBe(281.25);
    articleSays(A, '<b>$1,125</b>', '<b>$375</b>', '$31.25 a month', '1,218.75', '281.25');
  });
  it('Tesco', () => {
    articleSays(
      A,
      '£1.1 billion',
      '£250 million',
      '<b>£263 million</b>',
      '£118 million',
      '£284 million',
      '£85 million',
      '£128,992,500',
    );
  });
});

describe('Cash flow statement article', () => {
  const A = 'cash-flow-statement';
  it('matches the drawing: 20 + 50 − 30 − 10 = 30', () => {
    const op = 35 + 15 - 8 + 8;
    const inv = -40 + 10;
    const fin = 15 - 5 - 20;
    expect([op, inv, fin]).toEqual([50, -30, -10]);
    expect(20 + op + inv + fin).toBe(30);
    expect(20000 + 50000 - 30000 - 10000).toBe(30000);
    articleSays(A, 'Closing cash = 20 + 50 − 30 − 10 = <b>30</b>', '₹30,000');
  });
  it('NVIDIA ties', () => {
    expect(64089 - 20421 - 42359).toBe(1309);
    expect(7280 + 1309).toBe(8589);
    articleSays(
      A,
      '+$64,089m',
      '−$20,421m',
      '−$42,359m',
      '<b>+1,309</b>',
      '<b>$8,589m</b>',
      '$33,706m',
    );
  });
});

describe('Receivables and bad debts article', () => {
  const A = 'receivables-and-bad-debts';
  it('ageing schedule gives the drawing’s 5 of 100', () => {
    const parts = [70000 * 0.01, 20000 * 0.05, 8000 * 0.2, 2000 * 0.85].map(Math.round);
    expect(parts).toEqual([700, 1000, 1600, 1700]);
    expect(parts.reduce((a, b) => a + b)).toBe(5000);
    expect(100000 - 5000).toBe(95000);
    articleSays(A, '>5,000<', '<b>$95,000</b>', '₹500');
  });
  it('Microsoft allowance rolls forward', () => {
    expect(397 + 153 - 116).toBe(434);
    expect(434 + 560 - 178).toBe(816);
    expect(816 + 234 - 252).toBe(798);
    expect(560 / 153).toBeGreaterThan(3);
    articleSays(A, '$560m', '$816m', '$446m', '$788m');
  });
});

describe('Inventory methods article', () => {
  const A = 'inventory-methods';
  it('matches the drawing: FIFO 22, average 24, LIFO 26', () => {
    const cogs = { fifo: 10 + 12, avg: (36 / 3) * 2, lifo: 14 + 12 };
    expect(cogs).toEqual({ fifo: 22, avg: 24, lifo: 26 });
    for (const c of Object.values(cogs)) expect(c + (36 - c)).toBe(36);
    expect([40 - 22, 40 - 24, 40 - 26]).toEqual([18, 16, 14]);
    expect([18, 16, 14].map((p) => p * 0.25)).toEqual([4.5, 4, 3.5]);
    expect(14 - 10).toBe(4);
    articleSays(A, '>4.5<', '>3.5<', '14 − 10 = 4');
  });
  it('ExxonMobil', () => {
    expect(pct(10 / 19.444)).toBe(51);
    articleSays(
      A,
      '$19,444m',
      '<b>$10 billion higher</b>',
      '$5.4 billion',
      '$14.9 billion',
      '$367m',
      '$176m',
    );
  });
});

describe('Depreciation article', () => {
  const A = 'depreciation';
  it('matches the drawing: 100 over 5 years is 20 a year', () => {
    expect(100 / 5).toBe(20);
    expect(Math.round((60000 - 15000) / 3)).toBe(15000);
    let bv = 100;
    const charges: number[] = [];
    for (let y = 1; y <= 3; y++) {
      const c = bv * 0.4;
      charges.push(Number(c.toFixed(1)));
      bv -= c;
    }
    expect(Number(bv.toFixed(1))).toBe(21.6);
    charges.push(Number((bv / 2).toFixed(1)), Number((bv / 2).toFixed(1)));
    expect(charges).toEqual([40, 24, 14.4, 10.8, 10.8]);
    expect(cents(charges.reduce((a, b) => a + b))).toBe(100);
    expect([60 / 5, 20 - 60 / 5]).toEqual([12, 8]);
    articleSays(A, '40% × 36 = 14.4', '10.8 a year', '12 a year', '<b>8 a year</b>');
  });
  it('servers', () => {
    articleSays(A, '$3.9 billion', '$3.7 billion', '$3.2 billion', '$2.5 billion', '$0.7 billion');
  });
});

describe('Goodwill and intangibles article', () => {
  const A = 'goodwill-and-intangibles';
  it('matches the drawing: 100 − 70 = 30', () => {
    expect(50 + 15 + 5).toBe(70);
    expect(100 - 70).toBe(30);
    expect(70 + 30 - 80).toBe(20);
    expect(30 - 20).toBe(10);
    expect(50 - 30).toBe(20);
    articleSays(A, '50 + 15 + 5 = <b>70</b>', '100 − 70 = <b>30</b>', '100 − 80 = <b>20</b>');
  });
});

describe('Leases article', () => {
  const A = 'leases';
  it('five-year schedule', () => {
    const pv = npv(0.06, [0, 10000, 10000, 10000, 10000, 10000]);
    expect(fmt2(pv)).toBe('42,123.64');
    expect((pv / 10000).toFixed(4)).toBe('4.2124');
    let liab = pv;
    const dep = pv / 5;
    const rows: string[][] = [];
    let total = 0;
    for (let y = 1; y <= 5; y++) {
      const int = liab * 0.06;
      const end = liab + int - 10000;
      rows.push([fmt2(liab), fmt2(int), fmt2(Math.abs(end)), fmt2(dep), fmt2(int + dep)]);
      total += int + dep;
      liab = end;
    }
    expect(rows.map((r) => r[1])).toEqual([
      '2,527.42',
      '2,079.06',
      '1,603.81',
      '1,100.04',
      '566.04',
    ]);
    expect(rows.map((r) => r[4])).toEqual([
      '10,952.15',
      '10,503.79',
      '10,028.53',
      '9,524.76',
      '8,990.77',
    ]);
    expect(rows.map((r) => r[2])).toEqual([
      '34,651.06',
      '26,730.12',
      '18,333.93',
      '9,433.96',
      '0.00',
    ]);
    expect(Math.round(total)).toBe(50000);
    for (const r of rows) for (const v of r) articleSays(A, v);
    articleSays(A, '<b>$42,123.64</b>', '<b>$10,000 a year higher</b>');
  });
});

describe('Deferred tax article', () => {
  const A = 'deferred-tax';
  it('matches the drawing: 60 of depreciation, 20/20/20 vs 40/15/5', () => {
    const book = [20, 20, 20];
    const tax = [40, 15, 5];
    let diff = 0;
    const rows = book.map((b, i) => {
      const current = (100 - tax[i]!) * 0.25;
      const expense = (100 - b) * 0.25;
      diff += tax[i]! - b;
      return [current, expense - current, expense, diff * 0.25];
    });
    expect(rows).toEqual([
      [15, 5, 20, 5],
      [21.25, -1.25, 20, 3.75],
      [23.75, -3.75, 20, 0],
    ]);
    expect(20 * 0.2).toBe(4);
    articleSays(A, '25% × 60 = 15', '25% × 20 = 5', '20 × 20% = 4', '<b>gain of 1</b>');
  });
});

describe('Ratio analysis and DuPont article', () => {
  const A = 'ratio-analysis-and-dupont';
  it('matches the drawing: 10% × 1.5 × 2 = 30%', () => {
    const roe = (ni: number, s: number, a: number, e: number) => [ni / s, s / a, a / e, ni / e];
    const [ma, ta, la, ra] = roe(150, 1500, 1000, 500);
    const [mb, tb, lb, rb] = roe(60, 3000, 1000, 200);
    expect([ma, ta, la, ra]).toEqual([0.1, 1.5, 2, 0.3]);
    expect([mb, tb, lb, rb]).toEqual([0.02, 3, 5, 0.3]);
    expect(ma! * ta! * la!).toBeCloseTo(0.3, 12);
    expect(mb! * tb! * lb!).toBeCloseTo(0.3, 12);
    expect(0.01 * 3 * 5).toBeCloseTo(0.15, 12);
    articleSays(A, '150 ÷ 500 = 30%', '60 ÷ 200 = 30%', 'halve to 15%');
  });
});

describe('Earnings quality article', () => {
  const A = 'earnings-quality';
  it('three years of warning signs', () => {
    const ni = [50, 60, 70];
    const cfo = [48, 35, 12];
    const sales = [500, 550, 600];
    const rec = [60, 110, 180];
    expect(ni.map((n, i) => n - cfo[i]!)).toEqual([2, 25, 58]);
    expect(cfo.map((c, i) => cents(c / ni[i]!))).toEqual([0.96, 0.58, 0.17]);
    expect(rec.map((r, i) => Number(((r / sales[i]!) * 365).toFixed(1)))).toEqual([
      43.8, 73, 109.5,
    ]);
    expect([pct(60 / 50 - 1), pct(70 / 60 - 1)]).toEqual([20, 17]);
    expect(180 / 60).toBe(3);
    expect(pct(600 / 500 - 1)).toBe(20);
    articleSays(A, '43.8', '73.0', '109.5', '180 ÷ 600 × 365 = 109.5');
  });
});

describe('Financial Accounting real cases (second set)', () => {
  it('Microsoft and Nokia', () => {
    articleSays(
      'goodwill-and-intangibles',
      '$9.4 billion',
      '$4,509m',
      '$5,456m of goodwill',
      '<b>$5.1 billion</b>',
      '$2.2 billion',
      '$7.5 billion',
    );
  });
  it('Tesco and IFRS 16', () => {
    expect(13204 / 2863).toBeGreaterThan(4);
    articleSays(
      'leases',
      '£7,713m',
      '£10,505m',
      '£2,863m',
      '<b>£13,204m</b>',
      '£401m to £2,607m',
      '£57m',
    );
  });
  it('Citigroup', () => {
    expect(cents(12.4 + 7.9 + 2.3)).toBe(22.6);
    articleSays(
      'deferred-tax',
      '<b>$22.6 billion</b>',
      '$12.4 billion',
      '$7.9 billion',
      '$2.3 billion',
      '$46.7 billion to $22.5 billion',
      '<b>$6.8 billion loss</b>',
    );
  });
  it('Walmart and Apple DuPont (our calculation)', () => {
    const d = (ni: number, s: number, a: number, e: number) => [
      ((ni / s) * 100).toFixed(2),
      (s / a).toFixed(2),
      (a / e).toFixed(2),
      ((ni / e) * 100).toFixed(1),
    ];
    expect(d(21893, 713163, 284668, 99617)).toEqual(['3.07', '2.51', '2.86', '22.0']);
    expect(d(112010, 416161, 359241, 73733)).toEqual(['26.92', '1.16', '4.87', '151.9']);
    articleSays('ratio-analysis-and-dupont', '713,163', '112,010', '22.0%', '151.9%', '26.92%');
  });
  it('Carillion', () => {
    expect(146.7 - 73.3).toBeCloseTo(73.4, 9);
    expect(Math.round((73.3 / 129.5) * 100) / 100).toBe(0.57);
    articleSays(
      'earnings-quality',
      '£146.7m before tax',
      '<b>£129.5m</b>',
      '£301.5m',
      'about 0.57',
      '<b>£73.3m</b>',
      '£290.6m',
      '<b>£845m</b>',
      '£1,045m',
      '£29m',
    );
  });
});

/** Normal-curve helpers for the statistics articles: twoSidedP with huge degrees of freedom is z. */
const zTwo = (z: number) => twoSidedP(z, 1e7);
const zUpper = (z: number) => zTwo(z) / 2;
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
const sampleSd = (a: number[]) => {
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
};
const choose = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
};
const binom = (n: number, k: number, p: number) => choose(n, k) * p ** k * (1 - p) ** (n - k);

describe('Descriptive statistics article', () => {
  const A = 'descriptive-statistics';
  it('one high earner', () => {
    const all = [3, 4, 4, 5, 6, 8, 40];
    const six = all.slice(0, 6);
    expect(mean(all)).toBe(10);
    expect(mean(six)).toBe(5);
    expect(cents(sampleSd(all))).toBe(13.33);
    expect(cents(sampleSd(six))).toBe(1.79);
    const squares = all.map((x) => (x - 10) ** 2);
    expect(squares).toEqual([49, 36, 36, 25, 16, 4, 900]);
    expect(squares.reduce((a, b) => a + b, 0)).toBe(1066);
    expect(cents(1066 / 6)).toBe(177.67);
    articleSays(A, '70 ÷ 7 = 10', '30 ÷ 6 = 5', '<b>13.33</b>', '1.79', '40 − 3 = 37', '1,066');
  });
});

describe('Probability rules article', () => {
  const A = 'probability-rules';
  it('late train', () => {
    expect(100 * 0.25 * 0.6).toBe(15);
    expect(15 / 20).toBe(0.75);
    articleSays(A, '75% chance');
  });
  it('positive test', () => {
    const sick = 10000 * 0.01;
    const truePos = sick * 0.95;
    const falsePos = (10000 - sick) * 0.05;
    expect([sick, truePos, falsePos, truePos + falsePos]).toEqual([100, 95, 495, 590]);
    expect(pct(95 / 590, 1)).toBe(16.1);
    expect(0.0095 / 0.059).toBeCloseTo(95 / 590, 12);
    articleSays(A, '95 ÷ 590 = <b>16.1%</b>', '0.0095 + 0.0495 = 0.059', '9,405', '9,410');
  });
});

describe('Expected value and variance article', () => {
  const A = 'expected-value-and-variance';
  it('phone insurance', () => {
    expect(0.05 * 20000).toBe(1000);
    articleSays(A, '₹1,000', '₹300 a phone');
  });
  it('risky project', () => {
    const outcomes: [number, number][] = [
      [50, 0.2],
      [10, 0.5],
      [-20, 0.3],
    ];
    const ev = outcomes.reduce((s, [x, p]) => s + x * p, 0);
    expect(cents(ev)).toBe(9);
    const parts = outcomes.map(([x, p]) => cents(p * (x - 9) ** 2));
    expect(parts).toEqual([336.2, 0.5, 252.3]);
    expect(cents(parts.reduce((a, b) => a + b, 0))).toBe(589);
    expect(cents(Math.sqrt(589))).toBe(24.27);
    articleSays(A, '<b>9</b>', '√589 = <b>24.27</b>', '336.2', '252.3');
  });
});

describe('Probability distributions article', () => {
  const A = 'probability-distributions';
  it('help desk (Poisson, 4 an hour)', () => {
    expect(Math.exp(-4)).toBeCloseTo(0.0183, 4);
    let upTo7 = 0;
    for (let k = 0; k <= 7; k++)
      upTo7 += (Math.exp(-4) * 4 ** k) / [1, 1, 2, 6, 24, 120, 720, 5040][k]!;
    expect(Math.round((1 - upTo7) * 100)).toBe(5);
    articleSays(A, 'e⁻⁴ ≈ 1.8%', 'about 5%');
  });
  it('overbooking table', () => {
    const row = (n: number) => {
      let over = 0;
      let bumped = 0;
      for (let k = 101; k <= n; k++) {
        over += binom(n, k, 0.95);
        bumped += (k - 100) * binom(n, k, 0.95);
      }
      return [Number((n * 0.95).toFixed(1)), pct(over, 1), cents(bumped)];
    };
    expect(row(100)).toEqual([95, 0, 0]);
    expect(row(102)).toEqual([96.9, 3.4, 0.04]);
    expect(row(104)).toEqual([98.8, 23.1, 0.37]);
    expect(row(106)).toEqual([100.7, 56.2, 1.29]);
    articleSays(A, '96.9', '3.4%', '23.1%', '0.37', '56.2%', '1.29', 'about <b>23%</b>');
  });
});

describe('Normal distribution and z-scores article', () => {
  const A = 'normal-distribution-and-z-scores';
  it('exam z-scores', () => {
    expect((72 - 60) / 8).toBe(1.5);
    expect((80 - 70) / 10).toBe(1);
    articleSays(A, '(72 − 60) ÷ 8 = 1.5', '(80 − 70) ÷ 10 = 1.0');
  });
  it('rice bags', () => {
    expect(pct(1 - zTwo(1), 1)).toBe(68.3);
    expect(pct(1 - zTwo(2), 1)).toBe(95.4);
    expect((490 - 500) / 4).toBe(-2.5);
    expect(pct(zUpper(2.5), 2)).toBe(0.62);
    // z with 0.1% below it is −3.09.
    expect(zUpper(3.09)).toBeCloseTo(0.001, 4);
    expect(cents(490 + 3.09 * 4)).toBe(502.36);
    expect(cents(490 + 3.09 * 3)).toBe(499.27);
    articleSays(A, '68.3%', '95.4%', '0.62%', '<b>502.36 g</b>', '499.27 g', '2.36 g');
  });
  it('Motorola: 3.4 per million beyond z = 4.5', () => {
    expect(Math.round(zUpper(4.5) * 1e7) / 10).toBe(3.4);
    expect(Math.round(zUpper(1.5) * 1e6)).toBe(66807);
    expect(Math.round(66807 / 3.4 / 1000)).toBe(20);
    articleSays(A, '<b>3.4 defects per million</b>', '66,800', '20,000-fold', '99,000');
  });
});

describe('Sampling distributions article', () => {
  const A = 'sampling-distributions';
  it('standard errors and tail chances', () => {
    expect([4, 36, 144].map((n) => 12 / Math.sqrt(n))).toEqual([6, 2, 1]);
    expect(pct(zUpper((36 - 30) / 6), 1)).toBe(15.9);
    expect(pct(zUpper((36 - 30) / 2), 2)).toBe(0.13);
    expect(Math.round(1 / zUpper(3) / 10) * 10).toBe(740);
    expect(cents(1.96 * 2)).toBe(3.92);
    articleSays(A, '15.9% (z = 1)', '0.13% (z = 3)', 'once in 740', '<b>26.08 to 33.92</b>');
  });
  it('Gates small schools (Wainer)', () => {
    expect(6 / 50).toBe(0.12);
    expect(9 / 50).toBe(0.18);
    expect(0.12 / 0.03).toBeCloseTo(4, 10);
    articleSays(A, '1,662', '<b>12%</b>', '<b>18%</b>', '$2 billion');
  });
});

describe('Confidence intervals article', () => {
  const A = 'confidence-intervals';
  it('satisfaction proportion', () => {
    const se = Math.sqrt((0.6 * 0.4) / 400);
    expect(Number(se.toFixed(4))).toBe(0.0245);
    expect(Number((1.96 * se).toFixed(3))).toBe(0.048);
    expect(pct(0.6 - 1.96 * se, 1)).toBe(55.2);
    expect(pct(0.6 + 1.96 * se, 1)).toBe(64.8);
    expect(pct(1.96 * Math.sqrt(0.24 / 1600), 1)).toBe(2.4);
    articleSays(A, '0.0245', '55.2% to 64.8%', '2.4 points');
  });
  it('delivery mean', () => {
    expect(twoSidedP(2.03, 35)).toBeCloseTo(0.05, 3);
    expect(cents(32.4 - 2.03)).toBe(30.37);
    expect(cents(32.4 + 2.03)).toBe(34.43);
    articleSays(A, '<b>30.37 to 34.43 minutes</b>');
  });
  it('Gallup margin', () => {
    expect(pct(1.96 * Math.sqrt(0.25 / 1000), 1)).toBe(3.1);
    expect(Math.round(1000 / (4 / 3.1) ** 2 / 100) * 100).toBe(600);
    articleSays(A, '<b>63%</b>', '<b>±4 percentage points</b>', '±3.1', '59% to 67%');
  });
});

describe('Hypothesis tests article', () => {
  const A = 'hypothesis-tests';
  it('fair coin', () => {
    const nineOrMore = binom(10, 9, 0.5) + binom(10, 10, 0.5);
    expect(Math.round(2 * nineOrMore * 100)).toBe(2);
    articleSays(A, 'about 2% of the time');
  });
  it('delivery test', () => {
    const t = tStatistic(32.4, 30, 6, 36);
    expect(t).toBeCloseTo(2.4, 10);
    expect(twoSidedP(t, 35)).toBeCloseTo(0.02, 2);
    articleSays(A, '6 ÷ √36', '(32.4 − 30) ÷ 1.0', '2.03', '≈ 0.02');
  });
  it('Guinness: 14 to 1 is a one-sided p of about 0.07', () => {
    expect(Number((14 / 15).toFixed(3))).toBe(0.933);
    expect(Math.round((1 - 0.934) * 100) / 100).toBe(0.07);
    articleSays(A, '33.7 lb', '<b>11</b>', '“about 14 to 1”', '19 to 1');
  });
});

describe('p-values and errors article', () => {
  const A = 'p-values-and-errors';
  it('real and false wins', () => {
    expect(100 * 0.8).toBe(80);
    expect(900 * 0.05).toBe(45);
    expect(45 / 125).toBe(0.36);
    expect(Math.round((1 - 0.95 ** 20) * 100)).toBe(64);
    expect(pct(1 - (1 - 0.05 / 20) ** 20, 1)).toBe(4.9);
    articleSays(A, '45 ÷ 125 = <b>36%</b>', '1 − 0.95²⁰ = <b>64%</b>', '0.0025', '4.9%');
  });
  it('Amgen', () => {
    expect(Math.round((6 / 53) * 100)).toBe(11);
    articleSays(A, '<b>53</b>', '<b>6</b>', 'about 11%', 'about 25%');
  });
});

describe('Comparing two groups article', () => {
  const A = 'comparing-two-groups';
  it('training trial', () => {
    const se = Math.sqrt(400 / 50 + 400 / 50);
    expect(se).toBe(4);
    expect(10 / se).toBe(2.5);
    expect(Number(zTwo(2.5).toFixed(3))).toBe(0.012);
    expect([cents(10 - 1.96 * 4), cents(10 + 1.96 * 4)]).toEqual([2.16, 17.84]);
    expect(twoSidedP(1.984, 98)).toBeCloseTo(0.05, 3);
    articleSays(A, '√(8 + 8)', '2.16 to 17.84', '0.012', '1.98');
  });
  it('Pfizer–BioNTech', () => {
    expect(pct(8 / 17411, 3)).toBe(0.046);
    expect(pct(162 / 17511, 3)).toBe(0.925);
    const v = 8 / 2.214;
    const p = 162 / 2.222;
    expect(cents(v)).toBe(3.61);
    expect(Number(p.toFixed(1))).toBe(72.9);
    expect(Math.round((1 - v / p) * 100)).toBe(95);
    const pooled = 170 / (17411 + 17511);
    const se = Math.sqrt(pooled * (1 - pooled) * (1 / 17411 + 1 / 17511));
    expect(Math.round((162 / 17511 - 8 / 17411) / se)).toBe(12);
    articleSays(A, '<b>8</b>', '<b>162</b>', '17,411', '17,511', '8 ÷ 2.214 = 3.61', '<b>95%</b>');
  });
});

describe('A/B testing article', () => {
  const A = 'ab-testing';
  it('checkout button', () => {
    expect([62 / 2000, 88 / 2000, 150 / 4000]).toEqual([0.031, 0.044, 0.0375]);
    expect(Math.round((0.013 / 0.031) * 100)).toBe(42);
    const se = Math.sqrt(0.0375 * 0.9625 * (1 / 2000 + 1 / 2000));
    expect(Number(se.toFixed(4))).toBe(0.006);
    expect(cents(0.013 / se)).toBe(2.16);
    expect(cents(zTwo(0.013 / se))).toBe(0.03);
    const unpooled = Math.sqrt((0.031 * 0.969 + 0.044 * 0.956) / 2000);
    expect(Number((0.013 - 1.96 * unpooled).toFixed(3))).toBe(0.001);
    expect(Number((0.013 + 1.96 * unpooled).toFixed(3))).toBe(0.025);
    articleSays(A, '<b>42%</b>', '<b>2.16</b>', 'about 0.03', '0.1 to 2.5 points');
  });
  it('half the traffic', () => {
    const se = Math.sqrt(0.0375 * 0.9625 * (1 / 1000 + 1 / 1000));
    expect(pct(se, 2)).toBe(0.85);
    expect(cents(0.013 / se)).toBe(1.53);
    expect(cents(zTwo(0.013 / se))).toBe(0.13);
    articleSays(A, '0.85 points', '1.53 (p ≈ 0.13)');
  });
  it('Bing', () => {
    articleSays(A, '<b>12%</b>', '<b>$100 million a year</b>', '<b>10,000 experiments a year</b>');
  });
});

describe('Correlation article', () => {
  const A = 'correlation';
  it('advertising and sales', () => {
    const x = [2, 4, 6, 8, 10];
    const y = [5, 9, 7, 13, 11];
    const products = x.map((xi, i) => (xi - 6) * (y[i]! - 9) + 0);
    expect(products).toEqual([16, 0, 0, 8, 8]);
    const sxy = products.reduce((a, b) => a + b, 0);
    const sxx = x.reduce((s, v) => s + (v - 6) ** 2, 0);
    const syy = y.reduce((s, v) => s + (v - 9) ** 2, 0);
    expect([sxy, sxx, syy]).toEqual([32, 40, 40]);
    expect(sxy / Math.sqrt(sxx * syy)).toBe(0.8);
    articleSays(A, '32 ÷ 40 = <b>0.8</b>', 'r² = 0.64');
  });
  it('Google Flu Trends', () => {
    expect(128 * 9).toBe(1152);
    articleSays(
      A,
      '<b>50 million</b>',
      '<b>45</b>',
      '<b>0.90</b>',
      '<b>0.97</b>',
      '<b>100 of 108 weeks</b>',
    );
  });
});

describe('Simple regression article', () => {
  const A = 'simple-regression';
  it('advertising and sales', () => {
    const x = [1, 2, 3, 4, 5];
    const y = [12, 15, 19, 20, 24];
    const sxy = x.reduce((s, v, i) => s + (v - 3) * (y[i]! - 18), 0);
    const sxx = x.reduce((s, v) => s + (v - 3) ** 2, 0);
    expect([sxy, sxx]).toEqual([29, 10]);
    const b = sxy / sxx;
    const a = 18 - b * 3;
    expect(b).toBe(2.9);
    expect(cents(a)).toBe(9.3);
    const fitted = x.map((v) => cents(9.3 + 2.9 * v));
    expect(fitted).toEqual([12.2, 15.1, 18, 20.9, 23.8]);
    const sse = y.reduce((s, v, i) => s + (v - fitted[i]!) ** 2, 0);
    expect(cents(sse)).toBe(1.9);
    expect(Number((1 - 1.9 / 86).toFixed(3))).toBe(0.978);
    expect(cents(9.3 + 2.9 * 6)).toBe(26.7);
    expect(cents(9.3 + 2.9 * 20)).toBe(67.3);
    articleSays(A, '29 ÷ 10 = <b>2.9</b>', '<b>9.3</b>', '<b>0.978</b>', '₹67.3 lakh', '26.7');
  });
  it('Big Mac index, January 2026', () => {
    const fair = (gdp: number) => 4.4877 + 0.19679 * (gdp / 10000);
    expect(cents(fair(5910))).toBe(4.6);
    expect(cents(fair(79906))).toBe(6.06);
    expect(Math.round((2.51 / 6.12 - 1) * 100)).toBe(-59);
    articleSays(
      A,
      '$4.49 + $0.197 × (GDP per person in $10,000s)',
      '$4.60',
      '$2.51',
      '44.8%',
      '51.5%',
      '<b>0.12</b>',
    );
  });
});

describe('Statistics real cases (first set)', () => {
  it('Goldman Sachs International pay gaps', () => {
    expect(cents(50.4 / 27.9)).toBe(1.81);
    articleSays(
      'descriptive-statistics',
      '<b>27.9%</b>',
      '<b>50.4%</b>',
      '59.8%',
      '25.4%',
      '55.6%',
      '36.4%',
      '1.8 times',
    );
  });
  it('Cologuard', () => {
    expect(pct(60 / 1613, 2)).toBe(3.72);
    expect(Math.round(1613 / 60)).toBe(27);
    expect(pct(65 / 9989, 1)).toBe(0.7);
    // Bayes with the trial's rates reproduces the regulator's figure.
    const p = 65 / 9989;
    expect(pct((0.923 * p) / (0.923 * p + (1 - 0.844) * (1 - p)), 1)).toBe(3.7);
    articleSays(
      'probability-rules',
      '<b>92.3%</b>',
      '73.8%',
      '86.6%',
      '94.9%',
      '1,613',
      '<b>60</b>',
      '<b>3.72%</b>',
      'about 1 in 27',
      '322',
    );
  });
  it('Lotto expected value', () => {
    const fixed = 1 / 5.4 + 10 / 48.4 + 50 / 1091 + 1000 / 72208 + 1e6 / 3754790;
    expect(cents(fixed)).toBe(0.72);
    expect(cents(0.0888 * 2)).toBe(0.18);
    expect(cents(fixed + 0.0888 * 2)).toBe(0.9);
    const ex2 = 1 / 5.4 + 100 / 48.4 + 2500 / 1091 + 1e6 / 72208 + 1e12 / 3754790;
    expect(Math.sqrt(ex2 - fixed ** 2)).toBeGreaterThan(500);
    expect(Math.round((1 - 1 / 4.9) * 100)).toBe(80);
    expect(cents(4351.1 / 7886.3)).toBe(0.55);
    articleSays(
      'expected-value-and-variance',
      '<b>£0.90</b>',
      '£1.10',
      '8.88%',
      '£500',
      '£7,886m',
      '55p',
      '23p',
    );
  });
  it('United Airlines', () => {
    articleSays(
      'probability-distributions',
      '<b>up to $10,000</b>',
      '<b>0.25</b>',
      '9 April 2017',
      'Flight 3411',
    );
  });
});

describe('Statistics review additions', () => {
  it('interquartile ranges', () => {
    // Medians of the lower and upper halves (the median itself excluded when n is odd).
    expect([4, 8, 8 - 4]).toEqual([4, 8, 4]);
    expect([4, 6, 6 - 4]).toEqual([4, 6, 2]);
    articleSays('descriptive-statistics', '8 − 4 = 4', '6 − 4 = 2', 'only doubles');
  });
  it('a second positive test', () => {
    expect(Math.round(((0.161 * 0.95) / (0.161 * 0.95 + 0.839 * 0.05)) * 100)).toBe(78);
    articleSays('probability-rules', 'about 78%');
  });
  it('Lotto: 50% less the 9.34% reserve', () => {
    expect(Math.round(50 * (1 - 0.0934))).toBe(45);
    articleSays('expected-value-and-variance', 'leaving about 45%');
  });
  it('training trial with t on 98 degrees of freedom', () => {
    expect(Number(twoSidedP(2.5, 98).toFixed(3))).toBe(0.014);
    articleSays('comparing-two-groups', 'p ≈ 0.014');
  });
  it('correlation of 0.8 from five points', () => {
    const t = (0.8 * Math.sqrt(3)) / Math.sqrt(1 - 0.64);
    expect(cents(t)).toBe(2.31);
    expect(cents(twoSidedP(t, 3))).toBe(0.1);
    articleSays('correlation', 'p ≈ 0.10');
  });
  it('Big Mac: Switzerland against its own line and the US', () => {
    expect(Math.round((9.08 / 6.06 - 1) * 100)).toBe(50);
    expect(Math.round((6.12 / 6.183 - 1) * 100)).toBe(-1);
    articleSays('simple-regression', 'about 50% above its fitted $6.06', '51.5% overvalued');
  });
});

describe('Accounting information article', () => {
  const A = 'accounting-information';
  it('the taco truck: four statements that tie together', () => {
    // Income statement
    expect(120000 - 102000).toBe(18000);
    // Equity statement: start + profit − paid to owner
    expect(12000 + 18000 - 8000).toBe(22000);
    // Cash flow statement: start + operations − equipment − loan − owner = end
    expect(7000 + 16000 - 6000 - 4000 - 8000).toBe(5000);
    // Balance sheet: assets = loan + equity, with the cash from the cash flow statement
    expect(30000 + 2000 + 5000).toBe(37000);
    expect(15000 + 22000).toBe(37000);
    articleSays(
      A,
      "['is-sales', 'Sales', '120,000']",
      "['is-profit', 'Profit for the year', '18,000', 's']",
      "['bs-cash', 'Cash', '5,000']",
      "['bs-ta', 'Total assets', '37,000', 's']",
      "['cf-end', 'Cash at the end of the year', '5,000', 's']",
      "['eq-close', 'Equity at the end', '22,000', 's']",
      '$12,000 + $18,000 − $8,000 = $22,000',
      '$37,000 = $15,000 + $22,000',
    );
    expect(articleText(A)).not.toMatch(/₹|lakh|crore|Ind AS/);
    // A line that starts with <b> after a word loses its space in the built page ("that<b>").
    const raw = readFileSync(`src/components/articles/${A}.astro`, 'utf8');
    expect(raw).not.toMatch(/[A-Za-z,]\n\s*<b>/);
  });
  it('every matcher answer points at a row on the right statement', () => {
    const body = articleText(A);
    const rows = new Set([...body.matchAll(/\[ ?'((?:bs|is|cf|eq)-[a-z]+)'/g)].map((m) => m[1]));
    const answers = [...body.matchAll(/\[ '[^']+', '(bs|is|cf|eq)', '([a-z,-]+)', '[^']+', \]/g)];
    expect(answers).toHaveLength(8);
    for (const [, st, ids] of answers) {
      for (const id of ids!.split(',')) {
        expect(rows.has(id), id).toBe(true);
        expect(id.startsWith(`${st}-`), `${id} sits on ${st}`).toBe(true);
      }
    }
  });
  it('materiality findings: percentages and verdicts', () => {
    const pbt = 2000;
    const p = (v: number) => ((v / pbt) * 100).toFixed(1);
    expect(pbt * 0.05).toBe(100);
    expect([30, 150, 90, 120, 40].map(p)).toEqual(['1.5', '7.5', '4.5', '6.0', '2.0']);
    expect(30 + 90).toBe(120);
    expect(2000 - 40).toBe(1960);
    expect(1960).toBeLessThan(1980);
    const verdicts = [...articleText(A).matchAll(/v: (\d+), material: (true|false)/g)].map(
      (m) => [Number(m[1]), m[2] === 'true'] as const,
    );
    expect(verdicts).toEqual([
      [30, false],
      [150, true],
      [90, false],
      [120, true],
      [40, true],
    ]);
    articleSays(A, 'corrected profit is $2,000k − $40k = $1,960k');
  });
  it('the auditor sandbox follows size first, then qualitative factors', () => {
    expect(materiality(2000, 90, 5, []).material).toBe(false);
    expect(materiality(2000, 90, 5, []).pct).toBeCloseTo(4.5);
    expect(materiality(2000, 100, 5, []).material).toBe(true);
    expect(materiality(2000, 40, 5, ['It hides a broken loan agreement.']).material).toBe(true);
    expect(materiality(2000, 0, 5, ['x']).material).toBe(false);
    // An error at least as large as reported profit hides a loss.
    const loss = materiality(300, 300, 200, []);
    expect(loss.material).toBe(true);
    expect(loss.reasons).toContain('It turns a loss into a reported profit.');
  });
  it('NVIDIA: each year balances, growth and filing dates are right', () => {
    const years = [
      [60922, 29760, 28090, 65728, 22750, 42978],
      [130497, 72880, 64089, 111601, 32274, 79327],
      [215938, 120067, 102718, 206803, 49510, 157293],
    ];
    for (const [, , , a, l, e] of years) expect(l! + e!).toBe(a);
    expect(Math.round((130497 / 60922 - 1) * 100)).toBe(114);
    expect(Math.round((72880 / 29760 - 1) * 100)).toBe(145);
    expect(43210).toBeGreaterThan(32274);
    const days = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 864e5;
    expect(days('2025-01-26', '2025-02-26')).toBe(31);
    expect(days('2026-01-25', '2026-02-25')).toBe(31);
    const body = articleText(A);
    for (const y of years) expect(body).toContain(y.join(', '));
    articleSays(
      A,
      'revenue rose 114% to **$130,497m** and net income 145% to **$72,880m**',
      '22,750 + 42,978 = 65,728; 32,274 + 79,327 = 111,601; 49,510 + 157,293 = 206,803',
      'filed on <b>26 Feb 2025</b>: 31 days later',
      'nvda-20250126.htm',
      'nvda-20260125.htm',
    );
  });
});
