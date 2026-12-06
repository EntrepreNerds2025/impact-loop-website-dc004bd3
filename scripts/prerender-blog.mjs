/**
 * Last step of `npm run build`. Writes real HTML for the blog so crawlers see the content
 * without running JavaScript, then adds published post URLs to dist/sitemap.xml.
 *
 *   dist/blog.html and dist/blog/index.html                         the blog index
 *   dist/blog/<slug>.html and dist/blog/<slug>/index.html           each published post
 *   dist/blog/category/<c>.html and dist/blog/category/<c>/index.html  each category
 *
 * Both file forms are written so /blog/<slug> and /blog/<slug>/ each find a real file,
 * whichever way the host maps paths to files. Each page is the built app shell with the
 * post's own title, description, canonical, Open Graph tags and JSON-LD, and the post
 * rendered inside #root. The React app then takes over on load.
 *
 * Drafts, published: false posts and _template.md are never written, so their URLs fall
 * through to the app's Not Found page.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import { loadPosts, mergeSitemap, publishedOnly } from "./lib/blog-build.mjs";
import { ALL_CATEGORIES, CTAS, SITE_URL, authorInfo, categorySlug } from "../src/lib/blog-schema.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const CATEGORY_BLURBS = {
  Storytelling: "Narrative architecture, story capture, and the craft of nonprofit communications.",
  Strategy: "How to think about brand, content, and AI for impact-driven organizations.",
  "AI for Impact": "Practical AI for nonprofits, foundations, and CSR teams.",
  "Case Study": "What working with Impact Loop actually looks like.",
  "Industry Insight": "Commentary on the nonprofit, ESG, and impact storytelling space.",
};
const INDEX_DESCRIPTION =
  "Storytelling, strategy, and practical AI for nonprofits, foundations, and CSR teams. ADAPT cycles in motion, written by Rovonn Russell.";

export const escapeHtml = (value = "") =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Calendar day as words, the same as the app shows: "January 5, 2027". */
const longDate = (isoDay) =>
  new Date(`${isoDay}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export function renderMarkdown(body) {
  return renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, [rehypeAutolinkHeadings, { behavior: "wrap", properties: { className: ["heading-anchor"] } }]],
      },
      body,
    ),
  );
}

/** Strip the shell's generic title, description, canonical and social tags, then add this page's own. */
export function withHead(shell, { title, description, canonical, ogType = "website", image, author = "", jsonLd = [] }) {
  const stripped = shell
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, "")
    .replace(/<meta\s+property="og:(title|description|type|image|url)"[^>]*>\s*/gi, "")
    .replace(/<meta\s+name="twitter:(title|description|image)"[^>]*>\s*/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, "")
    .replace(author ? /<meta\s+name="author"[^>]*>\s*/gi : /$^/, "")
    .replace(/<!--\s*TODO: Update og:title[^>]*-->\s*/i, "");
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    ...(author ? [`<meta name="author" content="${escapeHtml(author)}" />`] : []),
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    ...(image ? [`<meta property="og:image" content="${escapeHtml(image)}" />`, `<meta name="twitter:image" content="${escapeHtml(image)}" />`] : []),
    `<link rel="alternate" type="application/rss+xml" title="Impact Loop Blog" href="${SITE_URL}/rss.xml" />`,
    ...jsonLd.map((data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`),
  ];
  return stripped.replace(/<\/head>/i, `    ${tags.join("\n    ")}\n  </head>`);
}

export function withBody(shell, html) {
  const root = /<div id="root"><\/div>/;
  if (!root.test(shell)) throw new Error('dist/index.html has no empty <div id="root"></div> to fill');
  return shell.replace(root, `<div id="root">${html}</div>`);
}

const coverUrl = (post, distDir) => (post.featuredImage && existsSync(join(distDir, post.featuredImage)) ? `${SITE_URL}${post.featuredImage}` : "");

function personJsonLd(author) {
  const info = authorInfo(author);
  const person = { "@type": "Person", name: info.name, url: `${SITE_URL}${info.url || "/about"}` };
  if (info.role) person.jobTitle = info.role;
  if (info.image) person.image = `${SITE_URL}${info.image}`;
  return person;
}

