import { describe, expect, it } from 'vitest';
import { loadPrototype } from '../../scripts/lib/prototype.mjs';
import { loadV2, loadV2Article, PLACEHOLDER, scriptAliases } from '../../scripts/lib/v2-design.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { ARTICLES, GUIDE_REDIRECTS } from '../../src/lib/articles';
import { progressKey } from '../../src/lib/progress';
import { integrityErrors } from '../../src/lib/integrity';
import { subjectSchema, type Guide } from '../../src/lib/schemas';
import { SHOWCASE } from '../../src/lib/showcase';
import { slugify } from '../../src/lib/slug';
import { guideBody, guideFiles, guides, subjectFiles, subjects } from './content-files';

const prototype = loadPrototype();
/** "subject/topic id" → article written in the article phase (all but the design's own). */
const WRITTEN = new Map(
  ARTICLES.filter((a) => a.slug !== 'activity-based-costing').map((a) => [
    `${a.subject}/${a.topic}`,
    a.slug,
  ]),
);
const v2 = loadV2();

/** Subjects whose Free guide links were replaced by articles (article phase, step 1). */
const NO_GUIDE_LINKS = new Set([
  'managerial-and-cost-accounting',
  'corporate-finance',
  'business-statistics',
]);
/** A made-up guide for the integrity checks, now that no real guide is linked. */
const SAMPLE_GUIDE: Guide = {
  slug: 'sample-guide',
  order: 1,
  subject: 'managerial-and-cost-accounting',
  title: 'Sample guide',
  description: 'A made-up guide used only by the integrity tests',
};
const guideOf = (subject: string, guide: string | undefined) =>
  NO_GUIDE_LINKS.has(subject) ? null : (guide ?? null);

/**
 * Financial Accounting follows the developer's three-stage roadmap (D71), not the v2 design.
 * Every v2 topic is still there; six were renamed and keep their saved progress.
 */
const FA = 'financial-accounting';
const FA_ROADMAP: [string, string[]][] = [
  [
    'Introduction to Financial Accounting',
    [
      'Accounting information',
      'Accounting equation',
      'The balance sheet',
      'Debits, credits and T-accounts',
      'The income statement',
      'Stockholders’ equity statement',
      'Key accounting principles and accruals',
      'How the financial statements link',
    ],
  ],
  [
    'Accounting Management & Operating Activities',
    [
      'Revenue recognition',
      'Receivables and bad debts',
      'Inventory methods',
      'Long-lived assets and depreciation',
      'Asset impairment',
      'Goodwill and intangibles',
      'Business acquisitions and investments in other companies',
      'Provisions and contingencies',
      'Leases',
      'Bonds and long-term debt',
      'Deferred tax',
      'Stock-based compensation',
    ],
  ],
  [
    'Evaluating Operating Performance and Cash Flows',
    [
      'Cash flow statement',
      'Analyzing the cash flow statement',
      'Return on Invested Capital (ROIC) and its components',
      'Ratio analysis and DuPont',
      'Liquidity and solvency ratios',
      'Earnings quality',
    ],
  ],
];
/** v2 topic → its new name, for the six renamed topics. */
const FA_RENAMED: Record<string, string> = {
  'What financial statements are for': 'Accounting information',
  'Shareholders’ equity': 'Stockholders’ equity statement',
  Accruals: 'Key accounting principles and accruals',
  'How the three statements link': 'How the financial statements link',
  Depreciation: 'Long-lived assets and depreciation',
  'Investments in other companies': 'Business acquisitions and investments in other companies',
};

