import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { headersFor, parseHeaders } from '../../scripts/lib/headers.mjs';
import { roiVsRi, ROI_DEFAULTS, transferPricing } from '../../src/lib/calculators';
import { normalizeBase, parseSiteConfig } from '../../src/lib/config';
import { resolveTopic } from '../../src/lib/deeplink';
import { own } from '../../src/lib/lookup';
import { builderMessage } from '../../src/lib/messages';
import {
  doneTopics,
  parseProgress,
  progressKey,
  PROGRESS_KEY,
  setTopicDone,
} from '../../src/lib/progress';
import { matchesFilter } from '../../src/lib/search';
import { slugify } from '../../src/lib/slug';
import { readJson, writeJson, type KeyValueStore } from '../../src/lib/storage';
import { withBase } from '../../src/lib/url';
import { waLink } from '../../src/lib/wa';
import { woffToSfnt } from '../../src/lib/woff';
import { wrapWords } from '../../src/lib/wrap';

const memory = (initial: Record<string, string> = {}): KeyValueStore => {
  const data = new Map(Object.entries(initial));
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};
const broken: KeyValueStore = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('quota');
  },
};

describe('waLink', () => {
  it('uses the number when configured, and none otherwise', () => {
    expect(waLink('Hi', '6591234567')).toBe('https://wa.me/6591234567?text=Hi');
    expect(waLink('Hi')).toBe('https://wa.me/?text=Hi');
    expect(waLink('Hi', 'evil.com/')).toBe('https://wa.me/?text=Hi');
  });
  it('keeps markup as inert encoded text', () => {
    const payload = '<img src=x onerror=alert(1)>';
    const url = waLink(payload);
    expect(url).not.toMatch(/[<> ]/);
    expect(new URL(url).searchParams.get('text')).toBe(payload);
  });
  it('encodes characters that would otherwise split the query', () => {
    expect(new URL(waLink('M&A #1 100%+')).searchParams.get('text')).toBe('M&A #1 100%+');
  });
});

describe('slugify', () => {
  it.each([
    ['Corporate Finance', 'corporate-finance'],
    ['Valuation & Financial Modelling', 'valuation-and-financial-modelling'],
    ['  M&A basics!  ', 'manda-basics'],
    ['ROI vs. RI', 'roi-vs-ri'],
  ])('%s → %s', (name, slug) => expect(slugify(name)).toBe(slug));
});

describe('own-property lookup', () => {
  const table: Record<string, number> = { real: 1 };
  it.each(['constructor', '__proto__', 'toString', 'hasOwnProperty'])(
    '"%s" is not found',
    (key) => {
      expect(own(table, key)).toBeUndefined();
      expect(doneTopics(key, memory({ [PROGRESS_KEY]: '{}' }))).toEqual([]);
      expect(resolveTopic(`?topic=${key}`, `#${key}`, [{ key: '0-0', id: 't-a' }])).toBeUndefined();
    },
  );
  it('finds own keys', () => expect(own(table, 'real')).toBe(1));
});

describe('deep links', () => {
  const topics = [
    { key: '0-0', id: 't-a' },
    { key: '1-2', id: 't-wacc' },
  ];
  it('resolves ?topic= and #id, preferring the anchor', () => {
    expect(resolveTopic('?topic=1-2', '', topics)?.id).toBe('t-wacc');
    expect(resolveTopic('', '#t-wacc', topics)?.key).toBe('1-2');
    expect(resolveTopic('?topic=0-0', '#t-wacc', topics)?.key).toBe('1-2');
  });
  it('ignores nonsense', () => {
    expect(resolveTopic('?topic=9-9', '#%E0%A4%A', topics)).toBeUndefined();
  });
});

describe('storage and progress', () => {
  it('survives blocked or corrupt storage', () => {
    expect(readJson('x', broken)).toBeUndefined();
    expect(() => writeJson('x', 1, broken)).not.toThrow();
    expect(readJson('x', memory({ x: '{oops' }))).toBeUndefined();
    expect(doneTopics('s', memory({ [PROGRESS_KEY]: '"text"' }))).toEqual([]);
  });
  it('drops values of the wrong shape', () => {
    expect(parseProgress({ a: ['0-0', 5], b: 'no' })).toEqual({ a: ['0-0'] });
    expect(parseProgress([1])).toEqual({});
    expect(parseProgress(null)).toEqual({});
  });
  it('ticks and unticks a topic without duplicates', () => {
    const store = memory();
    setTopicDone('s', '0-1', true, store);
    setTopicDone('s', '0-1', true, store);
    expect(doneTopics('s', store)).toEqual(['0-1']);
    setTopicDone('s', '0-1', false, store);
    expect(doneTopics('s', store)).toEqual([]);
  });
  it('keeps old keys for prototype topics and gives new topics "n-" keys', () => {
    expect(progressKey({ id: 't-wacc', key: '2-1' })).toBe('2-1');
    expect(progressKey({ id: 't-paper-lbo' })).toBe('n-paper-lbo');
  });
});

