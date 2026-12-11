// Checks the built files of both builds without a browser.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { HtmlValidate } from 'html-validate';
import { BUILDS, TEST_ENV } from './lib/test-env.mjs';
import { attributesByTag, decode, visibleText } from './lib/html.mjs';
import { policyViolations } from './lib/policy.mjs';

const BUDGET_BYTES = 100 * 1024;
const EXPECTED_PAGES = 93;
/** Old guide addresses that forward to the article that replaced them. */
const EXPECTED_REDIRECTS = 10;
const SITE = TEST_ENV.PUBLIC_SITE_URL;
const validator = new HtmlValidate(JSON.parse(readFileSync('.htmlvalidate.json', 'utf8')));

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
const read = (file) => readFileSync(file, 'utf8');
const gz = (file) => gzipSync(readFileSync(file)).length;

let failures = 0;
const summary = [];

for (const { dir, base } of BUILDS) {
  if (!existsSync(dir)) {
    console.error(`Missing ${dir}. Run "npm run build:verify" first.`);
    process.exit(1);
  }
  const files = walk(dir);
  const html = files.filter((f) => f.endsWith('.html'));
  const isRedirect = (f) => /<meta http-equiv="refresh"/.test(read(f));
  const redirects = html.filter(isRedirect);
  const pages = html.filter((f) => !isRedirect(f));
  const fail = (file, message) => {
    failures++;
    console.error(`✖ ${relative('.', file)}: ${message}`);
  };

  /** Maps an internal URL to the file that would be served, or undefined. */
  const resolveUrl = (url, from) => {
    const [pathPart, hash = ''] = url.split('#');
    const path = pathPart.split('?')[0];
    let file;
    if (!path) file = from;
    else if (path.startsWith('/')) {
      if (!path.startsWith(base)) return { error: `does not start with the base path ${base}` };
      file = join(dir, decodeURIComponent(path.slice(base.length)));
    } else file = resolve(dirname(from), path);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    return existsSync(file) ? { file, hash } : { error: 'is a broken link' };
  };

  const ids = new Map(
    html.map((p) => [
      resolve(p),
      new Set([...read(p).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
    ]),
  );

  const checkUrl = (url, from) => {
    if (/^(https:|mailto:|tel:|data:)/.test(url)) return;
    if (url.startsWith('http:')) return fail(from, `insecure link ${url}`);
    if (url.startsWith('//')) return fail(from, `protocol-relative link ${url}`);
    if (/^javascript:/i.test(url)) return fail(from, 'javascript: URL');
    const target = resolveUrl(url, from);
    if (target.error) return fail(from, `"${url}" ${target.error}`);
    const known = ids.get(resolve(target.file));
    if (target.hash && known && !known.has(decodeURIComponent(target.hash))) {
      fail(from, `"${url}" points to a missing anchor`);
    }
  };

  /** Gzipped size of a script and everything it imports. */
  const scriptFiles = (file, seen) => {
    if (seen.has(file)) return seen;
    seen.add(file);
    for (const m of read(file).matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) {
      scriptFiles(join(dirname(file), m[1]), seen);
    }
    return seen;
  };

  const unique = { title: new Map(), description: new Map(), canonical: new Map() };
  let largest = { bytes: 0, page: '' };

  for (const page of pages) {
    const html = read(page);
    const tags = attributesByTag(html);

    const report = await validator.validateString(html, page);
    for (const result of report.results) {
      for (const m of result.messages)
        fail(page, `html-validate ${m.ruleId} (line ${m.line}): ${m.message}`);
    }

    for (const { tag, attrs } of tags) {
      for (const [name, value] of attrs) {
        if (name === 'style') fail(page, `style attribute on <${tag}>`);
        if (/^on[a-z]+$/.test(name)) fail(page, `event handler ${name} on <${tag}>`);
        if (['href', 'src', 'action', 'poster'].includes(name)) checkUrl(decode(value), page);
      }
      if (tag === 'style') fail(page, '<style> element');
      if (tag === 'script' && !attrs.has('src') && attrs.get('type') !== 'application/ld+json') {
        fail(page, 'inline executable script');
      }
      if (attrs.get('target') === '_blank' && !/\bnoopener\b/.test(attrs.get('rel') ?? '')) {
        fail(page, 'target="_blank" without noopener');
      }
      if (
        tag === 'a' &&
        /^https:/.test(attrs.get('href') ?? '') &&
        !/noopener.*noreferrer/.test(attrs.get('rel') ?? '')
      ) {
        fail(page, `external link without rel="noopener noreferrer": ${attrs.get('href')}`);
      }
    }

    const meta = (key, value) =>
      tags.find((t) => t.tag === 'meta' && t.attrs.get(key) === value)?.attrs.get('content');
    const found = {
      title: /<title>([^<]+)<\/title>/.exec(html)?.[1],
      description: meta('name', 'description'),
      canonical: tags.find((t) => t.attrs.get('rel') === 'canonical')?.attrs.get('href'),
    };
    for (const [key, value] of Object.entries(found)) {
      if (!value) fail(page, `missing ${key}`);
      else if (unique[key].has(value))
        fail(page, `${key} is the same as on ${unique[key].get(value)}`);
      else unique[key].set(value, page);
    }
    if (found.canonical && !found.canonical.startsWith(SITE + base)) {
      fail(page, `canonical ${found.canonical} does not start with ${SITE + base}`);
    }
    for (const [key, value] of [
      ['property', 'og:title'],
      ['property', 'og:description'],
      ['name', 'twitter:card'],
    ]) {
      if (!meta(key, value)) fail(page, `missing ${value}`);
    }
    const image = meta('property', 'og:image');
    if (!image?.startsWith(SITE + base)) fail(page, 'missing or wrong og:image');
    else {
      const file = join(dir, image.slice((SITE + base).length));
      if (!existsSync(file)) fail(page, `og:image does not exist: ${image}`);
      else {
        const png = readFileSync(file);
        if (png.readUInt32BE(16) < 1200 || png.readUInt32BE(20) < 630)
          fail(page, 'og:image is smaller than 1200×630');
      }
    }

    const text = visibleText(html);
    for (const problem of policyViolations(`${text} ${found.description ?? ''}`))
      fail(page, problem);
    const footer = visibleText(/<footer[\s\S]*<\/footer>/.exec(html)?.[0] ?? '');
    if (!/independent 1:1 mentoring service, not affiliated/.test(footer))
      fail(page, 'footer lacks the independence statement');
    if (!/Never graded work/.test(footer)) fail(page, 'footer lacks the honour-code statement');

    // Page weight: HTML plus every stylesheet and script it loads, gzipped.
    const assets = new Set();
    for (const { tag, attrs } of tags) {
      const url =
        tag === 'script'
          ? attrs.get('src')
          : attrs.get('rel') === 'stylesheet'
            ? attrs.get('href')
            : undefined;
      const target = url ? resolveUrl(url, page) : undefined;
      if (!target?.file) continue;
      if (tag === 'script') scriptFiles(target.file, assets);
      else assets.add(target.file);
    }
    const bytes = gz(page) + [...assets].reduce((sum, f) => sum + gz(f), 0);
    if (bytes > BUDGET_BYTES)
      fail(page, `weighs ${(bytes / 1024).toFixed(1)} KB gzipped (limit 100 KB)`);
    if (bytes > largest.bytes) largest = { bytes, page: relative(dir, page) };
  }

  // A moved page only needs to be valid and to point, the same way twice, at a real article.
  for (const page of redirects) {
    const doc = read(page);
    const report = await validator.validateString(doc, page);
    for (const result of report.results)
      for (const m of result.messages)
        fail(page, `html-validate ${m.ruleId} (line ${m.line}): ${m.message}`);
    const refresh = /content="0; url=([^"]+)"/.exec(doc)?.[1];
    const link = /<a href="([^"]+)"/.exec(doc)?.[1];
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(doc)?.[1];
    if (!refresh || refresh !== link) fail(page, 'refresh and link disagree');
    else if (!refresh.startsWith(`${base}articles/`))
      fail(page, `forwards to ${refresh}, not an article`);
    else checkUrl(refresh, page);
    if (canonical !== SITE + refresh) fail(page, `canonical ${canonical} is not the article`);
    if (!/<meta name="robots" content="noindex"/.test(doc)) fail(page, 'missing noindex');
    if (/<script/.test(doc)) fail(page, 'has a script');
  }
  if (redirects.length !== EXPECTED_REDIRECTS)
    fail(dir, `has ${redirects.length} redirects, expected ${EXPECTED_REDIRECTS}`);

  for (const css of files.filter((f) => f.endsWith('.css'))) {
    for (const m of read(css).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) checkUrl(m[1], css);
  }
  for (const asset of files.filter((f) => /\.(js|css)$/.test(f))) {
    for (const problem of policyViolations(read(asset), { code: true })) fail(asset, problem);
  }

  const policies = visibleText(read(join(dir, 'policies', 'index.html')));
  if (
    !/independent mentoring service/.test(policies) ||
    !/don't write, solve or review graded work/.test(policies)
  ) {
    fail(join(dir, 'policies'), 'policies page lacks the required statements');
  }
  for (const required of [
    '404.html',
    'robots.txt',
    'sitemap-index.xml',
    'sitemap-0.xml',
    'favicon.ico',
    'favicon.svg',
    'apple-touch-icon.png',
    'site.webmanifest',
    '_headers',
  ]) {
    if (!existsSync(join(dir, required))) fail(join(dir, required), 'is missing');
  }
  const sitemap = read(join(dir, 'sitemap-0.xml'));
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (listed.length !== EXPECTED_PAGES - 1)
    fail(
      join(dir, 'sitemap-0.xml'),
      `lists ${listed.length} pages, expected ${EXPECTED_PAGES - 1}`,
    );
  for (const url of listed)
    if (!url.startsWith(SITE + base)) fail(join(dir, 'sitemap-0.xml'), `wrong URL ${url}`);
  if (!read(join(dir, 'robots.txt')).includes(`${SITE}${base}sitemap-index.xml`))
    fail(join(dir, 'robots.txt'), 'wrong sitemap address');
  if (pages.length !== EXPECTED_PAGES)
    fail(dir, `has ${pages.length} pages, expected ${EXPECTED_PAGES}`);

  summary.push(
    `${dir} (base ${base}): ${pages.length} pages + ${redirects.length} redirects, largest ${(largest.bytes / 1024).toFixed(1)} KB gzipped (${largest.page})`,
  );
}

console.log(summary.join('\n'));
if (failures) {
  console.error(`\n${failures} static check(s) failed.`);
  process.exit(1);
}
console.log('Static checks passed.');
