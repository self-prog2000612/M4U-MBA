import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadPrototype } from '../../scripts/lib/prototype.mjs';
import { renderViz, VIZ_KEYS } from '../../src/lib/viz';
import { VIZ } from '../../src/lib/viz/base';
import { VIZV } from '../../src/lib/viz/variants';

const prototype = loadPrototype();

/** The visible content of a drawing: its labels, and the geometry of every shape. */
const labels = (svg: string) => [...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]);
const geometry = (svg: string) =>
  [
    ...svg.matchAll(/\s(x|y|cx|cy|r|d|width|height|points|path|dur|begin|x1|x2|y1|y2)="([^"]*)"/g),
  ].map((m) => `${m[1]}=${m[2]}`);

describe('visuals', () => {
  it('ports 24 base visuals and 29 variants', () => {
    expect(Object.keys(VIZ)).toHaveLength(24);
    expect(Object.keys(VIZV)).toHaveLength(29);
    expect(Object.keys(VIZV)).toEqual(Object.keys(prototype.VIZV));
  });

  it.each(VIZ_KEYS)('%s draws the same labels and shapes as the prototype', (key) => {
    const original = (Object.hasOwn(prototype.VIZ, key) ? prototype.VIZ : prototype.VIZV)[key]!();
    const ported = renderViz(key)!;
    expect(labels(ported)).toEqual(labels(original));
    expect(geometry(ported)).toEqual(geometry(original));
  });

  it('never emits inline styles, scripts or event handlers', () => {
    for (const key of VIZ_KEYS) expect(renderViz(key)).not.toMatch(/style=|<script|\son\w+=/);
  });

  it('has a stylesheet rule for every delay class it uses', () => {
    const css = readFileSync('src/styles/viz.css', 'utf8');
    const used = new Set(
      VIZ_KEYS.flatMap((key) =>
        [...renderViz(key)!.matchAll(/ (d\d+)(?=[ "])/g)].map((m) => m[1]!),
      ),
    );
    expect(used.size).toBeGreaterThan(10);
    for (const cls of used) expect(css, cls).toMatch(new RegExp(`\\.viz \\.${cls}\\s*\\{`));
  });

  it.each(['constructor', '__proto__', 'toString', 'compare', 'nope'])(
    'treats "%s" as unknown',
    (key) => {
      expect(renderViz(key)).toBeUndefined();
    },
  );
});