describe('message builder', () => {
  it('writes the same sentences as the prototype', () => {
    expect(builderMessage('Corporate Finance', '', 'This week')).toBe(
      "Hi Amit, I'm an MBA student and I'd like 1:1 help with Corporate Finance. I need help this week.",
    );
    expect(builderMessage('Something else', '  WACC ', 'Ongoing mentoring')).toBe(
      "Hi Amit, I'm an MBA student and I'd like 1:1 help with an MBA subject (WACC). I'm looking for ongoing mentoring.",
    );
  });
});

describe('search', () => {
  const card = { area: 'fin', text: 'corporate finance wacc' };
  it('filters by area and text together', () => {
    expect(matchesFilter(card, 'all', ' WACC ')).toBe(true);
    expect(matchesFilter(card, 'fin', '')).toBe(true);
    expect(matchesFilter(card, 'acc', 'wacc')).toBe(false);
    expect(matchesFilter(card, 'all', 'poetry')).toBe(false);
  });
});

describe('calculators', () => {
  const base = { variableCost: 40, outsidePrice: 70, buyerPrice: 65 };
  it('transfer pricing, running full: no deal', () => {
    const r = transferPricing({ ...base, spareCapacity: false });
    expect([r.minimum, r.maximum, r.tone]).toEqual([70, 65, 'bad']);
  });
  it('transfer pricing, spare capacity: deal', () => {
    const r = transferPricing({ ...base, spareCapacity: true });
    expect([r.minimum, r.tone]).toEqual([40, 'good']);
    expect(r.verdict).toContain('the company gains 25 per unit');
  });
  const roi = (projectIncome: number, projectCapital: number, divisionIncome = 300) =>
    roiVsRi(
      {
        divisionIncome,
        divisionCapital: ROI_DEFAULTS.dCap,
        projectIncome,
        projectCapital,
        hurdle: 0.12,
      },
      'en-US',
    );
  it('shows the classic goal conflict with the default figures', () => {
    const r = roi(90, 600);
    expect(r.outputs).toEqual({
      roiOut: '20.0% → 18.6%',
      riOut: '120 → 138',
      projRoi: '15.0%',
      projRi: '18',
    });
    expect(r.tone).toBe('warn');
  });
  it('covers the other three verdicts', () => {
    expect(roi(180, 600).tone).toBe('good');
    expect(roi(30, 600).verdict).toContain('both say reject');
    expect(roi(60, 600, 30).verdict).toContain('Goal conflict the other way');
  });
  it('shows a dash instead of Infinity', () => {
    expect(roi(10, 0).outputs.projRoi).toBe('–');
  });
});

describe('configuration', () => {
  it('has safe defaults', () => {
    expect(parseSiteConfig({})).toEqual({
      siteUrl: 'https://example.com',
      whatsappNumber: '',
      linkedinUrl: '',
    });
  });
  it.each([
    [{ PUBLIC_WHATSAPP_NUMBER: '+65 9123' }],
    [{ PUBLIC_LINKEDIN_URL: 'https://evil.example/in/x' }],
    [{ PUBLIC_LINKEDIN_URL: 'javascript:alert(1)' }],
    [{ PUBLIC_SITE_URL: 'http://insecure.example' }],
  ])('rejects %o', (env) => expect(() => parseSiteConfig(env)).toThrow());
  it('normalises the base path', () => {
    expect(['', '/', 'm4u', '/m4u/'].map(normalizeBase)).toEqual(['/', '/', '/m4u/', '/m4u/']);
    expect(withBase('/policies/', '/m4u')).toBe('/m4u/policies/');
    expect(withBase('/', '/')).toBe('/');
  });
});

describe('build helpers', () => {
  it('wraps words for preview images', () => {
    expect(wrapWords('one two three', 7)).toEqual(['one two', 'three']);
    expect(wrapWords('', 7)).toEqual([]);
  });
  it('rejects a file that is not WOFF', () => {
    expect(() => woffToSfnt(Buffer.from('nope-not-a-font'))).toThrow('Not a WOFF');
  });
});

describe('deploy configs share one set of security headers', () => {
  const rules = parseHeaders(readFileSync('deploy/_headers', 'utf8'));
  const headers = headersFor(rules, '/') as Record<string, string>;
  const csp =
    "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

  it('has the strict policy', () => {
    expect(headers['Content-Security-Policy']).toBe(csp);
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
    expect(Object.keys(headers)).toEqual(
      expect.arrayContaining(['Strict-Transport-Security', 'Permissions-Policy']),
    );
    expect(headersFor(rules, '/_astro/a.css')).toHaveProperty('Cache-Control');
    expect(headersFor(rules, '/')).not.toHaveProperty('Cache-Control');
  });

  it.each([
    'deploy/vercel.json',
    'deploy/staticwebapp.config.json',
    'deploy/firebase.json',
    'deploy/nginx.conf',
    'deploy/aws-cloudfront-headers.md',
  ])('%s repeats every header value exactly', (file) => {
    const content = readFileSync(file, 'utf8');
    for (const [name, value] of Object.entries(headers)) {
      expect(content, name).toContain(name);
      expect(content, `${name} value`).toContain(value);
    }
  });
});
