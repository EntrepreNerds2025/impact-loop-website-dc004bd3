/**
 * First step of `npm run build`. Fails the build (exit 1) when a blog post breaks a rule:
 * missing frontmatter, a slug that does not match its filename, a description over 160 characters,
 * a dollar amount or broken internal link in a published post, and the rest listed in validateBlog().
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { appRoutes, loadPosts, publishedOnly, validateBlog } from "./lib/blog-build.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { posts, fileErrors } = loadPosts(join(ROOT, "content", "blog"));
const routes = appRoutes(readFileSync(join(ROOT, "src", "App.tsx"), "utf8"));
const problems = validateBlog({ posts, fileErrors, routes, publicDir: join(ROOT, "public") });

if (problems.length > 0) {
  console.error(`\n[blog] ${problems.length} problem(s) in content/blog:\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error("\n[blog] Fix these and run the build again. See content/blog/_template.md for the required fields.\n");
  process.exit(1);
}

const published = publishedOnly(posts);
console.log(`[blog] ${posts.length} post file(s) checked, ${published.length} published, ${posts.length - published.length} draft or unpublished.`);
