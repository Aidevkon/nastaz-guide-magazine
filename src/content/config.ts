import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';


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

/**
 * Guides JSON (Content Model A) — the editorial JSON produced by the
 * knowledge-base harness (schema v3.8) is the single source of truth for
 * published guides. The optional `publish` block carries the Astro-facing
 * fields (cover, order, category, vibeCheck, downloadable, editorsClosing).
 * Markdown guides remain only for unpublished drafts until converted.
 */
const guidesJsonCollection = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/guides-json' }),
  schema: z.object({
    guide_slug: z.string(),
    issue: z.string(),
    locale: z.string().default('el'),
    meta: z.object({
      kicker: z.string(),
      title: z.string(),
      subtitle: z.string(),
      seo_description: z.string(),
    }),
    opening: z.object({
      time_and_place: z.string(),
      scene: z.string(),
      art_direction_note: z.string().optional(),
    }),
    journey_chapters: z.array(
      z.object({
        chapter_number: z.number(),
        time_and_place: z.string(),
        heading: z.string(),
        body: z.string(),
        art_direction_note: z.string().optional(),
        pull_quote: z.string().optional(),
      })
    ),
    table_pause: z.object({
      time_and_place: z.string(),
      narrative: z.string(),
      taste_or_warmth: z.string().optional(),
    }),
    closing: z.object({
      time_and_place: z.string(),
      hook: z.string(),
    }),
    field_notes_sidebar: z
      .array(
        z.object({
          category: z.string(),
          label: z.string(),
          practical_tip: z.string(),
        })
      )
      .default([]),
    pop_products: z
      .array(
        z.object({
          id: z.string(),
          name: z.string(),
          status: z.string(),
          region_label: z.string(),
        })
      )
      .default([]),
    fact_citations: z
      .array(
        z.object({
          id: z.string(),
          source_file: z.string(),
          claim: z.string(),
        })
      )
      .default([]),
    venue_refs: z
      .array(
        z.object({
          time: z.string().optional(),
          type: z.string(),
          name: z.string(),
          note: z.string(),
          /** Editorial line for the issue index (ADR-005).
           *  Must NOT carry opening hours, prices or phone numbers — those
           *  belong to the microsite. Used only by the issue-level index. */
          index_note: z.string().optional(),
          linked_venue_slug: z.string().nullish(),
        })
      )
      .default([]),
    recipe: z
      .object({
        title: z.string(),
        intro: z.string(),
        serves: z.number(),
        ingredients: z.array(z.object({ name: z.string(), quantity: z.string() })),
        method_summary: z.string(),
      })
      .optional(),
    publish: z.object({
      category: z.string().default('Χωριά'),
      author: z.string().default('Nastaz Guide Editorial'),
      readTime: z.string().default('5 λεπτά'),
      notes: z.string().optional(),
      distance: z.string().optional(),
      driveTime: z.string().optional(),
      coverImage: z.string(),
      featured: z.boolean().default(false),
      order: z.number().int().positive(),
      draft: z.boolean().default(false),
      vibeCheck: z
        .object({
          bestSeason: z.string(),
          idealFor: z.array(z.string()),
          insiderWarning: z.string(),
        })
        .optional(),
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
  }),
});

/**
 * Villages — the CURATION layer (ADR-005).
 * A village is a place, not a chapter: it outlives the issue that introduced it.
 * Entries carry no clock, no hours, no prices — those live in the venue JSON
 * and render on the microsite. `chapter_ref: null` means "curated, not narrated".
 */
const villagesCollection = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/villages' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    region: z.string(),
    /** Provenance tag only — the village is not owned by the issue. */
    issue: z.string().optional(),
    chapter_slug: z.string(),
    chapter_label: z.string(),
    entries: z
      .array(
        z.object({
          id: z.string(),
          category: z.string(),
          name: z.string(),
          /** One human-written line. No hours, prices, phones, ratings. */
          note: z.string(),
          /** null = indexed but not narrated in the chapter. */
          chapter_ref: z.string().nullable().default(null),
          linked_venue_slug: z.string().nullable().default(null),
          /**
           * Optional coordinates for a landmark or a place with no microsite.
           * When present and there is no linked venue, the row carries a
           * «Στον χάρτη» link instead — the other half of the locked CTA rule.
           */
          coordinates: z
            .object({ lat: z.number(), lng: z.number() })
            .nullable()
            .default(null),
          /** Provenance tag into arkadia_kb. Never rendered. */
          fact_id: z.string().nullable().default(null),
          /**
           * Optional editorial lift. Absent = keep the array position.
           * Order belongs to the editor (ADR-005 P4), never to a category sort.
           */
          order: z.number().nullable().default(null),
        }),
      )
      .default([]),
  }),
});

export const collections = {
  issues: issuesCollection,
  guides: guidesCollection,
  guidesJson: guidesJsonCollection,
  venues: venuesCollection,
  villages: villagesCollection,
};
