/** Rules that span several files, which a per-file schema cannot express. */
import { ARTICLES, type Article } from './articles';
import type { Guide, Subject } from './schemas';

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

export function integrityErrors(
  subjects: Subject[],
  guides: Guide[],
  articles: readonly Article[] = ARTICLES,
): string[] {
  const errors: string[] = [];
  const subjectSlugs = new Set(subjects.map((s) => s.slug));
  const guideSlugs = new Set(guides.map((g) => g.slug));

  for (const d of duplicates(subjects.map((s) => s.slug)))
    errors.push(`duplicate subject slug "${d}"`);
  for (const d of duplicates(subjects.map((s) => s.name)))
    errors.push(`duplicate subject name "${d}"`);
  for (const d of duplicates(guides.map((g) => g.slug))) errors.push(`duplicate guide slug "${d}"`);

  for (const subject of subjects) {
    for (const topic of subject.stages.flatMap((s) => s.topics)) {
      if (topic.article && !articles.some((a) => a.slug === topic.article)) {
        errors.push(
          `${subject.slug}: topic "${topic.name}" points to missing article "${topic.article}"`,
        );
      }
      if (topic.guide && !guideSlugs.has(topic.guide)) {
        errors.push(
          `${subject.slug}: topic "${topic.name}" points to missing guide "${topic.guide}"`,
        );
      }
    }
  }
  for (const guide of guides) {
    if (!subjectSlugs.has(guide.subject)) {
      errors.push(`guide ${guide.slug} points to missing subject "${guide.subject}"`);
    }
  }
  for (const d of duplicates(articles.map((a) => a.slug)))
    errors.push(`duplicate article slug "${d}"`);
  for (const d of duplicates(articles.flatMap((a) => (a.replaces ? [a.replaces] : []))))
    errors.push(`two articles replace guide "${d}"`);
  for (const article of articles) {
    // The old address forwards to the article, so the guide itself must be gone.
    if (article.replaces && guideSlugs.has(article.replaces)) {
      errors.push(
        `article ${article.slug} replaces guide "${article.replaces}", which still exists`,
      );
    }
  }
  for (const article of articles) {
    const subject = subjects.find((s) => s.slug === article.subject);
    const topic = subject?.stages.flatMap((s) => s.topics).find((t) => t.id === article.topic);
    if (topic?.article !== article.slug) {
      errors.push(`article ${article.slug} is not linked from topic "${article.topic}"`);
    }
  }
  return errors;
}
