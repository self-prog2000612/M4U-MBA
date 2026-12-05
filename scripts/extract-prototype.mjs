// One-off migration: writes src/content/** from the prototype. Safe to re-run.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { loadPrototype } from './lib/prototype.mjs';
import { guideToMarkdown } from './lib/guide-markdown.mjs';

const { SUBJECTS, GUIDES, slug } = loadPrototype();

for (const dir of ['src/content/subjects', 'src/content/guides']) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

SUBJECTS.forEach((s, index) => {
  const subject = {
    slug: s.slug,
    order: index + 1,
    name: s.n,
    area: s.k,
    type: s.ty,
    mostRequested: Boolean(s.hot),
    overview: s.o,
    stages: s.st.map(([name, topics]) => ({
      name,
      topics: topics.map(([topicName, concept, visual, guide]) => ({
        id: `t-${slug(topicName)}`,
        name: topicName,
        concept,
        ...(visual ? { visual } : {}),
        ...(guide ? { guide } : {}),
      })),
    })),
  };
  writeFileSync(`src/content/subjects/${s.slug}.json`, `${JSON.stringify(subject, null, 2)}\n`);
});

const CALCULATORS = { tp: 'transfer-pricing', roi: 'roi-ri' };
Object.entries(GUIDES).forEach(([id, g], index) => {
  const front = [
    `slug: ${id}`,
    `order: ${index + 1}`,
    `subject: ${g.s}`,
    `title: ${JSON.stringify(g.t)}`,
    `description: ${JSON.stringify(g.d)}`,
    ...(g.v ? [`visual: ${g.v}`] : []),
    ...(g.calc ? [`calculator: ${CALCULATORS[g.calc]}`] : []),
  ].join('\n');
  writeFileSync(
    `src/content/guides/${id}.md`,
    `---\n${front}\n---\n\n${guideToMarkdown(g.html)}\n`,
  );
});

console.log(`Wrote ${SUBJECTS.length} subjects and ${Object.keys(GUIDES).length} guides.`);
