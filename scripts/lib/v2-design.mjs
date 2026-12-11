// Reads the v2 design (references/v2-design): the revised syllabus exported as static pages.
// Used by scripts/extract-v2.mjs to write the content files, and by the unit tests to check them.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const V2_DIR = 'references/v2-design';

/** Value of data-viz on topics whose existing animation the design keeps unchanged. */
export const PLACEHOLDER = 'placeholder';

const read = (file) => readFileSync(join(V2_DIR, file), 'utf8');

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** HTML fragment to plain text: tags dropped, entities decoded, whitespace collapsed. */
export function decode(html) {
  return html
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

function must(match, what, file) {
  if (!match) throw new Error(`${file}: could not find ${what}`);
  return match;
}

/** Extra search words the design's topic-search.js keeps in code, keyed by topic id without "t-". */
export function scriptAliases() {
  const js = read('assets/topic-search.js');
  const block = must(/const ALIASES = \{([\s\S]*?)\};/.exec(js), 'ALIASES', 'topic-search.js')[1];
  return Object.fromEntries(
    [...block.matchAll(/'([^']+)':\s*'([^']*)'/g)].map((m) => [m[1], m[2]]),
  );
}

/** The SVG inside every `<div class="viz" data-viz="key">` of an HTML string. */
export function vizDrawings(html) {
  const out = new Map();
  for (const m of html.matchAll(/<div class="viz" data-area="[^"]*" data-viz="([^"]+)">/g)) {
    const start = html.indexOf('<svg viewBox', m.index);
    const end = html.indexOf('</svg></div>', start);
    if (start < 0 || end < 0) throw new Error(`unterminated visual ${m[1]}`);
    out.set(m[1], html.slice(start, end + '</svg>'.length));
  }
  return out;
}

function parseSubjectPage(file) {
  const h = read(file);
  const slug = must(/data-subject="([^"]+)"/.exec(h), 'data-subject', file)[1];
  const area = must(/class="page" data-area="([^"]+)"/.exec(h), 'area', file)[1];
  const name = decode(must(/<h1 class="h-subject">([\s\S]*?)<\/h1>/.exec(h), 'h1', file)[1]);
  const overview = decode(must(/<p class="lede">([\s\S]*?)<\/p>/.exec(h), 'lede', file)[1]);
  const searchHint = decode(
    must(/id="topicSearch"[^>]*placeholder="([^"]*)"/.exec(h), 'search placeholder', file)[1],
  );
  const road = must(
    /<ol class="road">([\s\S]*?)<\/ol><\/div><div class="panel"/.exec(h),
    'roadmap',
    file,
  )[1];
  const panel = h.slice(h.indexOf('<div class="panel" id="panel"'));
  const articles = new Map(
    panel
      .split('<article class="concept-item')
      .slice(1)
      .map((a) => {
        const id = must(/id="([^"]+)"/.exec(a), 'article id', file)[1];
        const concept = must(
          /<p class="concept">([\s\S]*?)<\/p>/.exec(a),
          `concept of ${id}`,
          file,
        );
        if (/<\/?[a-z]/i.test(concept[1])) throw new Error(`${file}: markup in ${id}`);
        return [
          id,
          {
            kicker: decode(must(/<p class="kicker">([\s\S]*?)<\/p>/.exec(a), 'kicker', file)[1]),
            visual: /data-viz="([^"]+)"/.exec(a)?.[1],
            concept: decode(concept[1]),
            guide: /href="[^"]*\/guides\/([a-z0-9-]+)\/"/.exec(a)?.[1],
            article: /href="([a-z0-9-]+\.html)">Read the full article/.exec(a)?.[1],
            next: /data-next="([^"]+)"/.exec(a)?.[1],
          },
        ];
      }),
  );
  const stages = road
    .split('<li class="stage">')
    .slice(1)
    .map((st) => ({
      name: decode(must(/<h3>([\s\S]*?)<\/h3>/.exec(st), 'stage name', file)[1]),
      topics: [
        ...st.matchAll(
          /<a class="node" href="#([^"]+)" data-key="([^"]+)" aria-current="[^"]*"(?: data-aliases="([^"]*)")?>([\s\S]*?)<\/a>/g,
        ),
      ].map((m) => {
        const panelItem = articles.get(m[1]);
        if (!panelItem) throw new Error(`${file}: no concept panel for ${m[1]}`);
        return {
          id: m[1],
          key: m[2],
          aliases: m[3] === undefined ? undefined : decode(m[3]),
          name: decode(
            must(
              /<span class="nname">([\s\S]*?)<span class="sr-only state">/.exec(m[4]),
              'name',
              file,
            )[1],
          ),
          tags: [...m[4].matchAll(/class="ntag[^"]*">([^<]*)/g)].map((t) => t[1]),
          ...panelItem,
        };
      }),
    }));
  const count = stages.reduce((n, s) => n + s.topics.length, 0);
  if (count !== articles.size)
    throw new Error(`${file}: ${count} topics but ${articles.size} panels`);
  return { file, slug, area, name, overview, searchHint, stages, drawings: vizDrawings(h) };
}

