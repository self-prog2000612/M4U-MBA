/** Rules that span several files, which a per-file schema cannot express. */
import type { Guide, Subject } from './schemas';

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
}

export function integrityErrors(subjects: Subject[], guides: Guide[]): string[] {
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
  return errors;
}
