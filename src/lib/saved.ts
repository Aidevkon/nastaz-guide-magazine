/**
 * Saved trips — the single source of truth for the save-to-trip feature.
 *
 * Everything lives in localStorage: the magazine has no accounts and no
 * backend, so a saved guide is a device-local note, not a server record.
 * Components import these helpers instead of re-implementing the storage
 * shape, so the key, the record shape and the change event stay in one place.
 */

export const STORAGE_KEY = 'nastaz-guide:saved';
export const CHANGE_EVENT = 'nastaz-guide:saved-changed';

export interface SavedItem {
  slug: string;
  title: string;
  cover: string;
  subtitle: string;
  /**
   * Where the saved card points. Guides and village entries do not share a
   * URL space — a guide is `/guides/<NN-slug>/`, a village entry is
   * `/evretirio/#entry-<id>` — so the destination is stored with the item
   * instead of being derived from the slug at render time.
   */
  url?: string;
  savedAt: string;
}

/** Read the saved list. A corrupted or foreign payload yields an empty list. */
export function getSaved(): SavedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedItem =>
        !!item && typeof item.slug === 'string' && typeof item.title === 'string',
    );
  } catch {
    return [];
  }
}

/** Persist the list and announce the change so other components can react. */
export function setSaved(items: SavedItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage can be full or blocked (private mode). The UI still updates for
    // this page view; we simply do not persist.
  }
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function isSaved(slug: string): boolean {
  return getSaved().some((item) => item.slug === slug);
}

/**
 * Add when absent, remove when present.
 * Returns the action taken so the caller can show the right confirmation.
 */
export function toggleSaved(item: Omit<SavedItem, 'savedAt'>): 'added' | 'removed' {
  const items = getSaved();
  const index = items.findIndex((saved) => saved.slug === item.slug);
  if (index >= 0) {
    items.splice(index, 1);
    setSaved(items);
    return 'removed';
  }
  items.push({ ...item, savedAt: new Date().toISOString() });
  setSaved(items);
  return 'added';
}

export function removeSaved(slug: string): void {
  setSaved(getSaved().filter((item) => item.slug !== slug));
}

export function clearSaved(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore — see setSaved
  }
  document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}
