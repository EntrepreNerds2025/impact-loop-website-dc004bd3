/**
 * Build-time RSS feed for impactloop.ca/blog. Writes public/rss.xml from published posts only
 * (drafts and published: false stay out). Wired into `npm run build`.
 * lastBuildDate follows the newest published post, so the file only changes when the blog does.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPosts, publishedOnly } from "./lib/blog-build.mjs";
import { SITE_URL } from "../src/lib/blog-schema.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = join(ROOT, "public");
const OUT_PATH = join(PUBLIC_DIR, "rss.xml");

const escapeXml = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** Noon UTC keeps the calendar day the same in Toronto and in UTC. */
const rssDate = (isoDay) => new Date(`${isoDay}T12:00:00Z`).toUTCString();

export function buildRss(posts) {
  const published = publishedOnly(posts);
  const newest = published.map((post) => post.lastModified || post.date).sort().at(-1);
  const items = published
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`;
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rssDate(post.date)}</pubDate>
      <description>${escapeXml(post.description)}</description>
      <category>${escapeXml(post.category)}</category>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Impact Loop Blog</title>
    <link>${SITE_URL}/blog</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Storytelling, strategy, and practical AI for nonprofits, foundations, and CSR teams. ADAPT cycles in motion, written by Rovonn Russell.</description>
    <language>en-ca</language>
${newest ? `    <lastBuildDate>${rssDate(newest)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const { posts } = loadPosts(join(ROOT, "content", "blog"));
  if (!existsSync(PUBLIC_DIR)) mkdirSync(PUBLIC_DIR, { recursive: true });
  writeFileSync(OUT_PATH, buildRss(posts), "utf8");
  console.log(`[rss] Wrote ${publishedOnly(posts).length} published post(s) to public/rss.xml`);
}
