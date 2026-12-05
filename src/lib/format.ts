/** Same formatting as the prototype. `locale` is fixed only for server rendering. */
export const percent = (x: number): string =>
  Number.isFinite(x) ? `${(x * 100).toFixed(1)}%` : '–';

export const amount = (x: number, locale?: string): string =>
  (Math.round(x * 10) / 10).toLocaleString(locale);
