# Impact Loop blog: how posts work

Posts live in `content/blog/<slug>.md`. Start from `content/blog/_template.md` and open a PR with the blog PR template (`.github/PULL_REQUEST_TEMPLATE/blog.md`).

## Publishing a post

1. Write `content/blog/<slug>.md` from the template, with `draft: true` and `published: false`.
2. Open a PR against `main` with the blog PR template. Assign Rovonn and request his review.
3. When Rovonn approves, set `draft: false` and `published: true` in the same PR or a follow-up, and merge.
4. Open the Impact Loop project in Lovable and click **Publish → Publish changes**. Merging alone does not update impactloop.ca.

A post is published only when `draft` is not `true` and `published` is not `false`. Drafts can be read in the Lovable editor preview at `/blog/<slug>` (with a draft banner); they never appear in lists, the RSS feed, the sitemap or the live site.

## What the build checks

`npm run build` runs `scripts/validate-blog.mjs` first and stops on any of these:

- missing required frontmatter (title, slug, date, description, author, tags, category, cover and alt, draft/published state)
- a `slug` that does not match the filename
- a description over 160 characters (`description`, else `metaDescription`, else `excerpt`)
- in published posts: any dollar amount, a broken internal link, an image without alt text, or `cta: story-cuts` before `/impact-story-cuts` exists

Then it writes `public/rss.xml`, builds the app, and runs `scripts/prerender-blog.mjs`, which writes real HTML for `/blog`, every published post and every category (each as `<path>.html` and `<path>/index.html`) and adds published posts to `dist/sitemap.xml`. `npm test` covers the same rules.

## Authors

`author` must be a key in `AUTHORS` in `src/lib/blog-schema.mjs` (today: `rovonn-russell`). That entry holds the name, role, short bio, photo (`/blog/authors/<author>.jpg`, 400 x 400) and profile link used in the byline, the "Written by" box and the article data for search engines. Add a new author there before their first post; the build refuses an unknown author.

## End-of-post call to action

`cta: snapshot` (the default) links to the Free Impact Snapshot at `/bookings?type=strategy`. `cta: story-cuts` links to `/impact-story-cuts` and is refused by the build until that page exists.

## Hosting note

impactloop.ca is served by Lovable. On the live site, real files are served first and any other path falls back to the app; `public/_redirects` is not applied (the `/blogs/*` 301 currently returns the app with a 200). That is why the prerendered pages need no redirect rules.

## Images

One cover per post, named after the post's slug: `/blog/covers/<slug>.jpg`.

- 1600 x 900 px, 16:9, JPG (sRGB, 80 to 85% quality, ideally under 300 KB).
- Keep the subject inside the centre 1200 x 630 px; social previews crop to about 1.91:1.
- Alt text goes in the post's frontmatter (`featuredImageAlt`).
- Until a file is here, the site shows a branded placeholder and leaves the image out of the social preview.

Images inside a post, named after the post's slug: `/blog/inline/<slug>-1.jpg`, `<slug>-2.jpg`, and so on.

Use them in Markdown with alt text, and an optional caption in quotes:

    ![A timeline counting back from event night](/blog/inline/<slug>-1.jpg "Working guide, not a rule.")

- 1600 x 1067 px (3:2) for photos, or 1600 x 900 px (16:9) for diagrams.
- Alt text is required; the build fails on a published post with an image that has none.
- A missing file does not break the build. The image is simply left out until the file arrives.
