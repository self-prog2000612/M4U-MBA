/** Reads the content files directly, so tests do not need an Astro build. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { guideSchema, subjectSchema } from '../../src/lib/schemas';

const read = (path: string) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');

export const subjectFiles = readdirSync('src/content/subjects').map((file) => ({
  file,
  raw: JSON.parse(read(join('src/content/subjects', file))) as unknown,
}));

// Every guide has been replaced by an article, so the folder may not exist.
const GUIDE_DIR = 'src/content/guides';
export const guideFiles = (existsSync(GUIDE_DIR) ? readdirSync(GUIDE_DIR) : []).map((file) => {
  const source = read(join('src/content/guides', file));
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  const front = Object.fromEntries(
    match[1]!.split('\n').map((line) => {
      const colon = line.indexOf(':');
      const value = line.slice(colon + 1).trim();
      const parsed: unknown = value.startsWith('"')
        ? JSON.parse(value)
        : /^\d+$/.test(value)
          ? Number(value)
          : value;
      return [line.slice(0, colon), parsed];
    }),
  );
  return { file, front: front as unknown, body: match[2]! };
});

export const subjects = () =>
  subjectFiles.map((s) => subjectSchema.parse(s.raw)).sort((a, b) => a.order - b.order);
export const guides = () =>
  guideFiles.map((g) => guideSchema.parse(g.front)).sort((a, b) => a.order - b.order);
export const guideBody = (slug: string) => guideFiles.find((g) => g.file === `${slug}.md`)!.body;
