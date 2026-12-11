/** Shared page list, viewports and browser-side layout checks. */
import { existsSync, readdirSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';

// A folder may be gone once all its items moved (every guide became an article).
const names = (dir: string) =>
  (existsSync(dir) ? readdirSync(dir) : []).map((f) => f.replace(/\.\w+$/, ''));
export const SUBJECT_SLUGS = names('src/content/subjects');
export const GUIDE_SLUGS = names('src/content/guides');
export const ARTICLE_SLUGS = names('src/components/articles');

export const PAGES = [
  '/',
  ...SUBJECT_SLUGS.map((s) => `/subjects/${s}/`),
  ...GUIDE_SLUGS.map((s) => `/guides/${s}/`),
  ...ARTICLE_SLUGS.map((s) => `/articles/${s}/`),
  '/policies/',
  '/404.html',
];

export const VIEWPORTS = [
  [320, 568],
  [360, 740],
  [375, 812],
  [390, 844],
  [414, 896], // portrait
  [568, 320],
  [844, 390], // landscape
  [768, 1024],
  [1024, 768], // tablet
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440], // desktop
] as const;

export const pageName = (path: string) =>
  path
    .replace(/\.html$|\/$/g, '')
    .replace(/^\//, '')
    .replace(/\//g, '-') || 'home';

/** Collects console errors, page errors and CSP violations from the moment the page loads. */
export async function watchProblems(page: Page): Promise<() => Promise<string[]>> {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  await page.addInitScript(() => {
    const w = window as unknown as { __csp: string[] };
    w.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) =>
      w.__csp.push(`CSP: ${e.violatedDirective} blocked ${e.blockedURI}`),
    );
  });
  return async () => [
    ...problems,
    ...(await page.evaluate(() => (window as unknown as { __csp?: string[] }).__csp ?? [])),
  ];
}

export async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Runs inside the page and returns a list of layout rule violations. */
export function layoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const problems: string[] = [];
    const doc = document.documentElement;
    const visible = (el: Element) => {
      if (!el.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && !el.closest('.sr-only, .sprite');
    };
    const describe = (el: Element) =>
      `<${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? ` class="${el.className}"` : ''}> "${(el.textContent ?? el.getAttribute('aria-label') ?? '').trim().slice(0, 40)}"`;

    // 1. The page never scrolls sideways.
    if (doc.scrollWidth > doc.clientWidth) {
      problems.push(`page scrolls sideways: ${doc.scrollWidth}px wide in ${doc.clientWidth}px`);
    }

    // 2. No clipped text.
    for (const el of document.querySelectorAll('h1, h2, h3, button, .btn, .chip, nav a, summary')) {
      if (!visible(el) || getComputedStyle(el).display === 'inline') continue;
      if (el.scrollWidth > el.clientWidth + 1) {
        problems.push(`clipped text (${el.scrollWidth} > ${el.clientWidth}): ${describe(el)}`);
      }
    }

    const interactive = [
      ...document.querySelectorAll('a[href], button, input, select, textarea, summary'),
    ].filter(visible);

    // 3. Tap targets.
    for (const el of interactive) {
      const isInlineText =
        el.tagName === 'A' &&
        getComputedStyle(el).display === 'inline' &&
        [...(el.parentElement?.childNodes ?? [])].some(
          (n) => n.nodeType === 3 && n.textContent!.trim(),
        );
      if (isInlineText) continue;
      // A checkbox or radio is tapped through its label, so the label is the target.
      const target = el.matches('input[type="checkbox"], input[type="radio"]')
        ? (el.closest('label') ?? el)
        : el;
      const isControl = el.matches(
        'button, input, select, textarea, summary, nav a, .btn, .chip, .subject, .node',
      );
      const needed = isControl ? 44 : 24;
      const r = target.getBoundingClientRect();
      if (r.width < needed - 0.5 || r.height < needed - 0.5) {
        problems.push(
          `tap target ${Math.round(r.width)}×${Math.round(r.height)} < ${needed}: ${describe(el)}`,
        );
      }
    }

    // 4. No two interactive elements overlap. Boxes are clipped to their scrolling ancestors,
    //    and the fixed bottom bar is its own layer (it is checked separately at the page end).
    type Box = { el: Element; layer: Element | null; l: number; t: number; r: number; b: number };
    const boxes: Box[] = interactive.flatMap((el) => {
      let layer: Element | null = null;
      const clips: DOMRect[] = [];
      for (let p: Element | null = el; p; p = p.parentElement) {
        const style = getComputedStyle(p);
        // Once scrolled, a sticky element floats over the content just as a fixed one does.
        if (style.position === 'fixed' || (style.position === 'sticky' && window.scrollY > 0))
          layer = p;
        if (
          p !== el &&
          p !== doc &&
          p !== document.body &&
          `${style.overflowX} ${style.overflowY}` !== 'visible visible'
        ) {
          clips.push(p.getBoundingClientRect());
        }
      }
      return [...el.getClientRects()].flatMap((rect) => {
        let { left: l, top: t, right: r, bottom: b } = rect;
        for (const c of clips) {
          l = Math.max(l, c.left);
          t = Math.max(t, c.top);
          r = Math.min(r, c.right);
          b = Math.min(b, c.bottom);
        }
        return r - l > 1 && b - t > 1 ? [{ el, layer, l, t, r, b }] : [];
      });
    });
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!;
        const c = boxes[j]!;
        if (a.layer !== c.layer || a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el))
          continue;
        const x = Math.min(a.r, c.r) - Math.max(a.l, c.l);
        const y = Math.min(a.b, c.b) - Math.max(a.t, c.t);
        if (x > 1 && y > 1) problems.push(`overlap: ${describe(a.el)} and ${describe(c.el)}`);
      }
    }

    // 5. Subject cards in a row: same height, "View roadmap" lines level.
    const rows = new Map<number, Element[]>();
    for (const card of [...document.querySelectorAll('.subject')].filter(visible)) {
      const top = Math.round(card.getBoundingClientRect().top);
      rows.set(top, [...(rows.get(top) ?? []), card]);
    }
    for (const cards of rows.values()) {
      const heights = cards.map((c) => c.getBoundingClientRect().height);
      const lines = cards.map((c) => c.querySelector('.go')!.getBoundingClientRect().top);
      if (Math.max(...heights) - Math.min(...heights) > 1)
        problems.push(`unequal card heights: ${heights.join(', ')}`);
      if (Math.max(...lines) - Math.min(...lines) > 1)
        problems.push(`"View roadmap" lines not level: ${lines.join(', ')}`);
    }
    return problems;
  });
}

/** The fixed bottom bar must never permanently cover the end of the page. */
export async function expectFooterReachable(page: Page) {
  const covered = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    const bar = document.querySelector('.mbar')!;
    if (!bar.checkVisibility()) return false;
    const last = document.querySelector('footer p:last-child')!.getBoundingClientRect();
    return last.bottom > bar.getBoundingClientRect().top;
  });
  expect(covered, 'bottom bar covers the footer').toBe(false);
}
