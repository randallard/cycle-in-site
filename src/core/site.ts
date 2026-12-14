// Posts in, the site's shape out: posts newest first, and the item, category and tag groups that
// get their own pages and feeds. Two spellings of one category or tag ("Cello", "cello") share a
// slug and are one group, named as the newest post spells it.
import type { SiteConfig } from "./config.ts";
import type { SitePaths } from "./paths.ts";
import type { Post } from "./post.ts";

export interface Group {
  readonly slug: string;
  readonly name: string;
  /** Newest first. */
  readonly posts: readonly Post[];
}

export interface ItemGroup extends Group {
  readonly category: string;
  readonly categorySlug: string;
}

export interface SiteModel {
  readonly config: SiteConfig;
  readonly paths: SitePaths;
  readonly posts: readonly Post[];
  readonly items: readonly ItemGroup[];
  readonly categories: readonly Group[];
  readonly tags: readonly Group[];
}

export function newestFirst(a: Post, b: Post): number {
  return b.time - a.time || (a.dir < b.dir ? 1 : a.dir > b.dir ? -1 : 0);
}

function group<T extends Group>(
  posts: readonly Post[],
  keys: (p: Post) => readonly { slug: string; name: string }[],
  make: (slug: string, name: string, first: Post, members: Post[]) => T,
): T[] {
  const by = new Map<string, { name: string; first: Post; members: Post[] }>();
  for (const p of posts) {
    for (const k of keys(p)) {
      const g = by.get(k.slug);
      if (g === undefined) by.set(k.slug, { name: k.name, first: p, members: [p] });
      else g.members.push(p);
    }
  }
  return [...by.entries()]
    .map(([slug, g]) => make(slug, g.name, g.first, g.members))
    .sort((a, b) => a.name.localeCompare(b.name) || (a.slug < b.slug ? -1 : 1));
}

export function buildModel(config: SiteConfig, paths: SitePaths, input: readonly Post[]): SiteModel {
  const posts = [...input].sort(newestFirst);
  const plain = (slug: string, name: string, _first: Post, members: Post[]): Group => ({ slug, name, posts: members });
  return {
    config,
    paths,
    posts,
    items: group(
      posts,
      (p) => [{ slug: p.item, name: p.itemName }],
      (slug, name, first, members): ItemGroup => ({
        slug,
        name,
        posts: members,
        category: first.category,
        categorySlug: first.categorySlug,
      }),
    ),
    categories: group(posts, (p) => [{ slug: p.categorySlug, name: p.category }], plain),
    tags: group(posts, (p) => p.tags, plain),
  };
}
