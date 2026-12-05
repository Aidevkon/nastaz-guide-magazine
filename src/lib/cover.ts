/**
 * Resolve a public-path cover image ("/images/vytina.jpg") to a
 * bundled ImageMetadata object so Astro can optimize it (WebP + srcset).
 *
 * Why not `image()` from astro:content? In Astro 5.18 it is not
 * exported as a schema helper — verified via node require. The
 * import.meta.glob map is eager and resolves at build time.
 */
const covers = import.meta.glob<{ default: ImageMetadata }>('../assets/*.jpg', {
  eager: true,
});

const byBasename = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(covers)) {
  const name = path.split('/').pop();
  if (name) byBasename.set(name, mod.default);
}

export function resolveCover(publicPath: string): ImageMetadata | undefined {
  const name = publicPath.split('/').pop();
  if (!name) return undefined;
  return byBasename.get(name);
}
