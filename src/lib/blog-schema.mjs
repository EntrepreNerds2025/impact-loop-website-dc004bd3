/**
 * Impact Loop blog: one set of rules for every post, shared by the app (src/lib/blog.ts)
 * and the build scripts (RSS, prerender, sitemap, validation). Plain JavaScript with no
 * Node or browser APIs, so both sides can import it.
 *
 * Aliases keep older posts parsing:
 *   description  <- description | metaDescription | excerpt
 *   cover        <- featuredImage | cover
 *   cover alt    <- featuredImageAlt | coverAlt
 *
 * A post is published only when `draft` is not true AND `published` is not false.
 * Every non-template post must say one or the other explicitly.
 */
import yaml from "js-yaml";

export const SITE_URL = "https://impactloop.ca";

export const ALL_CATEGORIES = ["Storytelling", "Strategy", "AI for Impact", "Case Study", "Industry Insight"];

/** Authors a post may name in `author`. Bio facts come from the About page. */
export const AUTHORS = {
  "rovonn-russell": {
    name: "Rovonn Russell",
    role: "Founder & Storytelling Director, Impact Loop",
    bio: "Rovonn Russell founded Impact Loop after more than a decade in documentary filmmaking and organizational communications. He works with healthcare, community, corporate and faith-based organizations across Canada and internationally, and every client works with him directly.",
    image: "/blog/authors/rovonn-russell.jpg",
    url: "/about",
  },
};

export const CTAS = {
  snapshot: {
    href: "/bookings?type=strategy",
    label: "Book a Free Impact Snapshot",
    heading: "Look at the stories you already have.",
    body: "A Free Impact Snapshot is a short call about the stories your organization already holds and the clearest next step for them.",
  },
  "story-cuts": {
    href: "/impact-story-cuts",
    label: "Ask about Impact Story Cuts",
    heading: "Your footage may already hold the story.",
    body: "Impact Story Cuts turns footage you already own into short, captioned story clips, with consent confirmed first.",
  },
};

export const DEFAULT_CTA = "snapshot";
export const DESCRIPTION_MAX = 160;
export const POSTS_PER_PAGE = 12;

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Files that start with an underscore (like _template.md) are never posts. */
export function isTemplateFile(fileSlug) {
  return fileSlug.startsWith("_");
}

export function parseMarkdownFile(raw) {
  const match = String(raw).match(FRONTMATTER);
  if (!match) return { data: {}, body: String(raw), error: "No frontmatter block found (expected --- at the top)." };
  try {
    const parsed = yaml.load(match[1]);
    return { data: parsed && typeof parsed === "object" ? parsed : {}, body: match[2].replace(/^\s+/, ""), error: null };
  } catch (err) {
    return { data: {}, body: match[2] ?? "", error: `Frontmatter is not valid YAML: ${err.message}` };
  }
}

