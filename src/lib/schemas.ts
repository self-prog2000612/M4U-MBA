/** Shape of the content files. Used by Astro's content collections and by the unit tests. */
import { z } from 'astro/zod';
import { AREA_KEYS } from './areas';
import { VIZ_KEYS } from './viz';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be a lower-case slug');
const text = z.string().trim().min(1);
const visual = z.enum(VIZ_KEYS);

export const topicSchema = z.strictObject({
  id: z.string().regex(/^t-[a-z0-9]+(-[a-z0-9]+)*$/, 'topic ids look like "t-some-topic"'),
  name: text,
  /**
   * Progress key of a topic that existed before the v2 syllabus: its old "<stage>-<index>"
   * position, so ticks students already saved still count. Newer topics use "n-<topic>"; a
   * renamed newer topic stores its old "n-<topic>" key here for the same reason.
   */
  key: z
    .string()
    .regex(/^(\d+-\d+|n-[a-z0-9]+(-[a-z0-9]+)*)$/)
    .optional(),
  concept: z.string().trim().min(20),
  /** Extra words students may search for that are not in the topic's name. */
  aliases: text.optional(),
  visual: visual.optional(),
  guide: slug.optional(),
  article: slug.optional(),
});

export const stageSchema = z.strictObject({
  name: text,
  topics: z.array(topicSchema).min(1),
});

const unique = (values: string[]) => new Set(values).size === values.length;

export const subjectSchema = z
  .strictObject({
    slug,
    order: z.number().int().positive(),
    name: text,
    area: z.enum(AREA_KEYS),
    type: z.enum(['Core', 'Elective', 'Core / Elective', 'Recruiting']),
    mostRequested: z.boolean(),
    overview: text,
    /** Placeholder of the topic search box, e.g. "Search topics, e.g. npv, wacc, beta". */
    searchHint: text,
    stages: z.array(stageSchema).min(1),
  })
  .refine((s) => unique(s.stages.flatMap((st) => st.topics.map((t) => t.name))), {
    message: 'topic names must be unique within a subject',
  })
  .refine((s) => unique(s.stages.flatMap((st) => st.topics.map((t) => t.id))), {
    message: 'topic ids must be unique within a subject',
  })
  .refine((s) => unique(s.stages.flatMap((st) => st.topics.flatMap((t) => t.key ?? []))), {
    message: 'topic keys must be unique within a subject',
  });

export const guideSchema = z.strictObject({
  slug,
  order: z.number().int().positive(),
  subject: slug,
  title: text,
  description: text,
  visual: visual.optional(),
  calculator: z.enum(['transfer-pricing', 'roi-ri']).optional(),
});

export type Subject = z.infer<typeof subjectSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type Guide = z.infer<typeof guideSchema>;
