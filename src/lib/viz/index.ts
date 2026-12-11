import { own } from '../lookup';
import { VIZ } from './base';
import { VIZS } from './syllabus';
import { VIZV } from './variants';

// "compare" needs data, so it is only reachable through its variants.
const { compare: _needsData, ...standalone } = VIZ;
const REGISTRY: Record<string, () => string> = { ...standalone, ...VIZV, ...VIZS };

export const VIZ_KEYS = Object.keys(REGISTRY) as [string, ...string[]];

/** SVG markup for a visual key, or undefined for an unknown key. */
export function renderViz(key: string): string | undefined {
  return own(REGISTRY, key)?.();
}