/** YAML turns an unquoted 2027-01-05 into a Date. Bring both forms back to YYYY-MM-DD. */
function day(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  return typeof value === "string" ? value.trim() : "";
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function categorySlug(category) {
  return String(category)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/\//g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function tagSlug(tag) {
  return categorySlug(tag);
}

export function authorInfo(author) {
  const known = AUTHORS[author];
  if (known) return known;
  const name = String(author || "")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return { name, role: "", bio: "", image: "", url: "" };
}

export function authorName(author) {
  return authorInfo(author).name;
}

export function readingStats(body) {
  const words = (String(body).match(/\S+/g) || []).length;
  return { words, minutes: Math.max(1, Math.ceil(words / 200)) };
}

/**
 * Turn raw frontmatter into a post, and list every problem with it.
 * The build fails on any error; the app skips a post that has errors.
 */
export function normalizePost(fileSlug, data, body) {
  const errors = [];
  const description = text(data.description) || text(data.metaDescription) || text(data.excerpt);
  const descriptionField = text(data.description) ? "description" : text(data.metaDescription) ? "metaDescription" : text(data.excerpt) ? "excerpt" : "";
  const cover = text(data.featuredImage) || text(data.cover);
  const coverAlt = text(data.featuredImageAlt) || text(data.coverAlt);
  const date = day(data.date);
  const lastModified = day(data.lastModified) || date;
  const tags = Array.isArray(data.tags) ? data.tags.map((tag) => String(tag).trim()).filter(Boolean) : [];
  const hasState = typeof data.draft === "boolean" || typeof data.published === "boolean";
  const cta = data.cta === undefined ? DEFAULT_CTA : String(data.cta);

  if (!text(data.title)) errors.push("title is missing");
  if (!text(data.slug)) errors.push("slug is missing");
  else if (text(data.slug) !== fileSlug) errors.push(`slug "${text(data.slug)}" does not match the filename "${fileSlug}.md"`);
  if (!date) errors.push("date is missing");
  else if (!ISO_DAY.test(date)) errors.push(`date "${date}" must be YYYY-MM-DD`);
  if (data.lastModified !== undefined && !ISO_DAY.test(lastModified)) errors.push(`lastModified "${lastModified}" must be YYYY-MM-DD`);
  if (!description) errors.push("a description is missing (description, metaDescription or excerpt)");
  else if (description.length > DESCRIPTION_MAX) errors.push(`${descriptionField} is ${description.length} characters; the limit is ${DESCRIPTION_MAX}`);
  if (!text(data.author)) errors.push("author is missing");
  else if (!(text(data.author) in AUTHORS)) errors.push(`author "${text(data.author)}" is not a known author (${Object.keys(AUTHORS).join(", ")}); add them to AUTHORS in src/lib/blog-schema.mjs`);
  if (tags.length === 0) errors.push("tags are missing (at least one)");
  if (!text(data.category)) errors.push("category is missing");
  else if (!ALL_CATEGORIES.includes(text(data.category))) errors.push(`category "${text(data.category)}" must be one of: ${ALL_CATEGORIES.join(", ")}`);
  if (!cover) errors.push("a cover image is missing (featuredImage or cover)");
  if (!coverAlt) errors.push("cover alt text is missing (featuredImageAlt or coverAlt)");
  if (!hasState) errors.push("published state is missing: set draft and/or published explicitly");
  if (!(cta in CTAS)) errors.push(`cta "${cta}" must be one of: ${Object.keys(CTAS).join(", ")}`);

  const faq = Array.isArray(data.faq)
    ? data.faq.filter((item) => item && text(item.question) && text(item.answer)).map((item) => ({ question: text(item.question), answer: text(item.answer) }))
    : [];
  const stats = readingStats(body);

  const post = {
    title: text(data.title),
    slug: text(data.slug) || fileSlug,
    date,
    lastModified,
    author: text(data.author),
    authorName: authorName(text(data.author)),
    category: text(data.category),
    tags,
    description,
    excerpt: text(data.excerpt) || description,
    seoTitle: text(data.seoTitle) || `${text(data.title)} | Impact Loop`,
    metaDescription: text(data.metaDescription) || description,
    featuredImage: cover,
    featuredImageAlt: coverAlt,
    faq,
    cta: cta in CTAS ? cta : DEFAULT_CTA,
    draft: data.draft === true,
    published: data.draft !== true && data.published !== false,
    body,
    readingMinutes: stats.minutes,
    wordCount: stats.words,
  };
  return { post, errors };
}

export function sortNewestFirst(posts) {
  return [...posts].sort((a, b) => (a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1));
}

/** Internal links in a Markdown body: [text](/path) and ![alt](/path). External and anchor links are skipped. */
export function internalLinks(body) {
  const links = [];
  const pattern = /(!?)\[([^\]]*)\]\(\s*(\/[^)\s]*)(?:\s+"[^"]*")?\s*\)/g;
  for (const match of String(body).matchAll(pattern)) {
    links.push({ image: match[1] === "!", text: match[2], href: match[3] });
  }
  return links;
}

/** Dollar amounts such as $5,000 or $ 15k. Published posts must not carry any. */
export function dollarAmounts(textValue) {
  return [...String(textValue).matchAll(/\$\s?\d[\d,.]*\s?[kKmM]?/g)].map((match) => match[0].trim());
}
