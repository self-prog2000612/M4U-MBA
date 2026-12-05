/** Wires calculator inputs to the pure functions in lib/calculators. */
import { roiVsRi, transferPricing, type Tone } from '../lib/calculators';
import { $, $$ } from './dom';

interface Result {
  outputs: Record<string, string>;
  verdict: string;
  tone: Tone;
}

const value = (id: string) => $<HTMLInputElement>(`#${id}`)?.value ?? '';
const num = (id: string) => Number.parseFloat(value(id)) || 0;

const CALCULATORS = new Map<string, () => Result>([
  [
    'transfer-pricing',
    () =>
      transferPricing({
        variableCost: num('vc'),
        outsidePrice: num('mkt'),
        spareCapacity: value('cap') === 'yes',
        buyerPrice: num('buy'),
      }),
  ],
  [
    'roi-ri',
    () =>
      roiVsRi({
        divisionIncome: num('dInc'),
        divisionCapital: num('dCap'),
        projectIncome: num('pInc'),
        projectCapital: num('pCap'),
        hurdle: num('hurdle') / 100,
      }),
  ],
]);

for (const root of $$('[data-calc]')) {
  const compute = CALCULATORS.get(root.dataset['calc'] ?? '');
  if (!compute) continue;
  const run = () => {
    const result = compute();
    for (const [id, text] of Object.entries(result.outputs)) {
      const slot = $(`#${id}`, root);
      if (slot) slot.textContent = text;
    }
    const verdict = $('.verdict', root);
    if (verdict) {
      verdict.textContent = result.verdict;
      verdict.dataset['tone'] = result.tone;
    }
  };
  root.addEventListener('input', run);
  root.addEventListener('change', run);
  run();
}
