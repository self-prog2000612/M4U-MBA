/** The 29 variants, ported from the prototype's VIZV object. */
import { VIZ, type Bar } from './base';

const range = (t: string, a: string, b: string, z: string) => () => VIZ.range({ t, a, b, z });
const compare = (t: string, g: Array<[string, Bar[]]>) => () => VIZ.compare({ t, g });
const tree = (root: string, mids: string[], leaves: string[][]) => () =>
  VIZ.tree({ root, mids, leaves });
const curves = (t: string, a: string, b: string, dot: string, x?: string, y?: string) => () =>
  VIZ.curves({ t, a, b, dot, ...(x ? { x } : {}), ...(y ? { y } : {}) });

export const VIZV = {
  'range-tp': () => VIZ.range(),
  'range-zopa': range(
    'The zone of possible agreement',
    "Seller's walk-away",
    "Buyer's walk-away",
    'ZOPA',
  ),
  'range-ff': range(
    'Value ranges from each method',
    'Trading comps',
    'DCF range',
    'Overlap = sensible value',
  ),
  'range-irp': range(
    'Higher interest is offset by currency moves',
    'Earn more interest',
    'Lose on the currency',
    'No free lunch',
  ),
  'cmp-roi': compare('ROI falls but residual income rises', [
    [
      'ROI',
      [
        [100, '20%'],
        [93, '18.6%'],
      ],
    ],
    [
      'Residual income ($000)',
      [
        [96, '120'],
        [110, '138'],
      ],
    ],
  ]),
  'cmp-var': compare('Actual cost vs standard cost', [
    ['Standard', [[110, '$10,000']]],
    ['Price', [[30, '−$440 F', 'fc']]],
    ['Efficiency', [[70, '+$1,000 U', 'fs']]],
    ['Actual', [[116, '$10,560', 'fm']]],
  ]),
  'cmp-ltv': compare('Lifetime value should beat acquisition cost', [
    ['Cost to acquire', [[40, '$300', 'fm']]],
    ['Lifetime value', [[120, '$900', 'fc']]],
  ]),
  'cmp-eq': compare('Profit vs cash: watch the gap', [
    ['Net income', [[110, '$100m', 'fc']]],
    ['Operating cash flow', [[50, '$45m', 'fs']]],
  ]),
  'cmp-conj': compare('What customers value most', [
    ['Battery', [[110, 'High', 'fc']]],
    ['Camera', [[70, 'Medium', 'fc']]],
    ['Colour', [[25, 'Low', 'fm']]],
  ]),
  'cmp-ab': compare('Version B converts better', [
    ['Version A', [[70, '3.1%', 'fm']]],
    ['Version B', [[100, '4.4%', 'fc']]],
  ]),
  'pm-relevant': () => VIZ.pm(),
  'bell-test': () => VIZ.bell(),
  'bell-dist': () =>
    VIZ.bell({ t: 'Most outcomes cluster near the average', tail: false, marker: '' }),
  'bell-samp': () =>
    VIZ.bell({
      t: 'Sample means cluster around the true mean',
      tail: false,
      marker: 'Your sample',
    }),
  'bell-mc': () => VIZ.bell({ t: '10,000 simulated outcomes', zone: 'Loss', marker: '' }),
  'tree-dec': () => VIZ.tree(),
  'tree-prob': tree(
    'Test',
    ['Sick 1%', 'Healthy'],
    [
      ['Positive 95%', 'Negative 5%'],
      ['Positive 5%', 'Negative 95%'],
    ],
  ),
  'tree-case': tree(
    'Profit',
    ['Revenue', 'Costs'],
    [
      ['Price', 'Volume'],
      ['Fixed', 'Variable'],
    ],
  ),
  'tree-dupont': tree(
    'ROE',
    ['Margin', 'Turnover', 'Leverage'],
    [['Profit ÷ Sales'], ['Sales ÷ Assets'], ['Assets ÷ Equity']],
  ),
  'tree-binom': tree(
    '$100',
    ['Up $120', 'Down $85'],
    [
      ['$144', '$102'],
      ['$102', '$72'],
    ],
  ),
  'curves-sd': () => VIZ.curves(),
  'curves-el': curves('Price up, quantity down: by how much?', 'Demand', 'Supply', 'Current price'),
  'curves-eoq': curves(
    'Balance ordering and holding costs',
    'Ordering cost',
    'Holding cost',
    'EOQ',
    'Order size',
    'Cost',
  ),
  'curves-lp': curves(
    'The best answer sits at a corner',
    'Constraint 1',
    'Constraint 2',
    'Optimum',
    'Product A',
    'Product B',
  ),
  'curves-mrmc': curves(
    'Produce where MR = MC',
    'Marginal revenue',
    'Marginal cost',
    'Best output',
  ),
  'wave-macro': () =>
    VIZ.wave({ t: 'Rate changes ripple through the economy', rows: ['Rates', 'Demand', 'Output'] }),
  'scatter-reg': () => VIZ.scatter(),
  'scatter-multi': () =>
    VIZ.scatter({ t: "Each coefficient: one variable's effect", x: 'Ad spend', y: 'Sales' }),
  'cmp-div': compare('Portfolio risk falls as you add stocks', [
    ['1 stock', [[120, '40%', 'fm']]],
    ['5', [[75, '25%', 'fc']]],
    ['20', [[54, '18%', 'fc']]],
    ['50', [[48, '16%', 'fc']]],
  ]),
};
