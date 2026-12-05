/** Pure finance and statistics maths used by the guides, calculators and tests. */

export const npv = (rate: number, flows: readonly number[]): number =>
  flows.reduce((sum, flow, year) => sum + flow / (1 + rate) ** year, 0);

/** Internal rate of return by bisection; assumes NPV changes sign once in the range. */
export function irr(flows: readonly number[], low = -0.99, high = 10): number {
  if (Math.sign(npv(low, flows)) === Math.sign(npv(high, flows))) return Number.NaN;
  for (let i = 0; i < 200; i++) {
    const mid = (low + high) / 2;
    if (Math.sign(npv(mid, flows)) === Math.sign(npv(low, flows))) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export const wacc = (
  equity: number,
  debt: number,
  costOfEquity: number,
  costOfDebt: number,
  taxRate: number,
): number =>
  (equity / (equity + debt)) * costOfEquity + (debt / (equity + debt)) * costOfDebt * (1 - taxRate);

export const tStatistic = (mean: number, claimed: number, sd: number, n: number): number =>
  (mean - claimed) / (sd / Math.sqrt(n));

/** Two-sided p-value of a Student t statistic, by Simpson integration of the density. */
export function twoSidedP(t: number, degreesOfFreedom: number): number {
  const v = degreesOfFreedom;
  const norm = Math.exp(logGamma((v + 1) / 2) - logGamma(v / 2)) / Math.sqrt(v * Math.PI);
  const density = (x: number) => norm * (1 + (x * x) / v) ** (-(v + 1) / 2);
  const steps = 2000;
  const h = Math.abs(t) / steps;
  let sum = density(0) + density(Math.abs(t));
  for (let i = 1; i < steps; i++) sum += density(i * h) * (i % 2 ? 4 : 2);
  return 1 - (2 * sum * h) / 3;
}

/** Lanczos approximation of ln Γ(x) for x > 0. */
function logGamma(x: number): number {
  const c = [
    76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155,
    0.001208650973866179, -0.000005395239384953,
  ];
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  const series = c.reduce((acc, k, i) => acc + k / (x + i + 1), 1.000000000190015);
  return -tmp + Math.log((2.506628274631 * series) / x);
}

export const activityRate = (pool: number, driverQuantity: number): number => pool / driverQuantity;

export const specialOrderProfit = (
  units: number,
  price: number,
  variableCost: number,
  lostContributionPerUnit = 0,
): number => units * (price - variableCost - lostContributionPerUnit);

export const eva = (
  operatingProfit: number,
  taxRate: number,
  wacc: number,
  capital: number,
): number => operatingProfit * (1 - taxRate) - wacc * capital;

/** Positive = unfavourable (cost more), negative = favourable. */
export const priceVariance = (actualPrice: number, standardPrice: number, actualQty: number) =>
  (actualPrice - standardPrice) * actualQty;

export const efficiencyVariance = (actualQty: number, standardQty: number, standardPrice: number) =>
  (actualQty - standardQty) * standardPrice;
