import { defineCollection, reference, z } from 'astro:content';


/**
 * Venues — a minimal registry that mirrors the venue microsites in site-pipeline.
 * Used as a Zod-validated reference target from guides. Not a source of truth.
 */
const venuesCollection = defineCollection({
  type: 'data',
  schema: z.object({
    slug: z.string(),
    displayName: z.string(),
    micrositeUrl: z.string().url(),
  }),
});

/**
 * Issues — the top-level editorial unit. One issue = one regional dedication.
 * Homepage shows exactly ONE issue cover (never a list of venues).
 */
const issuesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    number: z.number().int().positive(),
    region: z.string(),
    subtitle: z.string(),
    leadHook: z.string(),
    notes: z.string().optional(),
    coverImage: z.string(),
    publishDate: z.coerce.date(),
    summary: z.string(),
    /** Poetic distance shown under the editorial header (Hiren Parmar → Atmosphere only). */
    poeticDistance: z.string().optional(),
  }),
});

/**
 * Guides — editorial bodies inside an issue. Spots link out to venue microsites.
 * This is the active content unit. A venue never appears here as primary content.
 */
const guidesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    issue: z.string(),
    title: z.string(),
    subtitle: z.string(),
    /** Required for published guides, optional for drafts (empty draft = placeholder). */
    leadHook: z.string().optional(),
    notes: z.string().optional(),
    category: z.enum(['Χωριά', 'Πεζοπορία', 'Γαστρονομία', 'Πολιτισμός']),
    author: z.string(),
    readTime: z.string(),
    /** Roadtrip pills (Hiren Parmar → Atmosphere). Optional. */
    distance: z.string().optional(),
    driveTime: z.string().optional(),
    coverImage: z.string(),
    featured: z.boolean().default(false),
    order: z.number().int().positive(),
    draft: z.boolean().default(false),

    /** Required for published guides, optional for drafts. */
    vibeCheck: z
      .object({
        bestSeason: z.string(),
        idealFor: z.array(z.string()),
        insiderWarning: z.string(),
      })
      .optional(),

    curatedStops: z
      .array(
        z.object({
          name: z.string(),
          category: z.string(),
          note: z.string(),
          /** Zod-validated reference into the venues registry (optional). */
          linkedBusiness: reference('venues').optional(),
          /** Location for non-venue stops (nature, landmarks) — opens Google Maps. */
          coordinates: z
            .object({
              lat: z.number(),
              lng: z.number(),
            })
            .optional(),
        })
      )
      .default([]),

    downloadable: z
      .object({
        pdfPath: z.string(),
        teaserText: z.string(),
      })
      .optional(),

    editorsClosing: z
      .object({
        editorsChoice: z.string(),
        wineChoice: z.string().optional(),
      })
      .optional(),
  }),
});

export const collections = {
  issues: issuesCollection,
  guides: guidesCollection,
  venues: venuesCollection,
};
