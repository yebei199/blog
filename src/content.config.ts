import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  PAGE_PATTERN,
  POST_PATTERN,
  pageId,
  postId,
} from './lib/content-paths';

/** A post is a directory, posts/<category>/<slug>/index.md, with its images beside it. */
const posts = defineCollection({
  loader: glob({
    pattern: POST_PATTERN,
    base: '.',
    generateId: ({ entry }) => postId(entry),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      published: z.date(),
      updated: z.date().optional(),
      draft: z.boolean().default(false),
      description: z.string().default(''),
      image: image().optional(),
      tags: z.array(z.string()).default([]),
    }),
});

/** Standalone pages (about). A private page replaces the public page of the same name. */
const pages = defineCollection({
  loader: glob({
    pattern: PAGE_PATTERN,
    base: '.',
    generateId: ({ entry }) => pageId(entry),
  }),
  schema: z.object({ title: z.string() }),
});

export const collections = { posts, pages };
