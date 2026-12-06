export type BlogCategory = "Storytelling" | "Strategy" | "AI for Impact" | "Case Study" | "Industry Insight";
export type BlogCta = "snapshot" | "story-cuts";

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogPost {
  title: string;
  slug: string;
  date: string;
  lastModified: string;
  author: string;
  authorName: string;
  category: BlogCategory;
  tags: string[];
  description: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  featuredImage: string;
  featuredImageAlt: string;
  faq: BlogFAQ[];
  cta: BlogCta;
  draft: boolean;
  published: boolean;
  body: string;
  readingMinutes: number;
  wordCount: number;
}

export interface AuthorInfo {
  name: string;
  role: string;
  bio: string;
  image: string;
  url: string;
}

export interface CtaInfo {
  href: string;
  label: string;
  heading: string;
  body: string;
}

export declare const SITE_URL: string;
export declare const ALL_CATEGORIES: BlogCategory[];
export declare const AUTHORS: Record<string, AuthorInfo>;
export declare const CTAS: Record<BlogCta, CtaInfo>;
export declare const DEFAULT_CTA: BlogCta;
export declare const DESCRIPTION_MAX: number;
export declare const POSTS_PER_PAGE: number;

export declare function isTemplateFile(fileSlug: string): boolean;
export declare function parseMarkdownFile(raw: string): { data: Record<string, unknown>; body: string; error: string | null };
export declare function categorySlug(category: string): string;
export declare function tagSlug(tag: string): string;
export declare function authorInfo(author: string): AuthorInfo;
export declare function authorName(author: string): string;
export declare function readingStats(body: string): { words: number; minutes: number };
export declare function normalizePost(fileSlug: string, data: Record<string, unknown>, body: string): { post: BlogPost; errors: string[] };
export declare function sortNewestFirst(posts: BlogPost[]): BlogPost[];
export declare function internalLinks(body: string): { image: boolean; text: string; href: string }[];
export declare function dollarAmounts(text: string): string[];
