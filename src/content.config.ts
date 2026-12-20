import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const core = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  lang: z.enum(['es', 'en']),
  translationKey: z.string().min(1),
  draft: z.boolean().default(true),
  tags: z.array(z.string()).default([]),
  cover: z.string().optional(),
});

export const collections = {
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './content/blog' }),
    schema: core.extend({ date: z.coerce.date() }),
  }),
  cases: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './content/cases' }),
    schema: core.extend({ year: z.string(), tech: z.array(z.string()).default([]) }),
  }),
  pages: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './content/pages' }),
    schema: core,
  }),
};
