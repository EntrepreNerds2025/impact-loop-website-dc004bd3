import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { appRoutes, loadPosts, mergeSitemap, publishedOnly, resolveLink, validateBlog } from "../../scripts/lib/blog-build.mjs";
import { prerenderBlog } from "../../scripts/prerender-blog.mjs";
import { buildRss } from "../../scripts/build-rss.mjs";
import { normalizePost, parseMarkdownFile } from "../lib/blog-schema.mjs";

const ROOT = resolve(__dirname, "../..");
const routes = appRoutes(readFileSync(join(ROOT, "src", "App.tsx"), "utf8"));

const frontmatter = (fields: Record<string, string>) =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n")}\n---\n`;

const goodFields = (slug: string, extra: Record<string, string> = {}) => ({
  title: `"Post ${slug}"`,
  slug: `"${slug}"`,
  date: `"2027-01-05"`,
  lastModified: `"2027-01-06"`,
  author: `"rovonn-russell"`,
  category: `"Strategy"`,
  tags: `["gala", "planning"]`,
  description: `"A short description for ${slug}."`,
  featuredImage: `"/blog/covers/${slug}.jpg"`,
  featuredImageAlt: `"An empty hall"`,
  cta: `"snapshot"`,
  draft: "false",
  published: "true",
  ...extra,
});

function contentDir(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "il-blog-"));
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body, "utf8");
  return dir;
}

const SHELL = `<!doctype html><html lang="en"><head><title>Impact Loop</title><meta name="description" content="Generic"><meta property="og:title" content="Generic"></head><body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>`;
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://impactloop.ca/</loc><priority>1.0</priority></url>\n  <url><loc>https://impactloop.ca/blog</loc><priority>0.7</priority></url>\n</urlset>\n`;

describe("frontmatter rules", () => {
  it("accepts a complete post", () => {
    const { data, body } = parseMarkdownFile(frontmatter(goodFields("a-post")) + "Body text.");
    expect(normalizePost("a-post", data, body).errors).toEqual([]);
  });

  it("lists every missing required field", () => {
    const { errors } = normalizePost("bare", { title: "Only a title" }, "");
    const joined = errors.join(" | ");
    for (const field of ["slug", "date", "description", "author", "tags", "category", "cover image", "alt text", "published state"]) {
      expect(joined).toContain(field);
    }
  });

  it("fails when the slug does not match the filename", () => {
    const { data, body } = parseMarkdownFile(frontmatter(goodFields("right-slug")));
    expect(normalizePost("other-name", data, body).errors.join(" ")).toContain("does not match the filename");
  });

  it("fails when the description used is over 160 characters", () => {
    const long = `"${"x".repeat(161)}"`;
    const { data, body } = parseMarkdownFile(frontmatter(goodFields("long", { description: long })));
    expect(normalizePost("long", data, body).errors.join(" ")).toContain("limit is 160");
  });

  it("reads the older aliases: metaDescription, cover and coverAlt", () => {
    const fields = goodFields("alias");
    delete (fields as Record<string, string>).description;
    delete (fields as Record<string, string>).featuredImage;
    delete (fields as Record<string, string>).featuredImageAlt;
    const { data, body } = parseMarkdownFile(frontmatter({ ...fields, metaDescription: `"From the alias."`, cover: `"/blog/covers/alias.jpg"`, coverAlt: `"Alt"` }));
    const { post, errors } = normalizePost("alias", data, body);
    expect(errors).toEqual([]);
    expect(post.description).toBe("From the alias.");
    expect(post.featuredImage).toBe("/blog/covers/alias.jpg");
  });

  it("fails on an author who is not in AUTHORS", () => {
    const { data, body } = parseMarkdownFile(frontmatter(goodFields("who", { author: `"someone-else"` })));
    expect(normalizePost("who", data, body).errors.join(" ")).toContain("not a known author");
  });

  it("shows the author's name, not the slug", () => {
    const { data, body } = parseMarkdownFile(frontmatter(goodFields("named")));
    expect(normalizePost("named", data, body).post.authorName).toBe("Rovonn Russell");
  });

  it("treats draft: true or published: false as unpublished", () => {
    const draft = normalizePost("d", parseMarkdownFile(frontmatter(goodFields("d", { draft: "true", published: "true" }))).data, "").post;
    const off = normalizePost("o", parseMarkdownFile(frontmatter(goodFields("o", { draft: "false", published: "false" }))).data, "").post;
    const live = normalizePost("l", parseMarkdownFile(frontmatter(goodFields("l"))).data, "").post;
    expect([draft.published, off.published, live.published]).toEqual([false, false, true]);
  });
});

