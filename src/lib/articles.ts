/**
 * Long-form topic articles. A topic links to one with `"article": "<slug>"`; the body lives in
 * src/components/articles/<slug>.astro. An article that `replaces` a free guide takes over its
 * address: the old /guides/<slug>/ page forwards to the article.
 */
export interface Article {
  slug: string;
  subject: string;
  /** Element id of the topic the article explains, e.g. "t-activity-based-costing". */
  topic: string;
  title: string;
  /** Shown under the title. */
  description: string;
  /** The page's meta description. */
  summary: string;
  /** "On this page" links: [element id, label]. */
  toc: readonly (readonly [string, string])[];
  /** Slug of the free guide this article replaced, if any. */
  replaces?: string;
  /** Present on articles built to the wide interactive design (design/article-redesign/PROMPT.md). */
  wide?: WideLayout;
}

/** Extras for the wide interactive article design. */
export interface WideLayout {
  /**
   * The "At a glance" equation strip: [meaning, text]. Meaning 'a' | 'l' | 'e' (teal, amber,
   * violet), 'p' (plain token) or 'op' (an operator between tokens).
   */
  strip: readonly (readonly [string, string])[];
  /** What the student will be able to do. */
  goals: readonly string[];
  /**
   * Colour key: [meaning, label]. Each article says what its colours mean: 'a' | 'l' | 'e', or
   * 'o' for a neutral item.
   */
  key: readonly (readonly [string, string])[];
  /** Chips under the breadcrumb, after the subject and stage. */
  chips: readonly string[];
  /** Sections after the six numbered ones: [element id, label]. */
  extra: readonly (readonly [string, string])[];
}

/** The six sections every article has, in order; only the real-company label varies. */
const sections = (company: string) =>
  [
    ['definition', '1. Definition'],
    ['example', '2. Example'],
    ['numerical-example', '3. Numerical example'],
    ['real-company', `4. Real company: ${company}`],
    ['key-takeaways', '5. Key takeaways'],
    ['common-mistakes', '6. Common mistakes'],
  ] as const;

const MCA = 'managerial-and-cost-accounting';
const CF = 'corporate-finance';
const VAL = 'valuation-and-financial-modelling';
const FA = 'financial-accounting';
const BS = 'business-statistics';

