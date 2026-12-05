/** Link-preview images: an SVG template rendered to a 1200×630 PNG at build time. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { woffToSfnt } from './woff';
import { wrapWords } from './wrap';

const escapeXml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

let fonts: string[] | undefined;

/** resvg cannot read WOFF, so the installed font files are unpacked once into a temp folder. */
function fontFiles(): string[] {
  if (fonts) return fonts;
  const dir = join(tmpdir(), 'm4u-og-fonts');
  mkdirSync(dir, { recursive: true });
  fonts = [
    ['bricolage-grotesque', 'bricolage-grotesque-latin-800-normal'],
    ['instrument-sans', 'instrument-sans-latin-500-normal'],
  ].map(([pkg, file]) => {
    const source = join(process.cwd(), 'node_modules/@fontsource', pkg!, 'files', `${file}.woff`);
    const target = join(dir, `${file}.ttf`);
    writeFileSync(target, woffToSfnt(readFileSync(source)));
    return target;
  });
  return fonts;
}

export type OgCard = {
  title: string;
  subtitle: string;
  /** Accent colour (dark-theme discipline colour). */
  accent: string;
};

export function ogSvg({ title, subtitle, accent }: OgCard): string {
  const lines = wrapWords(title, 24).slice(0, 3);
  const sub = wrapWords(subtitle, 56).slice(0, 3);
  const titleTop = 280 - (lines.length - 1) * 42;
  const subTop = titleTop + (lines.length - 1) * 84 + 84;
  const line = (text: string, y: number, size: number, family: string, fill: string) =>
    `<text x="80" y="${y}" font-family="${family}" font-size="${size}" fill="${fill}">${escapeXml(text)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#121a2e"/>
<rect width="1200" height="14" fill="${accent}"/>
<text x="80" y="110" font-family="Bricolage Grotesque" font-weight="800" font-size="56" fill="#f3f1ea">m<tspan fill="#ffbb3d">4</tspan>u</text>
${lines.map((t, i) => line(t, titleTop + i * 84, 72, 'Bricolage Grotesque', '#f3f1ea')).join('\n')}
${sub.map((t, i) => line(t, subTop + i * 44, 32, 'Instrument Sans', '#aab1c4')).join('\n')}
<text x="80" y="575" font-family="Instrument Sans" font-size="28" fill="#ffbb3d">1:1 MBA mentoring · Amit Kumar Mohanty</text>
</svg>`;
}

export function renderPng(card: OgCard): Uint8Array {
  const resvg = new Resvg(ogSvg(card), {
    font: { fontFiles: fontFiles(), loadSystemFonts: false, defaultFontFamily: 'Instrument Sans' },
  });
  return resvg.render().asPng();
}
