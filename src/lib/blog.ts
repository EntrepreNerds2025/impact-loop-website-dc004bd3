/**
 * Impact Loop blog data layer.
 * Loads Markdown files from /content/blog at build time (Vite import.meta.glob) and applies the
 * shared rules in ./blog-schema.mjs, the same rules the build scripts use for RSS, the sitemap
 * and the prerendered pages. A post that breaks a rule is skipped here; `npm run build` fails on it.
 *
 * Published = draft is not true AND published is not false.
 * In the Lovable editor preview (dev mode), drafts open at /blog/<slug> with a draft banner so they
 * can be reviewed. They never appear in lists, and production builds never show them.
 */
import {
  ALL_CATEGORIES as CATEGORIES,
  CTAS,
  authorInfo,
  POSTS_PER_PAGE,
  categorySlug as toCategorySlug,
  isTemplateFile,
  normalizePost,
  parseMarkdownFile,
  sortNewestFirst,
  tagSlug as toTagSlug,
} from "./blog-schema.mjs";
import type { AuthorInfo, BlogCategory, BlogCta, BlogFAQ, BlogPost, CtaInfo } from "./blog-schema.mjs";

export type { AuthorInfo, BlogCategory, BlogCta, BlogFAQ, BlogPost, CtaInfo };
export { POSTS_PER_PAGE, authorInfo };

export const ALL_CATEGORIES: BlogCategory[] = CATEGORIES;

const modules = import.meta.glob("/content/blog/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>;

const allPosts: BlogPost[] = sortNewestFirst(
  Object.entries(modules)
    .map(([path, raw]) => {
      const fileSlug = path.split("/").pop()?.replace(/\.md$/, "") ?? "";
      if (isTemplateFile(fileSlug)) return null;
      const { data, body, error } = parseMarkdownFile(raw);
      const { post, errors } = normalizePost(fileSlug, data, body);
      if (error || errors.length > 0) {
        console.warn(`[blog] Skipping ${fileSlug}.md: ${[error, ...errors].filter(Boolean).join("; ")}`);
        return null;
      }
      return post;
    })
    .filter((post): post is BlogPost => post !== null),
);

const publishedPosts = allPosts.filter((post) => post.published);

export function getAllPosts(): BlogPost[] {
  return publishedPosts;
}

export function getAllPostsIncludingDrafts(): BlogPost[] {
  return allPosts;
}

/** Published posts everywhere; drafts too, but only in the dev preview. */
export function getPostBySlug(slug: string): BlogPost | undefined {
  const post = allPosts.find((item) => item.slug === slug);
  if (!post) return undefined;
  if (post.published) return post;
  return import.meta.env.DEV ? post : undefined;
}

export function getPostsByCategory(category: BlogCategory): BlogPost[] {
  return publishedPosts.filter((post) => post.category === category);
}

export function getPostsByTag(tag: string): BlogPost[] {
  const wanted = toTagSlug(tag);
  return publishedPosts.filter((post) => post.tags.some((item) => toTagSlug(item) === wanted));
}

/** Tags in use on published posts, most used first. */
export function getAllTags(): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, { tag: string; count: number }>();
  for (const post of publishedPosts) {
    for (const tag of post.tags) {
      const slug = toTagSlug(tag);
      const entry = counts.get(slug) ?? { tag, count: 0 };
      entry.count += 1;
      counts.set(slug, entry);
    }
  }
  return [...counts.entries()]
    .map(([slug, { tag, count }]) => ({ tag, slug, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getRelatedPosts(slug: string, limit = 3): BlogPost[] {
  const current = allPosts.find((post) => post.slug === slug);
  if (!current) return [];
  const others = publishedPosts.filter((post) => post.slug !== slug);
  const sharedTags = (post: BlogPost) => post.tags.filter((tag) => current.tags.includes(tag)).length;
  return [...others]
    .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category) || sharedTags(b) - sharedTags(a))
    .slice(0, limit);
}

export function getCategoryCounts(): Record<BlogCategory, number> {
  const counts = Object.fromEntries(ALL_CATEGORIES.map((category) => [category, 0])) as Record<BlogCategory, number>;
  for (const post of publishedPosts) counts[post.category] = (counts[post.category] || 0) + 1;
  return counts;
}

export function categorySlug(category: BlogCategory): string {
  return toCategorySlug(category);
}

export function tagSlug(tag: string): string {
  return toTagSlug(tag);
}

export function categoryFromSlug(slug: string): BlogCategory | undefined {
  return ALL_CATEGORIES.find((category) => categorySlug(category) === slug);
}

export function ctaFor(post: BlogPost): CtaInfo {
  return CTAS[post.cta] ?? CTAS.snapshot;
}

/** "January 5, 2027", read as a calendar day so it never shifts with the reader's time zone. */
export function formatPostDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;
  return new Date(Date.UTC(year, month - 1, day, 12)).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