describe("the repo's own content", () => {
  const { posts, fileErrors } = loadPosts(join(ROOT, "content", "blog"));

  it("passes every build rule", () => {
    expect(validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") })).toEqual([]);
  });

  it("never loads the template as a post", () => {
    expect(posts.some((post) => post.slug.startsWith("_") || post.file === "_template.md")).toBe(false);
  });

  it("publishes all four articles by Rovonn Russell, spaced two weeks apart ending today", () => {
    expect(publishedOnly(posts).map((post) => [post.slug, post.date, post.authorName])).toEqual([
      ["outputs-vs-outcomes-story-for-agm-and-funder-reports", "2026-12-06", "Rovonn Russell"],
      ["event-recap-video-turn-footage-into-three-story-clips", "2026-11-22", "Rovonn Russell"],
      ["gala-planning-timeline-when-to-book-your-gala-film", "2026-11-08", "Rovonn Russell"],
      ["adapt-for-nonprofits-tailoring-ai-without-losing-the-mission", "2026-10-25", "Rovonn Russell"],
    ]);
  });

  it("keeps the /blogs/* 301 and the category route", () => {
    expect(readFileSync(join(ROOT, "public", "_redirects"), "utf8")).toMatch(/\/blogs\/\*\s+\/blog\/:splat\s+301/);
    expect(routes).toContain("/blog/category/:categorySlug");
  });
});

describe("published-post checks", () => {
  it("fails a published post that shows a dollar amount", () => {
    const dir = contentDir({ "priced.md": frontmatter(goodFields("priced")) + "Engagements typically range from $5,000 to $15,000." });
    const { posts, fileErrors } = loadPosts(dir);
    expect(validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") }).join(" ")).toContain("$5,000");
  });

  it("allows a dollar amount in an unpublished post", () => {
    const dir = contentDir({ "priced.md": frontmatter(goodFields("priced", { published: "false" })) + "From $5,000." });
    const { posts, fileErrors } = loadPosts(dir);
    expect(validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") })).toEqual([]);
  });

  it("fails broken internal links and passes good ones", () => {
    const body = "[ok](/bookings?type=strategy) [ok too](/blog/category/strategy) [bad](/no-such-page) [draft](/blog/hidden-draft)";
    const dir = contentDir({
      "linker.md": frontmatter(goodFields("linker")) + body,
      "hidden-draft.md": frontmatter(goodFields("hidden-draft", { draft: "true", published: "false" })),
    });
    const { posts, fileErrors } = loadPosts(dir);
    const problems = validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") }).join(" | ");
    expect(problems).toContain("/no-such-page");
    expect(problems).toContain("/blog/hidden-draft");
    expect(problems).not.toContain("/bookings");
    expect(problems).not.toContain("/blog/category/strategy");
  });

  it("requires alt text on inline images but allows the file to be missing", () => {
    const dir = contentDir({ "pics.md": frontmatter(goodFields("pics")) + "![](/blog/inline/pics-1.jpg)\n\n![A timeline](/blog/inline/pics-2.jpg)" });
    const { posts, fileErrors } = loadPosts(dir);
    const problems = validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("needs alt text");
  });

  it("refuses the story-cuts CTA until /impact-story-cuts exists", () => {
    const dir = contentDir({ "cuts.md": frontmatter(goodFields("cuts", { cta: `"story-cuts"` })) });
    const { posts, fileErrors } = loadPosts(dir);
    expect(validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") }).join(" ")).toContain("impact-story-cuts");
  });

  it("resolves routes with parameters", () => {
    expect(resolveLink("/work/black-creek-bhm", { routes, publishedSlugs: new Set(), publicDir: "" })).toBe(true);
  });
});

describe("sitemap merge", () => {
  it("keeps every existing loc and adds each post once", () => {
    const entries = [{ loc: "https://impactloop.ca/blog/a", lastmod: "2027-01-05" }];
    const once = mergeSitemap(SITEMAP, entries);
    const twice = mergeSitemap(once.xml, entries);
    expect(once.xml).toContain("<loc>https://impactloop.ca/</loc>");
    expect(once.xml).toContain("<loc>https://impactloop.ca/blog</loc>");
    expect(once.xml.match(/blog\/a</g)).toHaveLength(1);
    expect(twice.added).toEqual([]);
    expect(twice.xml).toBe(once.xml);
  });
});

describe("prerender and RSS", () => {
  const dir = contentDir({
    "live-post.md": frontmatter(goodFields("live-post")) + "## A heading\n\nSome **body** text with a [link](/bookings?type=strategy).",
    "draft-post.md": frontmatter(goodFields("draft-post", { draft: "true", published: "false" })) + "Draft body.",
  });
  const dist = mkdtempSync(join(tmpdir(), "il-dist-"));
  writeFileSync(join(dist, "index.html"), SHELL, "utf8");
  writeFileSync(join(dist, "sitemap.xml"), SITEMAP, "utf8");
  mkdirSync(join(dist, "blog", "covers"), { recursive: true });
  writeFileSync(join(dist, "blog", "covers", "live-post.jpg"), "x");
  const result = prerenderBlog({ contentDir: dir, distDir: dist });

  it("writes real HTML for a published post with its own SEO tags", () => {
    for (const file of [join(dist, "blog", "live-post.html"), join(dist, "blog", "live-post", "index.html")]) {
      const html = readFileSync(file, "utf8");
      expect(html).toContain("<title>Post live-post | Impact Loop</title>");
      expect(html).toContain('<meta name="description" content="A short description for live-post." />');
      expect(html).toContain('<link rel="canonical" href="https://impactloop.ca/blog/live-post" />');
      expect(html).toContain('<meta property="og:image" content="https://impactloop.ca/blog/covers/live-post.jpg" />');
      expect(html).toContain('"@type":"Article"');
      expect(html).toContain('"datePublished":"2027-01-05"');
      expect(html).toContain('<meta name="author" content="Rovonn Russell" />');
      expect(html).toContain('"jobTitle":"Founder & Storytelling Director, Impact Loop"');
      expect(html).toContain('rel="author"');
      expect(html).toContain('<h2 id="a-heading">');
      expect(html).not.toContain('content="Generic"');
      expect(html).toContain('<script type="module" src="/assets/app.js"></script>');
    }
  });

  it("writes nothing for drafts", () => {
    expect(existsSync(join(dist, "blog", "draft-post.html"))).toBe(false);
    expect(existsSync(join(dist, "blog", "draft-post", "index.html"))).toBe(false);
    expect(readFileSync(join(dist, "blog", "index.html"), "utf8")).not.toContain("draft-post");
  });

  it("writes the index and every category page", () => {
    expect(result.written).toContain("/blog");
    expect(result.written).toContain("/blog/category/strategy");
    expect(existsSync(join(dist, "blog", "category", "storytelling", "index.html"))).toBe(true);
  });

  it("adds only published posts to the sitemap", () => {
    const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
    expect(sitemap).toContain("<loc>https://impactloop.ca/blog/live-post</loc><lastmod>2027-01-06</lastmod>");
    expect(sitemap).not.toContain("draft-post");
    expect(sitemap).toContain("<loc>https://impactloop.ca/blog</loc>");
  });

  it("keeps drafts out of the RSS feed", () => {
    const rss = buildRss(loadPosts(dir).posts);
    expect(rss).toContain("https://impactloop.ca/blog/live-post");
    expect(rss).not.toContain("draft-post");
    expect(publishedOnly(loadPosts(dir).posts)).toHaveLength(1);
  });
});
