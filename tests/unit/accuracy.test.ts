/** Every number in a guide's worked example is recomputed here, and checked against the text. */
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
import { guideBody } from './content-files';

const says = (guide: string, ...phrases: string[]) => {
  const body = guideBody(guide);
  for (const phrase of phrases) expect(body, `${guide} should say "${phrase}"`).toContain(phrase);
};

describe('NPV and IRR', () => {
  const flows = [-1000, 400, 400, 400];
  it('NPV is −5.3 and IRR about 9.7%', () => {
    expect(npv(0.1, flows)).toBeCloseTo(-5.3, 1);
    expect(irr(flows)).toBeCloseTo(0.097, 3);
    says('npv-irr', '−$5.3', 'about 9.7%');
  });
  it('matches each row of the table', () => {
    const factors = [1, 2, 3].map((year) => 1 / 1.1 ** year);
    [0.909, 0.826, 0.751].forEach((f, i) => expect(factors[i]).toBeCloseTo(f, 3));
    [363.6, 330.6, 300.5].forEach((v, i) => expect(400 * factors[i]!).toBeCloseTo(v, 1));
    says('npv-irr', '$363.6', '$330.6', '$300.5', '$1,200 in total');
  });
  it('reports no IRR when NPV never changes sign', () => {
    expect(irr([100, 100])).toBeNaN();
  });
});

describe('WACC', () => {
  it('is 9.0%', () => {
    expect(wacc(600, 400, 0.12, 0.06, 0.25)).toBeCloseTo(0.09, 10);
    expect(0.6 * 0.12).toBeCloseTo(0.072, 10);
    expect(0.4 * 0.06 * 0.75).toBeCloseTo(0.018, 10);
    says('wacc', '7.2%', '1.8%', '9.0%', '4.5%');
  });
});

describe('hypothesis test', () => {
  it('t is 2.4 with p about 0.02', () => {
    const t = tStatistic(32.4, 30, 6, 36);
    expect(t).toBeCloseTo(2.4, 10);
    expect(twoSidedP(t, 35)).toBeCloseTo(0.02, 2);
    says('hypothesis', '6 ÷ √36', '2.4', '≈ 0.02');
  });
  it('p-value matches textbook t-table points', () => {
    expect(twoSidedP(2.0301, 35)).toBeCloseTo(0.05, 3);
    expect(twoSidedP(0, 35)).toBeCloseTo(1, 6);
  });
});

describe('activity-based costing', () => {
  it('gives $20 each traditionally, and $11 and $110 with ABC', () => {
    const traditional = activityRate(220_000, 22_000);
    expect(traditional).toBeCloseTo(10, 10);
    expect((traditional * 20_000) / 10_000).toBeCloseTo(20, 10);
    expect((traditional * 2_000) / 1_000).toBeCloseTo(20, 10);
    const setup = activityRate(110_000, 55);
    const machining = activityRate(110_000, 22_000);
    expect(setup).toBeCloseTo(2_000, 10);
    expect(machining).toBeCloseTo(5, 10);
    expect((setup * 5 + machining * 20_000) / 10_000).toBeCloseTo(11, 10);
    expect((setup * 50 + machining * 2_000) / 1_000).toBeCloseTo(110, 10);
    says('allocation-abc', '$10/hour', '$2,000/setup', '$5/hour', '$11', '$110');
  });
});

describe('time-driven ABC', () => {
  it('is $1.20 a minute with $49,200 unused', () => {
    const practical = 10 * 60_000 * 0.8;
    const rate = activityRate(576_000, practical);
    expect(practical).toBeCloseTo(480_000, 6);
    expect(rate).toBeCloseTo(1.2, 10);
    const minutes = [8 * 40_000, 44 * 1_000, 50 * 1_500];
    [384_000, 52_800, 90_000].forEach((cost, i) => expect(minutes[i]! * rate).toBeCloseTo(cost, 6));
    const unused = practical - minutes.reduce((a, b) => a + b);
    expect(unused).toBeCloseTo(41_000, 6);
    expect(unused * rate).toBeCloseTo(49_200, 6);
    expect(unused / practical).toBeCloseTo(0.085, 3);
    says(
      'tdabc',
      '$1.20 per minute',
      '41,000',
      '$49,200',
      'About 8.5%',
      '$384,000',
      '$52,800',
      '$90,000',
    );
  });
});

describe('special order', () => {
  it('adds $16,000 with spare capacity and loses $24,000 when full', () => {
    expect(specialOrderProfit(2_000, 38, 30)).toBeCloseTo(16_000, 6);
    expect(specialOrderProfit(2_000, 38, 30, 50 - 30)).toBeCloseTo(-24_000, 6);
    says('relevant-costs', '+$16,000', '−$24,000', '$76,000', '−$60,000', '−$40,000');
  });
});

describe('EVA', () => {
  it('is $50,000', () => {
    expect(eva(200_000, 0.25, 0.1, 1_000_000)).toBeCloseTo(50_000, 6);
    says('eva', '$150,000', '$100,000', '$50,000');
  });
});

describe('variances', () => {
  it('are $440 F, $1,000 U and $560 U', () => {
    const price = priceVariance(4.8, 5, 2_200);
    const efficiency = efficiencyVariance(2_200, 2_000, 5);
    expect(price).toBeCloseTo(-440, 6);
    expect(efficiency).toBeCloseTo(1_000, 6);
    expect(price + efficiency).toBeCloseTo(560, 6);
    expect(2_200 * 4.8).toBeCloseTo(10_560, 6);
    expect(2_000 * 5).toBeCloseTo(10_000, 6);
    says('variances', '$440 F', '$1,000 U', '$560 U', '$10,560', '$10,000');
  });
});