/** Reduces HTML or Markdown to its words, so the two forms of a guide can be compared. */
const words = (source: string) =>
  source
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/^(#+|-|\d+\.)\s+/gm, '')
    .replace(/\*/g, '')
    .replace(/\s+/g, '');

describe('subjects match the v2 design', () => {
  const list = subjects();
  const topics = list.flatMap((s) => s.stages.flatMap((st) => st.topics));
  const extraAliases = scriptAliases();

  it('has 24 subjects, 519 topics, no guides and 66 articles', () => {
    expect(list).toHaveLength(24);
    expect(topics).toHaveLength(519);
    expect(guides()).toHaveLength(0);
    expect(ARTICLES).toHaveLength(66);
    expect(topics.filter((t) => t.article)).toHaveLength(66);
  });

  it('keeps every subject, stage, topic, concept, key, alias and link of the design', () => {
    for (const s of list.filter((x) => x.slug !== FA)) {
      const design = v2[s.slug]!;
      expect(design, s.slug).toBeDefined();
      const ours = {
        area: s.area,
        name: s.name,
        overview: s.overview,
        searchHint: s.searchHint,
        stages: s.stages.map((st) => [
          st.name,
          st.topics.map((t) => [
            t.id,
            t.name,
            progressKey(t),
            t.concept,
            t.aliases ?? '',
            t.guide ?? null,
            t.article ? `${t.article}` : null,
          ]),
        ]),
      };
      const theirs = {
        area: design.area,
        name: design.name,
        overview: design.overview,
        searchHint: design.searchHint,
        stages: design.stages.map((st) => [
          st.name,
          st.topics.map((t) => [
            t.id,
            t.name,
            t.key,
            t.concept,
            [t.aliases, extraAliases[t.id.slice(2)]].filter(Boolean).join(' '),
            guideOf(s.slug, t.guide),
            // The design has one article; the rest were written in the article phase.
            t.article === 'article.html'
              ? 'activity-based-costing'
              : (t.article ?? WRITTEN.get(`${s.slug}/${t.id}`) ?? null),
          ]),
        ]),
      };
      expect(ours, s.slug).toEqual(theirs);
    }
  });

  it("shows the design's visual on each topic, keeping the current one where it says so", () => {
    for (const s of list.filter((x) => x.slug !== FA)) {
      const designTopics = v2[s.slug]!.stages.flatMap((st) => st.topics);
      const ours = s.stages.flatMap((st) => st.topics);
      ours.forEach((t, i) => {
        const wanted = designTopics[i]!.visual;
        if (wanted === PLACEHOLDER) expect(t.visual, t.id).toBeTruthy();
        else expect(t.visual, t.id).toBe(wanted);
      });
    }
  });

  it('keeps every prototype topic, with its name, guide and old progress key', () => {
    for (const original of prototype.SUBJECTS) {
      const subject = list.find((s) => s.name === original.n)!;
      const now = new Map(subject.stages.flatMap((st) => st.topics).map((t) => [t.name, t]));
      original.st.forEach(([, items], si) =>
        items.forEach(([name, , visual, guide], ti) => {
          const topic = now.get(name) ?? now.get(FA_RENAMED[name] ?? '');
          expect(topic, `${original.n}: ${name}`).toBeDefined();
          expect(progressKey(topic!)).toBe(`${si}-${ti}`);
          expect(topic!.guide ?? null).toBe(guideOf(subject.slug, guide));
          // Placeholder visuals keep the prototype's drawing; only two subjects were redrawn.
          if (!['acc'].includes(subject.area) && visual) expect(topic!.visual).toBe(visual);
        }),
      );
    }
  });

  it('gives new topics an "n-" progress key and no stored key', () => {
    const old = new Set(
      prototype.SUBJECTS.flatMap((s) =>
        s.st.flatMap(([, items]) => items.map((i) => `${s.n}|${i[0]}`)),
      ),
    );
    const renamed = new Set(Object.values(FA_RENAMED));
    for (const s of list)
      for (const t of s.stages.flatMap((st) => st.topics))
        if (!old.has(`${s.name}|${t.name}`) && !renamed.has(t.name)) {
          expect(t.key, t.id).toBeUndefined();
          expect(progressKey(t)).toBe(`n-${t.id.slice(2)}`);
        }
  });

  it('builds the article from the design', () => {
    const design = loadV2Article();
    const article = ARTICLES.find((a) => a.slug === 'activity-based-costing');
    expect(article!.title).toBe(design.title);
    expect(article!.description).toBe(design.lede);
    // Article phase: six numbered sections, "Common mistakes" last.
    expect(article!.toc.map((e) => [...e])).toEqual([
      ...design.toc.slice(0, 4),
      ['key-takeaways', '5. Key takeaways'],
      ['common-mistakes', '6. Common mistakes'],
    ]);
    expect(design.html).toContain(`content="${article!.summary}"`);
  });
});

describe('financial accounting follows the three-stage roadmap', () => {
  const subject = subjects().find((x) => x.slug === FA)!;
  const design = v2[FA]!;
  const ours = subject.stages.flatMap((st) => st.topics);
  const theirs = design.stages.flatMap((st) => st.topics);

  it('has exactly the stages and topics of the roadmap, in order', () => {
    expect(subject.stages.map((st) => [st.name, st.topics.map((t) => t.name)])).toEqual(FA_ROADMAP);
    for (const t of ours) expect(t.id).toBe(`t-${slugify(t.name)}`);
  });

  it('keeps every v2 topic, with its progress key, drawing, article and (unless renamed) its words', () => {
    for (const old of theirs) {
      const name = FA_RENAMED[old.name] ?? old.name;
      const t = ours.find((x) => x.name === name)!;
      expect(t, old.name).toBeDefined();
      expect(progressKey(t), name).toBe(old.key);
      expect(t.visual, name).toBe(old.visual === PLACEHOLDER ? t.visual : old.visual);
      expect(t.article ?? null, name).toBe(WRITTEN.get(`${FA}/${t.id}`) ?? null);
      if (!FA_RENAMED[old.name]) {
        expect(t.concept, name).toBe(old.concept);
        expect(t.aliases ?? '', name).toBe(old.aliases ?? '');
      }
    }
    // Only the two new topics are not in the design.
    const known = new Set(theirs.map((t) => FA_RENAMED[t.name] ?? t.name));
    expect(ours.filter((t) => !known.has(t.name)).map((t) => t.name)).toEqual([
      'Analyzing the cash flow statement',
      'Return on Invested Capital (ROIC) and its components',
    ]);
  });

  it('teaches in US dollars and international terms', () => {
    for (const t of ours) expect(t.concept, t.name).not.toMatch(/₹|lakh|crore|Ind AS/);
  });
});

describe('guides and showcase match the prototype', () => {
  it('replaces all ten guides with articles, which take over their addresses', () => {
    const kept = new Set(guides().map((g) => g.slug));
    const replaced = Object.keys(prototype.GUIDES).filter((slug) => !kept.has(slug));
    expect(replaced.sort()).toEqual([...GUIDE_REDIRECTS.keys()].sort());
    expect(replaced).toHaveLength(10);
    for (const slug of replaced) {
      const article = GUIDE_REDIRECTS.get(slug)!;
      expect(article.subject).toBe(prototype.GUIDES[slug]!.s);
    }
  });

  it('keeps every remaining guide title, description, link and word', () => {
    expect(guides().map((g) => g.slug)).toEqual(
      Object.keys(prototype.GUIDES).filter((slug) => !GUIDE_REDIRECTS.has(slug)),
    );
    for (const guide of guides()) {
      const original = prototype.GUIDES[guide.slug]!;
      expect(guide.title).toBe(original.t);
      expect(guide.description).toBe(original.d);
      expect(guide.subject).toBe(original.s);
      expect(guide.visual ?? null).toBe(original.v ?? null);
      expect(words(guideBody(guide.slug))).toBe(words(original.html));
    }
  });

  it('showcases the same five concepts', () => {
    expect(SHOWCASE.map((s) => [...s])).toEqual(prototype.SHOW.map((s) => [...s]));
  });
});

describe('articles', () => {
  const bodyOf = (slug: string) =>
    readFileSync(`src/components/articles/${slug}.astro`, 'utf8').replace(/\s+/g, ' ');

  it('has one body file per article, and no others', () => {
    const files = readdirSync('src/components/articles').map((f) => f.replace(/\.astro$/, ''));
    expect(files.sort()).toEqual(ARTICLES.map((a) => a.slug).sort());
  });

  it('follows the roadmap order within each subject', () => {
    for (const s of subjects()) {
      const order = s.stages.flatMap((st) => st.topics.map((t) => t.id));
      const positions = ARTICLES.filter((a) => a.subject === s.slug).map((a) =>
        order.indexOf(a.topic),
      );
      expect(positions, s.slug).toEqual([...positions].sort((a, b) => a - b));
    }
  });

  for (const article of ARTICLES) {
    it(`${article.slug}: six sections in order, each heading matching the contents`, () => {
      expect(article.toc.map(([id]) => id)).toEqual([
        'definition',
        'example',
        'numerical-example',
        'real-company',
        'key-takeaways',
        'common-mistakes',
      ]);
      const body = bodyOf(article.slug);
      // Wide-design headings carry a number chip and an attribute or two: compare their text.
      const headings = [
        ...body.matchAll(
          /<h2(?= )[^>]* id="([^"]+)"[^>]*>(.*?)<\/h2>|<h2 id="([^"]+)">(.*?)<\/h2>/g,
        ),
      ].map((m) => [
        m[1] ?? m[3],
        (m[2] ?? m[4])!
          .replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ')
          .trim(),
      ]);
      const extra = article.wide?.extra ?? [];
      expect(headings.map(([id]) => id)).toEqual([...article.toc, ...extra].map(([id]) => id));
      headings.splice(article.toc.length);
      headings.forEach(([, text], i) => expect(text).toMatch(new RegExp(`^${i + 1}\\. `)));
      // The real-company heading names the same company as the contents.
      expect(headings[3]![1]).toContain(article.toc[3]![1].replace(/^4\. Real company: /, ''));
      // Shows the topic's own visual first (if it has one), and cites at least one source.
      const topic = subjects()
        .find((s) => s.slug === article.subject)!
        .stages.flatMap((st) => st.topics)
        .find((t) => t.id === article.topic)!;
      // ABC keeps the design's own article drawing; the others open with the topic's visual.
      // Wide-design articles open with their own interactives instead.
      const visual = article.slug === 'activity-based-costing' ? 'abc-flow' : topic.visual;
      if (article.wide) expect(body).not.toContain('<Viz');
      else if (visual) expect(body).toMatch(new RegExp(`^---.*---\\s*<Viz name="${visual}"`));
      else expect(body).not.toContain('<Viz');
      expect(body).toMatch(/Sources?:\{' '\} <a class="textlink" href="https:/);
      // Made-up teaching examples say so.
      expect(body).toMatch(/made-up/i);
    });
  }
});

describe('content rules', () => {
  it('names each file after its slug', () => {
    for (const { file, raw } of subjectFiles)
      expect(file).toBe(`${(raw as { slug: string }).slug}.json`);
    for (const { file, front } of guideFiles)
      expect(file).toBe(`${(front as { slug: string }).slug}.md`);
  });

  it('derives subject slugs, and the ids of prototype topics, from names', () => {
    // Topics added in v2 keep the design's ids, which are short stable anchors
    // (e.g. "t-paper-lbo" for "The paper LBO"); the schema checks their format.
    for (const s of subjects()) {
      expect(s.slug).toBe(slugify(s.name));
      for (const t of s.stages.flatMap((st) => st.topics))
        if (t.key) expect(t.id).toBe(`t-${slugify(t.name)}`);
    }
  });

  it('has no broken references or duplicates', () => {
    expect(integrityErrors(subjects(), guides())).toEqual([]);
  });

  it('reports broken references and duplicates', () => {
    // No subject links a free guide any more, so make one that links a guide that does not exist.
    const base = subjects()[0]!;
    const [stage] = base.stages;
    const first = {
      ...base,
      stages: [{ ...stage!, topics: [{ ...stage!.topics[0]!, guide: 'ghost' }] }],
    };
    const guide = { ...SAMPLE_GUIDE, slug: 'elsewhere', subject: 'nowhere' };
    const errors = integrityErrors([first, first], [guide]);
    expect(errors.join('\n')).toMatch(/duplicate subject slug/);
    expect(errors.join('\n')).toMatch(/duplicate subject name/);
    expect(errors.join('\n')).toMatch(/missing subject "nowhere"/);
    expect(errors.join('\n')).toMatch(/missing guide/);
  });

  it('reports articles that are missing or not linked', () => {
    const list = subjects();
    const orphan = { ...ARTICLES[0]!, slug: 'orphan' };
    const errors = integrityErrors(list, guides(), [orphan]).join('\n');
    expect(errors).toMatch(/missing article "activity-based-costing"/);
    expect(errors).toMatch(/article orphan is not linked/);
    const kept = { ...SAMPLE_GUIDE, subject: list[0]!.slug };
    const stale = { ...ARTICLES[0]!, replaces: kept.slug };
    expect(integrityErrors(list, [kept], [stale]).join('\n')).toMatch(/which still exists/);
  });

  it.each([
    ['a short concept', { concept: 'Too short' }],
    ['an unknown visual', { visual: 'hologram' }],
    ['a misspelled field', { concpet: 'typo' }],
  ])('rejects %s', (_label, change) => {
    const subject = structuredClone(subjects()[0]!);
    Object.assign(subject.stages[0]!.topics[0]!, change);
    expect(subjectSchema.safeParse(subject).success).toBe(false);
  });

  it('rejects duplicate topic names within a subject', () => {
    const subject = structuredClone(subjects()[0]!);
    subject.stages[0]!.topics.push({ ...subject.stages[0]!.topics[0]!, id: 't-other' });
    expect(subjectSchema.safeParse(subject).success).toBe(false);
  });
});
