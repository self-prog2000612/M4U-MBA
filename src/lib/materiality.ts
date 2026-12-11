/**
 * The materiality verdict used by the accounting information article's sandbox. Size is only the
 * starting point (SEC Staff Accounting Bulletin 99): an error below the threshold is still material
 * if a qualitative factor applies, or if it turns a loss into a reported profit.
 */
export function materiality(pbt: number, err: number, thr: number, flags: readonly string[]) {
  const pct = (err / pbt) * 100;
  const bySize = pct >= thr;
  const qualitative = [
    ...(err > 0 && pbt - err <= 0 ? ['It turns a loss into a reported profit.'] : []),
    ...flags,
  ];
  const material = err > 0 && (bySize || qualitative.length > 0);
  const reasons = [
    `Size: ${pct.toFixed(1)}% is ${bySize ? 'at or above' : 'below'} your ${thr}% threshold.`,
    ...qualitative,
  ];
  if (err > 0 && !material) reasons.push('No qualitative red flags ticked.');
  return { pct, material, reasons };
}
