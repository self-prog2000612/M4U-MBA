import { describe, expect, it } from 'vitest';
import { loadPrototype } from '../../scripts/lib/prototype.mjs';
import { integrityErrors } from '../../src/lib/integrity';
import { subjectSchema } from '../../src/lib/schemas';
import { SHOWCASE } from '../../src/lib/showcase';
import { slugify } from '../../src/lib/slug';
import { guideBody, guideFiles, guides, subjectFiles, subjects } from './content-files';

const prototype = loadPrototype();

/** Reduces HTML or Markdown to its words, so the two forms of a guide can be compared. */
const words = (source: string) =>
  source
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/^(#+|-|\d+\.)\s+/gm, '')
    .replace(/\*/g, '')
    .replace(/\s+/g, '');

describe('content matches the prototype', () => {
  const list = subjects();
  const topics = list.flatMap((s) => s.stages.flatMap((st) => st.topics));

  it('has 24 subjects, 210 topics and 10 guides', () => {
    expect(list).toHaveLength(24);
    expect(topics).toHaveLength(210);
    expect(guides()).toHaveLength(10);
  });

  it('keeps every subject, stage, topic and concept exactly', () => {
    const migrated = list.map((s) => ({
      k: s.area,
      n: s.name,
      ty: s.type,
      hot: s.mostRequested,
      o: s.overview,
      st: s.stages.map((st) => [
        st.name,
        st.topics.map((t) => [t.name, t.concept, t.visual ?? null, t.guide ?? null]),
      ]),
    }));
    const original = prototype.SUBJECTS.map((s) => ({
      k: s.k,
      n: s.n,
      ty: s.ty,
      hot: Boolean(s.hot),
      o: s.o,
      st: s.st.map(([name, items]) => [
        name,
        items.map(([n, c, v, g]) => [n, c, v ?? null, g ?? null]),
      ]),
    }));
    expect(migrated).toEqual(original);
  });

  it('keeps every guide title, description, link and word', () => {
    expect(guides().map((g) => g.slug)).toEqual(Object.keys(prototype.GUIDES));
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

describe('content rules', () => {
  it('names each file after its slug', () => {
    for (const { file, raw } of subjectFiles)
      expect(file).toBe(`${(raw as { slug: string }).slug}.json`);
    for (const { file, front } of guideFiles)
      expect(file).toBe(`${(front as { slug: string }).slug}.md`);
  });

  it('derives subject slugs and topic ids from names', () => {
    for (const s of subjects()) {
      expect(s.slug).toBe(slugify(s.name));
      for (const t of s.stages.flatMap((st) => st.topics))
        expect(t.id).toBe(`t-${slugify(t.name)}`);
    }
  });

  it('has no broken references or duplicates', () => {
    expect(integrityErrors(subjects(), guides())).toEqual([]);
  });

  it('reports broken references and duplicates', () => {
    const [first] = subjects();
    const [guide] = guides();
    const errors = integrityErrors([first!, first!], [{ ...guide!, subject: 'nowhere' }]);
    expect(errors.join('\n')).toMatch(/duplicate subject slug/);
    expect(errors.join('\n')).toMatch(/duplicate subject name/);
    expect(errors.join('\n')).toMatch(/missing subject "nowhere"/);
    expect(errors.join('\n')).toMatch(/missing guide/);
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
