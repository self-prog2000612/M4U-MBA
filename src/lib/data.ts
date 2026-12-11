/** The single place pages read content from. Throws, and so fails the build, on bad references. */
import { getCollection, type CollectionEntry } from 'astro:content';
import { integrityErrors } from './integrity';
import type { Subject } from './schemas';

export type GuideEntry = CollectionEntry<'guides'>;

export async function loadContent() {
  const subjects = (await getCollection('subjects'))
    .map((e) => e.data)
    .sort((a, b) => a.order - b.order);
  const guides = (await getCollection('guides')).sort((a, b) => a.data.order - b.data.order);

  const errors = integrityErrors(
    subjects,
    guides.map((g) => g.data),
  );
  if (errors.length) throw new Error(`Content errors:\n- ${errors.join('\n- ')}`);

  return { subjects, guides };
}

export const allTopics = (subject: Subject) => subject.stages.flatMap((s) => s.topics);
export const articleCount = (subject: Subject) =>
  allTopics(subject).filter((t) => t.article).length;

export const searchText = (s: Subject) =>
  [
    s.name,
    s.overview,
    ...s.stages.map((st) => `${st.name} ${st.topics.map((t) => t.name).join(' ')}`),
  ]
    .join(' ')
    .toLowerCase();
