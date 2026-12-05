import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { guideSchema, subjectSchema } from './lib/schemas';

export const collections = {
  subjects: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/subjects' }),
    schema: subjectSchema,
  }),
  guides: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/guides' }),
    schema: guideSchema,
  }),
};
