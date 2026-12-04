import { defineCollection, z } from 'astro:content';

const issueCollection = defineCollection({
  type: 'content',
  schema: z.object({
    number: z.number().int().positive(),
    region: z.string(),
    subtitle: z.string(),
    coverImage: z.string(),
    publishDate: z.coerce.date(),
    summary: z.string(),
  }),
});

const guidesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    issue: z.string(),
    title: z.string(),
    subtitle: z.string(),
    category: z.enum(['Χωριά', 'Πεζοπορία', 'Γαστρονομία', 'Πολιτισμός']),
    author: z.string(),
    readTime: z.string(),
    bestSeason: z.string(),
    idealFor: z.array(z.string()),
    coverImage: z.string(),
    featured: z.boolean().default(false),
    order: z.number().int().positive(),
    spots: z
      .array(
        z.object({
          name: z.string(),
          category: z.string(),
          lat: z.number(),
          lng: z.number(),
          note: z.string(),
          venueSlug: z.string().optional(),
        })
      )
      .default([]),
  }),
});

export const collections = {
  issues: issueCollection,
  guides: guidesCollection,
};
