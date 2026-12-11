/** The wide article design's palette: every text colour readable on every surface, both themes. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/fx-article.css', 'utf8');

/** Custom properties declared in the first block whose selector starts with `selector`. */
function palette(selector: string) {
  const at = css.indexOf(selector);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  const block = css.slice(css.indexOf('{', at) + 1, css.indexOf('}', at));
  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!.toLowerCase()]),
  );
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

// [text, background] pairs that appear on the page.
const PAIRS: [string, string][] = [
  ['--fg', '--bg'],
  ['--fg', '--surface'],
  ['--fg', '--sunk'],
  ['--muted', '--bg'],
  ['--muted', '--surface'],
  ['--muted', '--sunk'],
  ['--fx-assets', '--surface'],
  ['--fx-assets', '--sunk'],
  ['--fx-assets', '--fx-assets-soft'],
  ['--fx-liab', '--surface'],
  ['--fx-liab', '--sunk'],
  ['--fx-liab', '--fx-liab-soft'],
  ['--fx-equity', '--surface'],
  ['--fx-equity', '--sunk'],
  ['--fx-equity', '--fx-equity-soft'],
  ['--fx-brand', '--surface'],
  ['--fx-brand', '--sunk'],
  ['--good', '--surface'],
  ['--bad', '--surface'],
  ['--fx-case-fg', '--fx-case'],
  ['--fx-case-muted', '--fx-case'],
];

describe('wide article palette', () => {
  const themes = {
    light: palette('html:root:has(.fx)'),
    dark: palette("html:root[data-theme='dark']:has(.fx)"),
  };

  it('uses the same dark palette for the system setting and the toggle', () => {
    expect(palette("html:root:not([data-theme='light']):has(.fx)")).toEqual(themes.dark);
  });

  for (const [name, p] of Object.entries(themes)) {
    it(`${name}: every text colour meets 4.5:1`, () => {
      for (const [fg, bg] of PAIRS) {
        expect(p[fg], `${name} ${fg}`).toBeDefined();
        expect(p[bg], `${name} ${bg}`).toBeDefined();
        expect(contrast(p[fg]!, p[bg]!), `${name}: ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