/** Every subject page of the v2 design, keyed by subject slug. */
export function loadV2() {
  const files = readdirSync(V2_DIR).filter(
    (f) => f.endsWith('.html') && f !== 'index.html' && f !== 'article.html',
  );
  return Object.fromEntries(files.map(parseSubjectPage).map((s) => [s.slug, s]));
}

/** The ABC article page of the v2 design. */
export function loadV2Article() {
  const html = read('article.html');
  const body = must(
    /<article class="prose">([\s\S]*?)<\/article><aside/.exec(html),
    'article body',
    'article.html',
  )[1];
  return {
    html,
    body,
    title: decode(must(/<h1 class="h-guide">([\s\S]*?)<\/h1>/.exec(html), 'h1', 'article.html')[1]),
    lede: decode(must(/<p class="lede">([\s\S]*?)<\/p>/.exec(html), 'lede', 'article.html')[1]),
    toc: [
      ...must(
        /<nav class="toc" id="pageToc"[^>]*>([\s\S]*?)<\/nav>/.exec(html),
        'toc',
        'article.html',
      )[1].matchAll(/<a href="#([^"]+)">([\s\S]*?)<\/a>/g),
    ].map((m) => [m[1], decode(m[2])]),
    drawings: vizDrawings(html),
  };
}

/**
 * The design's drawings use style="--d:0.3s" for animation delays. The site's Content Security
 * Policy blocks style attributes, so the delay becomes a class ("d30") as in the other visuals.
 */
export function withDelayClasses(svg) {
  return svg.replace(
    /<([a-zA-Z]+)([^<>]*?) style="--d:([0-9.]+)s"([^<>]*)>/g,
    (_m, tag, before, secs, after) => {
      const cs = Math.round(Number(secs) * 100);
      const attrs = before + after;
      if (!/ class="/.test(attrs)) throw new Error(`delayed <${tag}> without a class: ${_m}`);
      return `<${tag}${attrs.replace(/ class="([^"]*)"/, (_c, cls) => ` class="${cls}${cs ? ` d${cs}` : ''}"`)}>`;
    },
  );
}

/**
 * Corrections to the design's drawings, applied after extraction. Each one is a fact the design
 * stated that could not be sourced (see docs/DECISIONS.md).
 */
export const DRAWING_FIXES = {
  // Kanthal's published figure is "top 20% give 225% of profit"; which customers give back the
  // other 125 points is not sourced, so the label no longer says "last 10%".
  whale: [['Last 10% give back 125 pts →', 'The rest give back 125 pts →']],
  // International focus: the shared rules are US GAAP and IFRS (India's Ind AS dropped).
  'what-financial-statements-are-for': [
    ['>GAAP, IFRS,</text>', '>US GAAP</text>'],
    ['>Ind AS</text>', '>and IFRS</text>'],
  ],
};

/** A design drawing with its DRAWING_FIXES applied. Throws if a fix no longer matches. */
export function fixDrawing(key, svg) {
  let out = svg;
  for (const [from, to] of DRAWING_FIXES[key] ?? []) {
    if (!out.includes(from)) throw new Error(`fix for ${key} no longer matches: ${from}`);
    out = out.replace(from, to);
  }
  return out;
}
