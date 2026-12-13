/**
 * index-order.mjs — the ONE source of truth for how the Ευρετήριο orders rows.
 *
 * ADR-005 P4, third revision (2026-12-13, owner directive):
 *
 *   "The schema must carry semantic meaning: always first a sight, a piece of
 *    history, a piece of heritage — then the shops."
 *
 * So order is decided by TIER first, then by the editor, then by the file.
 *
 *   1. TIER      — a place comes before a business. This is meaning, not taste:
 *                  the reader is in a village to see it, and eats while there.
 *   2. `order`   — an optional number the editor writes, to lift an entry
 *                  inside its tier. Absent = keep the array position.
 *   3. ARRAY     — the position in villages/<slug>.json decides the rest.
 *
 * What is NEVER allowed: sorting by category name, by entry name (alphabetical
 * tiebreaks are how «Κληματαριά» once jumped ahead of «Λιαρόπουλος»), by
 * rating, by price, by popularity, or by any record the editor did not type.
 *
 * This module is imported by BOTH `src/pages/evretirio.astro` (to render) and
 * `scripts/audit-evretirio.mjs` (to verify). Two copies of this map would
 * drift apart; there is one, and the build fails if the render disagrees with
 * it (gate G9).
 */

/** Places. The reason to come to a village. Rendered first. */
export const TIER_PLACE = 1;

/** Businesses and services. You use them while you are there. Rendered after. */
export const TIER_BUSINESS = 2;

/**
 * The tier of every category the magazine writes today.
 *
 * A category that is missing here is not silently sorted last: `tierOf`
 * throws, so adding a category forces an explicit decision instead of letting
 * it fall through a `?? 99`.
 */
export const CATEGORY_TIER = Object.freeze({
  // ── Places: sight, history, heritage, the path to them ──
  Αξιοθέατο: TIER_PLACE,
  Κληρονομιά: TIER_PLACE,
  Ιστορία: TIER_PLACE,
  Διαδρομή: TIER_PLACE,
  Μοναστήρι: TIER_PLACE,
  Φύση: TIER_PLACE,

  // ── Businesses and services ──
  Φαγητό: TIER_BUSINESS,
  Καφές: TIER_BUSINESS,
  Ποτό: TIER_BUSINESS,
  Κρασί: TIER_BUSINESS,
  Αγορά: TIER_BUSINESS,
  Δραστηριότητα: TIER_BUSINESS,
  Διαμονή: TIER_BUSINESS,
});

/** Human labels, for documentation and future UI. Never used for sorting. */
export const TIER_LABEL = Object.freeze({
  [TIER_PLACE]: 'Τόποι',
  [TIER_BUSINESS]: 'Μαγαζιά',
});

/**
 * Resolve one category to its tier.
 * @param {string} category
 * @returns {number}
 */
export function tierOf(category) {
  const tier = CATEGORY_TIER[category];
  if (tier === undefined) {
    throw new Error(
      `Unknown category «${category}». Add it to CATEGORY_TIER in ` +
        `src/lib/index-order.mjs — a category without a tier has no semantic ` +
        `meaning, and the index must never guess one.`,
    );
  }
  return tier;
}

/**
 * Sort entries by tier, then editorial `order`, then file position.
 * Pure: never mutates the input array.
 *
 * @template {{ category: string, order?: number | null }} T
 * @param {T[]} entries
 * @returns {T[]}
 */
export function sortEntries(entries) {
  return entries
    .map((entry, index) => ({ entry, index, tier: tierOf(entry.category) }))
    .sort((a, b) => {
      // 1. a place before a business
      if (a.tier !== b.tier) return a.tier - b.tier;
      // 2. the editor's explicit lift, inside the tier
      const oa = a.entry.order ?? Number.POSITIVE_INFINITY;
      const ob = b.entry.order ?? Number.POSITIVE_INFINITY;
      if (oa !== ob) return oa - ob;
      // 3. the file's own order
      return a.index - b.index;
    })
    .map(({ entry }) => entry);
}
