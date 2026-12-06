/**
 * Build-time helpers for the Impact Loop blog: load posts from content/blog, validate them,
 * check their internal links, and merge published post URLs into the sitemap.
 * Used by scripts/validate-blog.mjs, scripts/build-rss.mjs, scripts/prerender-blog.mjs and the tests.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ALL_CATEGORIES,
  categorySlug,
  dollarAmounts,
  internalLinks,
  isTemplateFile,
  normalizePost,
  parseMarkdownFile,
  sortNewestFirst,
} from "../../src/lib/blog-schema.mjs";

export function loadPosts(contentDir) {
  if (!existsSync(contentDir)) return { posts: [], fileErrors: [] };
  const posts = [];
  const fileErrors = [];
  for (const file of readdirSync(contentDir).filter((name) => name.endsWith(".md")).sort()) {
    const fileSlug = file.replace(/\.md$/, "");
    if (isTemplateFile(fileSlug)) continue;
    const { data, body, error } = parseMarkdownFile(readFileSync(join(contentDir, file), "utf8"));
    const { post, errors } = normalizePost(fileSlug, data, body);
    if (error) errors.unshift(error);
    if (errors.length > 0) fileErrors.push({ file, errors });
    posts.push({ ...post, file });
  }
  return { posts: sortNewestFirst(posts), fileErrors };
}

export function publishedOnly(posts) {
  return posts.filter((post) => post.published);
}

/** Route patterns declared in src/App.tsx, for example "/work/:slug" or "/hub/cafcan/*". */
export function appRoutes(appSource) {
  return [...String(appSource).matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]).filter((path) => path !== "*");
}

function routeMatches(pattern, path) {
  const source = pattern
    .split("/")
    .map((part) => (part === "*" ? ".*" : part.startsWith(":") ? "[^/]+" : part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))
    .join("/");
  return new RegExp(`^${source}/?$`).test(path);
}

/**
 * Does an internal link resolve? Blog links must point at a published post or a real category;
 * other links must match an app route or a file in public/.
 * Images under /blog/covers and /blog/inline may be missing: they are placeholders until supplied.
 */
export function resolveLink(href, { routes, publishedSlugs, publicDir }) {
  const path = href.split(/[?#]/)[0] || "/";
  const blogPost = path.match(/^\/blog\/([^/]+)\/?$/);
  if (blogPost && blogPost[1] !== "category") return publishedSlugs.has(blogPost[1]);
  const blogCategory = path.match(/^\/blog\/category\/([^/]+)\/?$/);
  if (blogCategory) return ALL_CATEGORIES.some((category) => categorySlug(category) === blogCategory[1]);
  if (publicDir && existsSync(join(publicDir, decodeURIComponent(path)))) return true;
  return routes.some((pattern) => routeMatches(pattern, path));
}

/**
 * Every rule the build enforces. Returns a list of human-readable problems; an empty list means the build may go on.
 * - All non-template posts: required frontmatter, slug equals filename, description within 160 characters.
 * - Published posts: no dollar amounts, internal links resolve, images have alt text,
 *   and a story-cuts CTA only once /impact-story-cuts exists.
 */
export function validateBlog({ posts, fileErrors, routes, publicDir }) {
  const problems = [];
  for (const { file, errors } of fileErrors) for (const error of errors) problems.push(`${file}: ${error}`);

  const seen = new Map();
  for (const post of posts) {
    if (seen.has(post.slug)) problems.push(`${post.file}: slug "${post.slug}" is also used by ${seen.get(post.slug)}`);
    seen.set(post.slug, post.file);
  }

  const published = publishedOnly(posts);
  const publishedSlugs = new Set(published.map((post) => post.slug));
  const storyCutsLive = routes.some((pattern) => routeMatches(pattern, "/impact-story-cuts"));

  for (const post of published) {
    const prose = [post.title, post.description, post.excerpt, post.body, ...post.faq.flatMap((item) => [item.question, item.answer])].join("\n");
    const amounts = dollarAmounts(prose);
    if (amounts.length > 0) problems.push(`${post.file}: published posts may not show dollar amounts (found ${[...new Set(amounts)].join(", ")})`);

    for (const link of internalLinks(post.body)) {
      if (link.image) {
        if (!link.text.trim()) problems.push(`${post.file}: image ${link.href} needs alt text`);
        continue;
      }
      if (!resolveLink(link.href, { routes, publishedSlugs, publicDir })) problems.push(`${post.file}: broken internal link ${link.href}`);
    }
    if (post.cta === "story-cuts" && !storyCutsLive) problems.push(`${post.file}: cta "story-cuts" needs the /impact-story-cuts page, which does not exist yet; use "snapshot"`);
  }
  return problems;
}

/**
 * Add each URL that is not already in the sitemap, just before </urlset>.
 * Existing entries are left exactly as they are, so nothing is rewritten or dropped.
 */
export function mergeSitemap(xml, entries) {
  const existing = new Set([...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1].replace(/\/$/, "")));
  const added = [];
  const lines = [];
  for (const entry of entries) {
    const key = entry.loc.replace(/\/$/, "");
    if (existing.has(key)) continue;
    existing.add(key);
    added.push(entry.loc);
    lines.push(`  <url><loc>${entry.loc}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}<priority>${entry.priority ?? "0.6"}</priority></url>`);
  }
  if (lines.length === 0) return { xml: String(xml), added };
  const closing = String(xml).lastIndexOf("</urlset>");
  if (closing === -1) throw new Error("sitemap.xml has no closing </urlset>");
  const merged = `${String(xml).slice(0, closing).replace(/\s*$/, "\n")}${lines.join("\n")}\n${String(xml).slice(closing)}`;
  return { xml: merged, added };
}