export function articleJsonLd(post, image) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.lastModified || post.date,
    author: personJsonLd(post.author),
    publisher: { "@type": "Organization", name: "Impact Loop", url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.png` } },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    articleSection: post.category,
    keywords: post.tags.join(", "),
  };
  if (image) article.image = image;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 2, name: post.category, item: `${SITE_URL}/blog/category/${categorySlug(post.category)}` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };
  const faq = post.faq.length
    ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: post.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) }]
    : [];
  return [article, breadcrumb, ...faq];
}

function postListHtml(posts) {
  if (posts.length === 0) return `<p>The first posts are on their way.</p>`;
  return `<ul>${posts
    .map(
      (post) =>
        `<li><article><p>${escapeHtml(post.category)} · ${post.readingMinutes} min read</p><h2><a href="/blog/${post.slug}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.excerpt)}</p><p>${escapeHtml(post.authorName)} · <time datetime="${post.date}">${longDate(post.date)}</time></p></article></li>`,
    )
    .join("")}</ul>`;
}

export function postPageHtml(post, related, image) {
  const cta = CTAS[post.cta] ?? CTAS.snapshot;
  const faq = post.faq.length
    ? `<section><h2>Questions</h2><dl>${post.faq.map((item) => `<dt>${escapeHtml(item.question)}</dt><dd>${escapeHtml(item.answer)}</dd>`).join("")}</dl></section>`
    : "";
  const tags = post.tags.length ? `<ul aria-label="Tags">${post.tags.map((tag) => `<li><a href="/blog?tag=${encodeURIComponent(tag)}">#${escapeHtml(tag.replace(/-/g, " "))}</a></li>`).join("")}</ul>` : "";
  const relatedHtml = related.length
    ? `<section><h2>More posts in this thread.</h2><ul>${related.map((item) => `<li><a href="/blog/${item.slug}">${escapeHtml(item.title)}</a></li>`).join("")}</ul></section>`
    : "";
  return `<main><article class="bg-white px-6 py-16 md:px-12 md:py-24"><div class="mx-auto max-w-3xl">
<nav aria-label="Breadcrumb"><a href="/blog">Blog</a> / <a href="/blog/category/${categorySlug(post.category)}">${escapeHtml(post.category)}</a></nav>
<h1>${escapeHtml(post.title)}</h1>
<p>${escapeHtml(post.excerpt)}</p>
<p>By <a href="${authorInfo(post.author).url || "/about"}" rel="author">${escapeHtml(post.authorName)}</a> · <time datetime="${post.date}">${longDate(post.date)}</time> · ${post.readingMinutes} min read</p>
${image ? `<img src="${escapeHtml(post.featuredImage)}" alt="${escapeHtml(post.featuredImageAlt)}" width="1600" height="900" />` : ""}
<div class="il-prose">${renderMarkdown(post.body)}</div>
${tags}
<aside aria-label="About the author"><p>Written by</p><p><a href="${authorInfo(post.author).url || "/about"}" rel="author">${escapeHtml(post.authorName)}</a></p><p>${escapeHtml(authorInfo(post.author).role)}</p><p>${escapeHtml(authorInfo(post.author).bio)}</p></aside>
${faq}
<section><h2>${escapeHtml(cta.heading)}</h2><p>${escapeHtml(cta.body)}</p><p><a href="${cta.href}">${escapeHtml(cta.label)}</a></p></section>
${relatedHtml}
<p><a href="/blog">Back to all posts</a></p>
</div></article></main>`;
}

function relatedFor(post, published) {
  const others = published.filter((item) => item.slug !== post.slug);
  const shared = (item) => item.tags.filter((tag) => post.tags.includes(tag)).length;
  return others.sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category) || shared(b) - shared(a)).slice(0, 3);
}

function writePage(distDir, routePath, html) {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  const flat = join(distDir, `${clean}.html`);
  const nested = join(distDir, clean, "index.html");
  for (const file of [flat, nested]) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html, "utf8");
  }
}

export function prerenderBlog({ contentDir, distDir }) {
  const shellPath = join(distDir, "index.html");
  if (!existsSync(shellPath)) throw new Error("dist/index.html not found: run vite build first");
  const shell = readFileSync(shellPath, "utf8");
  const { posts } = loadPosts(contentDir);
  const published = publishedOnly(posts);
  const written = [];

  // Blog index
  writePage(
    distDir,
    "blog",
    withBody(
      withHead(shell, { title: "Blog | Impact Loop", description: INDEX_DESCRIPTION, canonical: `${SITE_URL}/blog` }),
      `<main><section><h1>The Impact Loop Blog</h1><p>${escapeHtml(INDEX_DESCRIPTION)}</p>${postListHtml(published)}</section></main>`,
    ),
  );
  written.push("/blog");

  // Posts
  for (const post of published) {
    const image = coverUrl(post, distDir);
    const canonical = `${SITE_URL}/blog/${post.slug}`;
    const head = withHead(shell, { title: post.seoTitle, description: post.metaDescription, canonical, ogType: "article", image, author: post.authorName, jsonLd: articleJsonLd(post, image) });
    writePage(distDir, `blog/${post.slug}`, withBody(head, postPageHtml(post, relatedFor(post, published), image)));
    written.push(`/blog/${post.slug}`);
  }

  // Categories, including empty ones, so every category address has a real page
  for (const category of ALL_CATEGORIES) {
    const slug = categorySlug(category);
    const inCategory = published.filter((post) => post.category === category);
    const description = CATEGORY_BLURBS[category] ?? `Posts in the ${category} category.`;
    writePage(
      distDir,
      `blog/category/${slug}`,
      withBody(
        withHead(shell, { title: `${category} | Blog | Impact Loop`, description, canonical: `${SITE_URL}/blog/category/${slug}` }),
        `<main><section><p><a href="/blog">All posts</a></p><h1>${escapeHtml(category)}</h1><p>${escapeHtml(description)}</p>${postListHtml(inCategory)}</section></main>`,
      ),
    );
    written.push(`/blog/category/${slug}`);
  }

  // Sitemap: keep every existing entry, add each published post once
  const sitemapPath = join(distDir, "sitemap.xml");
  let added = [];
  if (existsSync(sitemapPath)) {
    const result = mergeSitemap(
      readFileSync(sitemapPath, "utf8"),
      published.map((post) => ({ loc: `${SITE_URL}/blog/${post.slug}`, lastmod: post.lastModified || post.date, priority: "0.6" })),
    );
    writeFileSync(sitemapPath, result.xml, "utf8");
    added = result.added;
  }
  return { published: published.length, written, sitemapAdded: added };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const result = prerenderBlog({ contentDir: join(ROOT, "content", "blog"), distDir: join(ROOT, "dist") });
  console.log(`[prerender] ${result.written.length} blog page(s) written (${result.published} published post(s)); sitemap +${result.sitemapAdded.length}.`);
}