/** In roadmap order within each subject. */
export const ARTICLES: readonly Article[] = [
  {
    slug: 'cost-volume-profit-analysis',
    subject: MCA,
    topic: 't-cost-volume-profit-analysis',
    title: 'Cost-volume-profit analysis',
    description:
      'How many you must sell before you stop losing money, and what happens after that.',
    summary:
      'Cost-volume-profit analysis from first principles: contribution margin, break-even, target profit and margin of safety, with airline industry figures.',
    toc: sections('airlines'),
  },
  {
    slug: 'absorption-vs-variable-costing',
    subject: MCA,
    topic: 't-absorption-vs-variable-costing',
    title: 'Absorption vs variable costing',
    description:
      'Same factory, same sales, two different profits. Here is why, and why it matters.',
    summary:
      'Absorption and variable costing from first principles: where fixed factory overhead goes, a full reconciliation, and the incentive to overproduce.',
    toc: sections('car makers'),
  },
  {
    slug: 'activity-based-costing',
    subject: MCA,
    topic: 't-activity-based-costing',
    title: 'Activity-based costing (ABC)',
    description:
      'Why a product that looks like your best seller can quietly be losing money, and how to find out.',
    summary:
      'Activity-based costing from first principles: definition, an everyday example, a full numerical example and the Kanthal case.',
    toc: sections('Kanthal'),
    replaces: 'allocation-abc',
  },
  {
    slug: 'time-driven-abc',
    subject: MCA,
    topic: 't-time-driven-abc',
    title: 'Time-driven activity-based costing',
    description:
      'Two numbers replace the staff survey: what a minute costs, and how many minutes each job takes.',
    summary:
      'Time-driven ABC from first principles: practical capacity, the cost per minute, time equations and the cost of unused capacity.',
    toc: sections('Lewis-Goetz'),
    replaces: 'tdabc',
  },
  {
    slug: 'customer-profitability',
    subject: MCA,
    topic: 't-customer-profitability',
    title: 'Customer profitability',
    description:
      'Not every sale is a good sale. How to find the customers who cost more than they pay.',
    summary:
      'Customer profitability from first principles: cost-to-serve, a customer P&L, the whale curve and what Best Buy did about unprofitable customers.',
    toc: sections('Best Buy'),
  },
  {
    slug: 'relevant-costs',
    subject: MCA,
    topic: 't-relevant-costs',
    title: 'Relevant costs for decisions',
    description:
      'Only future costs that differ between your options matter. Everything else is noise.',
    summary:
      'Relevant costs from first principles: sunk costs, opportunity costs and a special order with and without spare capacity, plus the Concorde fallacy.',
    toc: sections('Concorde'),
    replaces: 'relevant-costs',
  },
  {
    slug: 'make-or-buy-special-orders-and-dropping-a-product',
    subject: MCA,
    topic: 't-make-or-buy-special-orders-and-dropping-a-product',
    title: 'Make-or-buy, special orders and dropping a product',
    description: 'Three classic one-off decisions, one method: compare only what changes.',
    summary:
      'Make-or-buy, special orders and dropping a product line from first principles, with avoidable costs, freed capacity and Boeing bringing 787 work in-house.',
    toc: sections('Boeing'),
  },
  {
    slug: 'decisions-with-a-scarce-resource',
    subject: MCA,
    topic: 't-decisions-with-a-scarce-resource',
    title: 'Decisions with a scarce resource',
    description:
      'When one input caps output, rank products by what they earn per unit of that input.',
    summary:
      'Decisions with a scarce resource from first principles: contribution per limiting factor, a production plan and how GM rationed chips in 2021.',
    toc: sections('General Motors'),
  },
  {
    slug: 'variances',
    subject: MCA,
    topic: 't-variances',
    title: 'Price and efficiency variances',
    description: 'Splitting a cost overrun into its causes: paying more, or using more.',
    summary:
      'Variance analysis from first principles: standard costs, price and efficiency variances, a full worked example and Chipotle’s food costs.',
    toc: sections('Chipotle'),
    replaces: 'variances',
  },
  {
    slug: 'transfer-pricing',
    subject: MCA,
    topic: 't-transfer-pricing',
    title: 'Transfer pricing',
    description:
      'The price one division charges another, and how it can help or hurt the whole company.',
    summary:
      'Transfer pricing from first principles: the seller’s minimum, the buyer’s maximum, capacity, the main methods and GSK’s $3.4 billion tax settlement.',
    toc: sections('GlaxoSmithKline'),
    replaces: 'transfer-pricing',
  },
  {
    slug: 'roi-vs-residual-income',
    subject: MCA,
    topic: 't-roi-vs-residual-income',
    title: 'ROI vs residual income',
    description: 'Why judging managers on ROI can make them turn down good projects.',
    summary:
      'ROI and residual income from first principles: the DuPont split, why ROI can reject good projects, a worked example and where ROI came from.',
    toc: sections('DuPont'),
    replaces: 'roi-ri',
  },
  {
    slug: 'eva',
    subject: MCA,
    topic: 't-eva',
    title: 'Economic Value Added (EVA)',
    description: 'Profit only counts once investors have been paid for the capital they provided.',
    summary:
      'Economic Value Added from first principles: NOPAT, the capital charge, accounting adjustments, a worked example and Coca-Cola’s use of EVA.',
    toc: sections('Coca-Cola'),
    replaces: 'eva',
  },
  {
    slug: 'balanced-scorecard',
    subject: MCA,
    topic: 't-balanced-scorecard',
    title: 'Balanced scorecard',
    description: 'Profit shows where you have been. Four linked views show where you are heading.',
    summary:
      'The balanced scorecard from first principles: four perspectives, a strategy map, a worked scorecard and Mobil’s North American marketing and refining turnaround.',
    toc: sections('Mobil'),
  },
  {
    slug: 'time-value-of-money',
    subject: CF,
    topic: 't-time-value-of-money',
    title: 'Time value of money',
    description:
      'A rupee today is worth more than a rupee next year. Here is how much more, and why.',
    summary:
      'The time value of money from first principles: compounding, discounting, comparing offers at different dates, and the $2.04 billion Powerball jackpot.',
    toc: sections('Powerball jackpot'),
  },
  {
    slug: 'annuities-and-perpetuities',
    subject: CF,
    topic: 't-annuities-and-perpetuities',
    title: 'Annuities and perpetuities',
    description: 'Short formulas for equal payments: for a fixed number of years, or forever.',
    summary:
      'Annuities and perpetuities from first principles: loan payments, pensions, growing perpetuities, and the UK’s repayment of its undated gilts.',
    toc: sections('the UK’s “forever” bonds'),
  },
  {
    slug: 'valuing-bonds',
    subject: CF,
    topic: 't-valuing-bonds',
    title: 'Valuing bonds',
    description:
      'Why a bond’s price falls when interest rates rise, and why long bonds fall the most.',
    summary:
      'Valuing bonds from first principles: price as present value, yield to maturity, premiums and discounts, and Austria’s 100-year bond.',
    toc: sections('Austria’s 100-year bond'),
  },
  {
    slug: 'valuing-stocks',
    subject: CF,
    topic: 't-valuing-stocks',
    title: 'Valuing stocks',
    description:
      'A share is worth the cash it will pay you. The hard part is the growth and the discount rate.',
    summary:
      'Valuing stocks from first principles: the dividend discount model, sensitivity to growth and required return, P/E, and Coca-Cola’s dividend record.',
    toc: sections('Coca-Cola'),
  },
  {
    slug: 'npv-and-irr',
    subject: CF,
    topic: 't-npv-and-irr',
    title: 'NPV and IRR',
    description: 'Why a project that returns more cash can still destroy value.',
    summary:
      'NPV and IRR from first principles: discounting cash flows, the accept rule, when IRR misleads, and the Channel Tunnel.',
    toc: sections('the Channel Tunnel'),
    replaces: 'npv-irr',
  },
  {
    slug: 'payback-and-other-investment-rules',
    subject: CF,
    topic: 't-payback-and-other-investment-rules',
    title: 'Payback and other investment rules',
    description: 'Quick rules managers love, what each one misses, and when to trust NPV instead.',
    summary:
      'Payback, discounted payback, the profitability index and the accounting rate of return, compared with NPV, with survey evidence on what finance chiefs use.',
    toc: sections('what finance chiefs actually use'),
  },
  {
    slug: 'free-cash-flow',
    subject: CF,
    topic: 't-free-cash-flow',
    title: 'Free cash flow',
    description: 'Profit is an opinion; cash is a fact. The cash a business really generates.',
    summary:
      'Free cash flow from first principles: NOPAT, depreciation, capital spending and working capital, and Amazon’s focus on free cash flow per share.',
    toc: sections('Amazon'),
  },
  {
    slug: 'risk-return-and-beta',
    subject: CF,
    topic: 't-risk-return-and-beta',
    title: 'Risk, return and beta',
    description: 'Investors are paid only for risk they cannot diversify away. Beta measures it.',
    summary:
      'Risk, return and beta from first principles: diversification, beta, CAPM and alpha, with industry betas and long-run US returns.',
    toc: sections('betas across US industries'),
  },
  {
    slug: 'wacc',
    subject: CF,
    topic: 't-wacc',
    title: 'WACC',
    description: 'The blended return a company must earn for all its investors.',
    summary:
      'The weighted average cost of capital from first principles: cost of equity, after-tax cost of debt, market-value weights, and Ofwat’s allowed return for water companies.',
    toc: sections('Ofwat'),
    replaces: 'wacc',
  },
  {
    slug: 'modigliani-miller',
    subject: CF,
    topic: 't-modigliani-miller',
    title: 'Modigliani-Miller',
    description: 'When financing does not change a firm’s value, and what makes it matter.',
    summary:
      'The Modigliani-Miller propositions from first principles: value and financing in a perfect market, the cost of equity, and the interest tax shield.',
    toc: sections('two Nobel prizes'),
  },
  {
    slug: 'capital-structure',
    subject: CF,
    topic: 't-capital-structure',
    title: 'Capital structure',
    description: 'Debt saves tax and adds risk. How much is too much?',
    summary:
      'Capital structure from first principles: the tax shield, financial distress costs, the trade-off theory, interest coverage, and the Toys “R” Us buyout.',
    toc: sections('Toys “R” Us'),
  },
  {
    slug: 'payout-policy',
    subject: CF,
    topic: 't-payout-policy',
    title: 'Payout policy',
    description: 'Dividends or buybacks: how companies return cash, and what it really changes.',
    summary:
      'Payout policy from first principles: dividends, buybacks, the EPS illusion, and Apple’s $110 billion buyback.',
    toc: sections('Apple'),
  },
  {
    slug: 'real-options',
    subject: CF,
    topic: 't-real-options',
    title: 'Real options',
    description: 'The right to wait, expand or walk away is worth money. Plain NPV leaves it out.',
    summary:
      'Real options from first principles: the option to wait and to abandon, decision trees, and US shale producers’ drilled but uncompleted wells.',
    toc: sections('US shale oil’s unfinished wells'),
  },
  {
    slug: 'three-statement-model',
    subject: VAL,
    topic: 't-three-statement-model',
    title: 'Three-statement model',
    description: 'Three statements, one company: how a change in one flows through all three.',
    summary:
      'The three-statement model from first principles: how the income statement, cash flow statement and balance sheet link, with Coca-Cola’s 2023 accounts.',
    toc: sections('Coca-Cola'),
  },
  {
    slug: 'forecast-drivers',
    subject: VAL,
    topic: 't-forecast-drivers',
    title: 'Forecast drivers',
    description: 'Every number in a forecast should come from an assumption you can defend.',
    summary:
      'Forecast drivers from first principles: volume and price, margins, capex and working capital, and how Netflix’s members and prices built its revenue.',
    toc: sections('Netflix'),
  },
  {
    slug: 'value-drivers-growth-and-roic',
    subject: VAL,
    topic: 't-value-drivers-growth-and-roic',
    title: 'Value drivers: growth and ROIC',
    description: 'Growth is only worth paying for when it earns more than it costs.',
    summary:
      'Growth and ROIC from first principles: why growth creates value only above the cost of capital, with See’s Candies and the airline industry.',
    toc: sections('See’s Candies and the airlines'),
  },
  {
    slug: 'dcf-valuation',
    subject: VAL,
    topic: 't-dcf-valuation',
    title: 'DCF valuation',
    description: 'What a business is worth today: its future cash, discounted.',
    summary:
      'DCF valuation from first principles: free cash flow, discounting, terminal value and the bridge to a share price, with the banks’ DCFs of Twitter in 2022.',
    toc: sections('Twitter'),
  },
  {
    slug: 'terminal-value',
    subject: VAL,
    topic: 't-terminal-value',
    title: 'Terminal value',
    description: 'Most of a DCF’s answer comes from the years after the forecast.',
    summary:
      'Terminal value from first principles: perpetual growth, exit multiples, the growth an exit multiple implies, and Twitter’s 2022 fairness opinions.',
    toc: sections('Twitter'),
  },
  {
    slug: 'enterprise-to-equity-value',
    subject: VAL,
    topic: 't-enterprise-to-equity-value',
    title: 'Enterprise value to equity value',
    description: 'From what the business is worth to what the shareholders own.',
    summary:
      'Enterprise value to equity value from first principles: cash, debt, leases, pensions, minority interests and diluted shares, with Microsoft’s purchase of Activision Blizzard.',
    toc: sections('Microsoft and Activision Blizzard'),
  },
  {
    slug: 'trading-comparables',
    subject: VAL,
    topic: 't-trading-comparables',
    title: 'Trading comparables',
    description: 'Value a company from what the market pays for its peers.',
    summary:
      'Trading comparables from first principles: peer multiples, matching enterprise value with EBITDA, medians and ranges, with Activision Blizzard’s game-publisher peers.',
    toc: sections('Activision Blizzard'),
  },
  {
    slug: 'precedent-transactions',
    subject: VAL,
    topic: 't-precedent-transactions',
    title: 'Precedent transactions',
    description: 'What buyers have paid for whole companies, control premium included.',
    summary:
      'Precedent transactions from first principles: transaction multiples, the control premium, and the internet deals used to judge the 2022 offer for Twitter.',
    toc: sections('Twitter'),
  },
  {
    slug: 'sensitivity-tables',
    subject: VAL,
    topic: 't-sensitivity-tables',
    title: 'Sensitivity tables',
    description: 'One valuation, many answers: show how the value moves with the assumptions.',
    summary:
      'Sensitivity tables and scenarios from first principles: a two-way grid, reading it, probability-weighted scenarios, and Activision Blizzard’s DCF range.',
    toc: sections('Activision Blizzard'),
  },
  {
    slug: 'football-field',
    subject: VAL,
    topic: 't-football-field',
    title: 'Football field',
    description: 'Every valuation method on one chart, with the price in question.',
    summary:
      'The football field from first principles: lining up value ranges, finding the overlap, judging an offer, and the eight ranges behind the 2022 offer for Twitter.',
    toc: sections('Twitter'),
  },
  {
    slug: 'sum-of-the-parts',
    subject: VAL,
    topic: 't-sum-of-the-parts',
    title: 'Sum of the parts',
    description: 'Value each business on its own, then add them up.',
    summary:
      'Sum-of-the-parts valuation from first principles: division multiples, head-office costs, net debt, the conglomerate discount, and General Electric’s split.',
    toc: sections('General Electric'),
  },
  {
    slug: 'valuing-acquisitions-and-synergies',
    subject: VAL,
    topic: 't-valuing-acquisitions-and-synergies',
    title: 'Valuing acquisitions and synergies',
    description: 'A takeover pays only if the synergies are worth more than the premium.',
    summary:
      'Acquisitions and synergies from first principles: standalone value, the premium, the maximum price, and the Kraft Heinz merger.',
    toc: sections('Kraft Heinz'),
  },
  {
    slug: 'valuing-high-growth-and-loss-making-firms',
    subject: VAL,
    topic: 't-valuing-high-growth-and-loss-making-firms',
    title: 'Valuing high-growth and loss-making firms',
    description: 'No profits yet: start from revenue and the path to a normal margin.',
    summary:
      'Valuing loss-making growth firms from first principles: revenue, margin paths, reinvestment, the chance of failure, and Uber’s 2019 IPO.',
    toc: sections('Uber'),
  },
  {
    slug: 'accounting-information',
    subject: FA,
    topic: 't-accounting-information',
    title: 'Accounting information',
    description:
      'Investors, lenders and regulators cannot see inside a company. Financial statements are how it shows them, in a shared language with shared rules.',
    summary:
      'Why companies report: who reads financial statements, what makes information useful, materiality, NVIDIA’s real 10-K and classic interview questions.',
    toc: sections('NVIDIA'),
    wide: {
      strip: [
        ['p', 'Useful'],
        ['op', '='],
        ['p', 'Relevant'],
        ['op', '+'],
        ['p', 'Faithful'],
      ],
      goals: [
        'Say who reads financial statements, and why',
        'Match any question to the right statement',
        'Judge whether an error is material',
        'Find your way around NVIDIA’s real 10-K',
      ],
      key: [
        ['a', 'Balance sheet: one date'],
        ['l', 'Income statement: a period'],
        ['e', 'Cash flow statement: cash in and out'],
        ['o', 'Equity statement and notes'],
      ],
      chips: ['12 min read', '3 interactives', '6 interview questions'],
      extra: [
        ['interview', 'Interview questions'],
        ['check-yourself', 'Check yourself'],
      ],
    },
  },
  {
    slug: 'accounting-equation',
    subject: FA,
    topic: 't-accounting-equation',
    title: 'Accounting equation',
    description:
      'Everything a company has was paid for by someone. That one idea holds every balance sheet together, from a food truck to Apple.',
    summary:
      'The accounting equation from first principles: assets, liabilities and equity, six transactions that keep it balanced, Apple’s balance sheet and classic interview questions.',
    toc: sections('Apple'),
    wide: {
      strip: [
        ['a', 'Assets'],
        ['op', '='],
        ['l', 'Liabilities'],
        ['op', '+'],
        ['e', 'Equity'],
      ],
      goals: [
        'Say what each side means',
        'Track any transaction through both sides',
        'Read Apple’s real balance sheet',
        'Answer classic interview questions',
      ],
      key: [
        ['a', 'Assets: what it has'],
        ['l', 'Liabilities: what it owes'],
        ['e', 'Equity: what is left for owners'],
      ],
      chips: ['10 min read', '3 interactives', '6 interview questions'],
      extra: [
        ['interview', 'Interview questions'],
        ['check-yourself', 'Check yourself'],
      ],
    },
  },
  {
    slug: 'debits-credits-and-t-accounts',
    subject: FA,
    topic: 't-debits-credits-and-t-accounts',
    title: 'Debits, credits and T-accounts',
    description: 'Every transaction recorded twice, left and right, so the books always balance.',
    summary:
      'Double-entry bookkeeping from first principles: debit and credit rules, T-accounts, a trial balance, and the Satyam fraud.',
    toc: sections('Satyam Computer Services'),
  },
  {
    slug: 'accruals',
    subject: FA,
    topic: 't-key-accounting-principles-and-accruals',
    title: 'Accruals',
    description: 'Profit follows the work, not the bank balance.',
    summary:
      'Accrual accounting from first principles: receivables, prepayments, accrued expenses and deferred revenue, with Microsoft’s unearned revenue.',
    toc: sections('Microsoft'),
  },
  {
    slug: 'revenue-recognition',
    subject: FA,
    topic: 't-revenue-recognition',
    title: 'Revenue recognition',
    description: 'Revenue counts when you deliver what you promised, not when the cash arrives.',
    summary:
      'Revenue recognition from first principles: control, the five steps, splitting a bundled price, and Tesco’s 2014 profit overstatement.',
    toc: sections('Tesco'),
  },
  {
    slug: 'receivables-and-bad-debts',
    subject: FA,
    topic: 't-receivables-and-bad-debts',
    title: 'Receivables and bad debts',
    description: 'Some customers will not pay. Count the loss now, not when it happens.',
    summary:
      'Receivables and bad debts from first principles: the allowance, an ageing schedule, write-offs, and Microsoft’s 2020 bad debt allowance.',
    toc: sections('Microsoft'),
  },
  {
    slug: 'inventory-methods',
    subject: FA,
    topic: 't-inventory-methods',
    title: 'Inventory methods',
    description: 'Same goods, same cash, different profit: FIFO, average and LIFO.',
    summary:
      'Inventory methods from first principles: FIFO, weighted average and LIFO when prices rise, the LIFO reserve, and ExxonMobil.',
    toc: sections('ExxonMobil'),
  },
  {
    slug: 'depreciation',
    subject: FA,
    topic: 't-long-lived-assets-and-depreciation',
    title: 'Depreciation',
    description: 'A machine wears out over years, so its cost is spread over years.',
    summary:
      'Depreciation from first principles: straight-line and reducing balance, changing useful lives, and the cloud giants’ server lives.',
    toc: sections('the cloud giants’ servers'),
  },
  {
    slug: 'goodwill-and-intangibles',
    subject: FA,
    topic: 't-goodwill-and-intangibles',
    title: 'Goodwill and intangibles',
    description:
      'The price paid above what you can identify, and what happens when it disappoints.',
    summary:
      'Goodwill and intangibles from first principles: fair-value net assets, goodwill, impairment testing, and Microsoft’s purchase of Nokia’s phone business.',
    toc: sections('Microsoft and Nokia'),
  },
  {
    slug: 'leases',
    subject: FA,
    topic: 't-leases',
    title: 'Leases',
    description: 'Renting for years is borrowing to buy the use. Now it is on the balance sheet.',
    summary:
      'Lease accounting from first principles: right-of-use assets, lease liabilities, the effect on EBITDA and debt, and Tesco’s adoption of IFRS 16.',
    toc: sections('Tesco'),
  },
  {
    slug: 'deferred-tax',
    subject: FA,
    topic: 't-deferred-tax',
    title: 'Deferred tax',
    description: 'Tax put off now is still owed. Deferred tax records it.',
    summary:
      'Deferred tax from first principles: timing differences, deferred tax liabilities and assets, rate changes, and Citigroup’s 2017 charge.',
    toc: sections('Citigroup'),
  },
  {
    slug: 'cash-flow-statement',
    subject: FA,
    topic: 't-cash-flow-statement',
    title: 'Cash flow statement',
    description: 'Where the cash really came from, and where it went.',
    summary:
      'The cash flow statement from first principles: operating, investing and financing cash flows, the indirect method, and NVIDIA’s 2025 cash flows.',
    toc: sections('NVIDIA'),
  },
  {
    slug: 'ratio-analysis-and-dupont',
    subject: FA,
    topic: 't-ratio-analysis-and-dupont',
    title: 'Ratio analysis and DuPont',
    description: 'The same return on equity, earned in very different ways.',
    summary:
      'Ratio analysis and DuPont from first principles: net margin, asset turnover and leverage, with Walmart and Apple.',
    toc: sections('Walmart and Apple'),
  },
  {
    slug: 'earnings-quality',
    subject: FA,
    topic: 't-earnings-quality',
    title: 'Earnings quality',
    description: 'Profit that turns into cash is profit you can trust.',
    summary:
      'Earnings quality from first principles: cash conversion, days sales outstanding, warning signs, and the collapse of Carillion.',
    toc: sections('Carillion'),
  },
  {
    slug: 'descriptive-statistics',
    subject: BS,
    topic: 't-descriptive-statistics',
    title: 'Descriptive statistics',
    description: 'A few numbers that stand in for a thousand: the centre and the spread.',
    summary:
      'Descriptive statistics from first principles: mean, median, mode, range and standard deviation, how one extreme value distorts them, and the mean and median gender pay gaps at Goldman Sachs International.',
    toc: sections('Goldman Sachs International'),
  },
  {
    slug: 'probability-rules',
    subject: BS,
    topic: 't-probability-rules',
    title: 'Probability rules',
    description: 'Why most positive results from an accurate test can still be wrong.',
    summary:
      'Probability rules from first principles: not, or, and, conditional probability and Bayes’ rule, a medical test worked through, and the Cologuard cancer screening test.',
    toc: sections('Exact Sciences’ Cologuard'),
  },
  {
    slug: 'expected-value-and-variance',
    subject: BS,
    topic: 't-expected-value-and-variance',
    title: 'Expected value and variance',
    description: 'The average outcome tells you the reward; the spread tells you the risk.',
    summary:
      'Expected value and variance from first principles: probability-weighted averages, standard deviation as risk, a risky project against a safe one, and what a UK Lotto ticket is worth.',
    toc: sections('the UK National Lottery’s Lotto'),
  },
  {
    slug: 'probability-distributions',
    subject: BS,
    topic: 't-distributions',
    title: 'Probability distributions',
    description: 'The shapes of uncertainty: binomial, Poisson and normal.',
    summary:
      'Probability distributions from first principles: binomial, Poisson and normal, how many seats an airline should oversell, and United Airlines after Flight 3411.',
    toc: sections('United Airlines'),
  },
  {
    slug: 'normal-distribution-and-z-scores',
    subject: BS,
    topic: 't-the-normal-distribution-and-z-scores',
    title: 'The normal distribution and z-scores',
    description: 'How far from average, in standard deviations, and how rare that is.',
    summary:
      'The normal distribution and z-scores from first principles: the 68–95–99.7 rule, underweight bags worked through, and Motorola’s Six Sigma.',
    toc: sections('Motorola'),
  },
  {
    slug: 'sampling-distributions',
    subject: BS,
    topic: 't-sampling-distributions',
    title: 'Sampling distributions',
    description: 'Why small samples produce the most extreme averages.',
    summary:
      'Sampling distributions from first principles: the standard error, the central limit theorem, how sample size changes the wobble, and the Gates Foundation’s small schools.',
    toc: sections('the Gates Foundation’s small schools'),
  },
  {
    slug: 'confidence-intervals',
    subject: BS,
    topic: 't-confidence-intervals',
    title: 'Confidence intervals',
    description: 'An estimate plus or minus how wrong it might be.',
    summary:
      'Confidence intervals from first principles: margins of error for proportions and means, why four times the sample halves the margin, and a Gallup poll.',
    toc: sections('Gallup'),
  },
  {
    slug: 'hypothesis-tests',
    subject: BS,
    topic: 't-hypothesis-tests',
    title: 'Hypothesis tests',
    description: 'Deciding whether a result is real or just noise.',
    summary:
      'Hypothesis tests from first principles: the null hypothesis, test statistics, p-values and critical values, a delivery-time test, and the brewer who invented the t-test.',
    toc: sections('Guinness'),
    replaces: 'hypothesis',
  },
  {
    slug: 'p-values-and-errors',
    subject: BS,
    topic: 't-p-values-and-errors',
    title: 'p-values and errors',
    description: 'False alarms, missed effects, and why many “wins” are not real.',
    summary:
      'p-values and errors from first principles: Type I and Type II errors, power, multiple testing, how many wins are false, and Amgen’s replication check.',
    toc: sections('Amgen'),
  },
  {
    slug: 'comparing-two-groups',
    subject: BS,
    topic: 't-comparing-two-groups',
    title: 'Comparing two groups',
    description: 'Is the gap between two groups bigger than chance?',
    summary:
      'Comparing two groups from first principles: the standard error of a difference, two-sample tests, random assignment, a training trial, and the Pfizer–BioNTech vaccine trial.',
    toc: sections('Pfizer and BioNTech'),
  },
  {
    slug: 'ab-testing',
    subject: BS,
    topic: 't-ab-testing',
    title: 'A/B testing',
    description: 'Let randomly chosen users settle the argument.',
    summary:
      'A/B testing from first principles: randomisation, testing two conversion rates, sample size and peeking, a checkout test, and Bing’s $100 million headline.',
    toc: sections('Microsoft Bing'),
  },
  {
    slug: 'correlation',
    subject: BS,
    topic: 't-correlation',
    title: 'Correlation',
    description: 'Two things moving together, and why that is not cause.',
    summary:
      'Correlation from first principles: the correlation coefficient, r², confounders and reverse causation, advertising and sales, and the rise and fall of Google Flu Trends.',
    toc: sections('Google Flu Trends'),
  },
  {
    slug: 'simple-regression',
    subject: BS,
    topic: 't-simple-regression',
    title: 'Simple regression',
    description: 'The straight line that best predicts y from x.',
    summary:
      'Simple regression from first principles: least squares, slope, intercept, R² and prediction, advertising and sales, and The Economist’s GDP-adjusted Big Mac index.',
    toc: sections('the Big Mac index'),
  },
];

/** Old guide slug → article that replaced it. */
export const GUIDE_REDIRECTS: ReadonlyMap<string, Article> = new Map(
  ARTICLES.filter((a) => a.replaces).map((a) => [a.replaces!, a]),
);
