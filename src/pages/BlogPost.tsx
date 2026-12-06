import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { setSEO, resetSEO } from "@/lib/seo";
import { getPostBySlug, getRelatedPosts, formatPostDate, categorySlug, ctaFor, tagSlug, authorInfo } from "@/lib/blog";
import MarkdownContent from "@/components/blog/MarkdownContent";
import FAQSection from "@/components/blog/FAQSection";
import RelatedPosts from "@/components/blog/RelatedPosts";
import CoverImage from "@/components/blog/CoverImage";
import AuthorBox, { AuthorAvatar } from "@/components/blog/AuthorBox";
import NotFound from "./NotFound";

const SITE_URL = "https://impactloop.ca";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  useEffect(() => {
    if (!post) return;
    setSEO({
      title: post.seoTitle,
      description: post.metaDescription,
      ogType: "article",
      ogImage: post.featuredImage ? `${SITE_URL}${post.featuredImage}` : undefined,
      canonical: `${SITE_URL}/blog/${post.slug}`,
    });
    return resetSEO;
  }, [post]);

  if (!post) return <NotFound />;

  const related = getRelatedPosts(post.slug, 3);
  const cta = ctaFor(post);

  return (
    <Layout>
      <main>
        {!post.published && (
          <div className="bg-[#f7d76a] px-6 py-3 text-center text-sm font-semibold text-[#1f2233]">
            Draft preview. This post is not published: it is hidden from the blog, the RSS feed and the sitemap.
          </div>
        )}
        <article className="bg-white px-6 py-16 md:px-12 md:py-24">
          <div className="mx-auto max-w-3xl">
            <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em]">
              <Link to="/blog" className="text-[#6b6f7a] hover:underline">Blog</Link>
              <span className="text-[#6b6f7a]">/</span>
              <Link to={`/blog/category/${categorySlug(post.category)}`} className="text-[#6e3acb] hover:underline">
                {post.category}
              </Link>
            </nav>

            <h1 className="mb-6 font-serif text-4xl font-bold leading-[1.05] text-[#1f2233] md:text-6xl">{post.title}</h1>

            <p className="mb-8 font-serif text-xl italic leading-relaxed text-[#4b4f5c] md:text-2xl">{post.excerpt}</p>

            <div className="mb-10 flex items-center gap-4 border-t border-[#e6e8ef] pt-6">
              <AuthorAvatar author={post.author} size={48} />
              <div className="text-sm">
                <p>
                  <span className="text-[#6b6f7a]">By </span>
                  <Link to={authorInfo(post.author).url || "/about"} className="font-semibold text-[#1f2233] hover:text-[#2e44d6]">
                    {post.authorName}
                  </Link>
                  {authorInfo(post.author).role && <span className="text-[#6b6f7a]">, {authorInfo(post.author).role}</span>}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[#6b6f7a]">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  <span className="opacity-50">·</span>
                  <span>{post.readingMinutes} min read</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto mb-12 max-w-5xl">
            <CoverImage post={post} eager hideWhenMissing className="aspect-[16/9] rounded-md" />
          </div>

          <div className="mx-auto max-w-3xl">
            <MarkdownContent content={post.body} />

            {post.tags.length > 0 && (
              <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link
                      to={`/blog?tag=${tagSlug(tag)}`}
                      className="inline-block rounded-full border border-[#e6e8ef] px-3 py-1 text-xs font-medium text-[#1f2233] hover:border-[#2e44d6] hover:text-[#2e44d6]"
                    >
                      #{tag.replace(/-/g, " ")}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <AuthorBox author={post.author} />

            <FAQSection faqs={post.faq || []} />

            <section className="mt-12 rounded-md bg-[#1f2233] px-6 py-10 text-white md:px-10" aria-labelledby="post-cta-heading">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#f7d76a]">Next step</p>
              <h2 id="post-cta-heading" className="mb-4 font-serif text-2xl font-bold leading-tight md:text-3xl">
                {cta.heading}
              </h2>
              <p className="mb-6 leading-relaxed text-white/80">{cta.body}</p>
              <Link
                to={cta.href}
                className="inline-flex items-center gap-2 rounded-md bg-[#f7d76a] px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-[#1f2233] transition-colors hover:bg-[#f5cc4d]"
              >
                {cta.label} <ArrowRight size={14} />
              </Link>
              <p className="mt-6 text-sm text-white/70">
                Or start on your own with the{" "}
                <Link to="/nonprofit-ai-workbook" className="font-semibold text-white underline decoration-[#f7d76a] underline-offset-4">
                  free Nonprofit AI Workbook
                </Link>
                .
              </p>
            </section>

            <RelatedPosts posts={related} />

            <div className="mt-12 border-t border-[#e6e8ef] pt-8">
              <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-[#6e3acb] hover:underline">
                <ArrowLeft size={14} /> Back to all posts
              </Link>
            </div>
          </div>
        </article>
      </main>
    </Layout>
  );
};

export default BlogPost;
