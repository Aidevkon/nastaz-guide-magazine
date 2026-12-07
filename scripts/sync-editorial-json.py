#!/usr/bin/env python3
"""Sync an enriched editorial JSON (knowledge-base harness) into the magazine's
guides-json copy WITHOUT clobbering the Astro `publish` block.

Usage: python3 scripts/sync-editorial-json.py <enriched.json> <magazine.json>
"""
import json
import sys
from pathlib import Path

EDITORIAL_KEYS = [
    'issue', 'guide_slug', 'primary_location', 'locale', 'angle_reference',
    'voice', 'meta', 'opening', 'journey_chapters', 'table_pause', 'closing',
    'field_notes_sidebar', 'fact_citations', 'venue_refs', 'recipe',
    'checks', 'pop_products',
]


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    src = json.load(open(sys.argv[1], encoding='utf-8'))
    dst_path = sys.argv[2]
    # R-025: Astro's `guidesJson` collection reads ONLY src/content/guides-json/.
    # Writing anywhere else builds fine but silently ships stale venue_refs.
    resolved = Path(dst_path).resolve()
    if resolved.parent.name != 'guides-json' or resolved.parent.parent.name != 'content':
        print(f'R-025: destination must be src/content/guides-json/<slug>.json, got {dst_path}',
              file=sys.stderr)
        return 3
    if not resolved.exists():
        print(f'R-025: {dst_path} does not exist; seed the guides-json file first', file=sys.stderr)
        return 3
    dst = json.load(open(dst_path, encoding='utf-8'))
    publish = dst.get('publish')
    for key in EDITORIAL_KEYS:
        if key in src:
            dst[key] = src[key]
    if publish is not None:
        dst['publish'] = publish
    json.dump(dst, open(dst_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('synced editorial keys ->', dst_path, '(publish preserved)')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
