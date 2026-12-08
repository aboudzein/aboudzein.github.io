import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    series: z
      .object({
        name: z.string(),
        part: z.number().int().positive(),
      })
      .optional(),
  }),
});

// Obsidian writes an empty property as `key:` (null). Treat that the same as leaving the key out.
const optional = <T extends z.ZodType>(schema: T) => z.preprocess((v) => (v === null || v === '' ? undefined : v), schema.optional());
const list = z.preprocess((v) => v ?? [], z.array(z.string()));

/** `saturation-curve`, `[[saturation-curve]]` and `[[saturation-curve|Saturation Curve]]` all mean the same note. */
const noteSlug = z.string().transform((s) => s.replace(/^\[\[|\]\]$/g, '').split('|')[0].replace(/\.mdx?$/, '').trim());

// Evergreen concept notes. Files starting with `_` (the template) are not notes.
const math = defineCollection({
  loader: glob({ base: './src/content/math', pattern: ['**/*.{md,mdx}', '!**/_*'] }),
  schema: z.object({
    title: z.string(),
    arabicTitle: optional(z.string()),
    alsoKnownAs: list,
    summary: z.string().max(200),
    formula: optional(z.string()),
    category: z.string(),
    tags: list,
    date: z.coerce.date(),
    updated: optional(z.coerce.date()),
    related: z.preprocess((v) => v ?? [], z.array(noteSlug)),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, math };
