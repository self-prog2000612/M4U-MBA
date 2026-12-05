import { amount, percent } from './format';

export type Tone = 'good' | 'warn' | 'bad';

export interface TransferPricingInput {
  variableCost: number;
  outsidePrice: number;
  spareCapacity: boolean;
  buyerPrice: number;
}

export function transferPricing(input: TransferPricingInput, locale?: string) {
  const { variableCost, outsidePrice, spareCapacity, buyerPrice } = input;
  const minimum = variableCost + (spareCapacity ? 0 : Math.max(0, outsidePrice - variableCost));
  const fmt = (x: number) => amount(x, locale);
  const works = minimum <= buyerPrice;
  const reason = spareCapacity
    ? 'The seller has spare capacity, so it loses no outside sales and its minimum is just variable cost.'
    : 'The seller is running full, so each internal unit costs it an outside sale, and that lost contribution is part of its minimum.';
  const verdict = works
    ? `Any price from ${fmt(minimum)} to ${fmt(buyerPrice)} works for both divisions, and the company gains ${fmt(buyerPrice - minimum)} per unit by trading inside. ${reason}`
    : `No price works for both sides. The seller needs at least ${fmt(minimum)} but the buyer can buy outside for ${fmt(buyerPrice)}. The company does better if the buyer buys outside and the seller keeps its outside customers.`;
  const tone: Tone = works ? 'good' : 'bad';
  return {
    minimum,
    maximum: buyerPrice,
    outputs: { tpMin: fmt(minimum), tpMax: fmt(buyerPrice) },
    verdict,
    tone,
  };
}

export interface RoiInput {
  divisionIncome: number;
  divisionCapital: number;
  projectIncome: number;
  projectCapital: number;
  /** As a fraction, e.g. 0.12. */
  hurdle: number;
}

export function roiVsRi(input: RoiInput, locale?: string) {
  const { divisionIncome: di, divisionCapital: dc, projectIncome: pi, projectCapital: pc } = input;
  const h = input.hurdle;
  const roiBefore = di / dc;
  const roiAfter = (di + pi) / (dc + pc);
  const riBefore = di - h * dc;
  const riAfter = di + pi - h * (dc + pc);
  const good = pi / pc > h;
  const up = roiAfter >= roiBefore;

  let verdict: string;
  let tone: Tone;
  if (good && !up) {
    verdict =
      "Goal conflict. The project beats the hurdle rate, so the company wants it. But it lowers the division's ROI, so a manager paid on ROI would turn it down. Residual income rises, so RI gets the decision right.";
    tone = 'warn';
  } else if (!good && up) {
    verdict =
      "Goal conflict the other way. The project earns less than the hurdle rate, so the company doesn't want it, but it lifts a low divisional ROI. Residual income falls, so RI gets the decision right.";
    tone = 'warn';
  } else if (good) {
    verdict =
      'Both measures agree. ROI and residual income both rise, so the manager and the company both want this project.';
    tone = 'good';
  } else {
    verdict =
      'Both measures agree. The project earns below the hurdle rate and both say reject it.';
    tone = 'bad';
  }
  const fmt = (x: number) => amount(x, locale);
  return {
    roiBefore,
    roiAfter,
    riBefore,
    riAfter,
    outputs: {
      roiOut: `${percent(roiBefore)} → ${percent(roiAfter)}`,
      riOut: `${fmt(riBefore)} → ${fmt(riAfter)}`,
      projRoi: percent(pi / pc),
      projRi: fmt(pi - h * pc),
    },
    verdict,
    tone,
  };
}

/** Default example figures, shared by the server-rendered page and the reset state. */
export const TP_DEFAULTS = { vc: 40, mkt: 70, buy: 65 };
export const ROI_DEFAULTS = { dInc: 300, dCap: 1500, pInc: 90, pCap: 600, hurdle: 12 };
