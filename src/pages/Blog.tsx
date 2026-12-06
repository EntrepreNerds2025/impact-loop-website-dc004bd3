import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { setSEO, resetSEO } from "@/lib/seo";
import { POSTS_PER_PAGE, getAllPosts, getAllTags, getPostsByTag, tagSlug } from "@/lib/blog";
import PostCard from "@/components/blog/PostCard";
import CategoryNav from "@/components/blog/CategoryNav";

const DESCRIPTION =
  "Storytelling, strategy, and practical AI for nonprofits, foundations, and CSR teams. ADAPT cycles in motion, written by Rovonn Russell.";

const HeroSection = () => (
  <section className="relative bg-gradient-to-br from-[#2e44d6] via-[#4838d8] to-[#6e3acb] px-6 py-20 text-white md:px-12 md:py-28">
    <div className="mx-auto max-w-6xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <p className="mb-6 text-xs font-semibold uppercase tracking-[0.32em] text-[#f7d76a]">The Impact Loop Blog</p>
        <h1 className="mb-8 max-w-5xl font-serif text-5xl font-bold leading-[1.0] md:text-7xl lg:text-8xl">
          Storytelling, strategy, and{" "}
          <span className="italic text-[#f7d76a]">practical AI</span> for impact-driven teams.
        </h1>
        <p className="max-w-3xl font-serif text-xl italic leading-relaxed text-white/90 md:text-2xl">
          Field notes from running ADAPT cycles with nonprofits, foundations, and CSR teams. Rooted in real production work, written for the people doing the work.
        </p>
      </motion.div>
    </div>
  </section>
);

const EmptyState = () => (
  <div className="rounded-md border border-[#e6e8ef] bg-white p-12 text-center">
    <p className="mb-6 text-[#6b6f7a]">
      First posts dropping soon. The Nonprofit AI Adoption Workbook is the fastest way to start.
    </p>
    <Link
      to="/nonprofit-ai-workbook"
      className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1f2233] px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#2e44d6]"
    >
      Get the Workbook <ArrowRight size={14} />
    </Link>
  </div>
);

const TagFilter = ({ active }: { active: string }) => {
  const tags = getAllTags();
  if (tags.length === 0) return null;
  const base = "rounded-full border px-3 py-1 text-xs font-medium transition-colors";
  return (
    <nav aria-label="Filter by tag" className="mb-10 flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b6f7a]">Tags</span>
      {tags.map(({ tag, slug, count }) => (
        <Link
          key={slug}
          to={slug === active ? "/blog" : `/blog?tag=${slug}`}
          aria-current={slug === active ? "page" : undefined}
          className={
            slug === active
              ? `${base} border-[#1f2233] bg-[#1f2233] text-white`
              : `${base} border-[#e6e8ef] bg-white text-[#1f2233] hover:border-[#2e44d6] hover:text-[#2e44d6]`
          }
        >
          #{tag.replace(/-/g, " ")} <span className="opacity-50">({count})</span>
        </Link>
      ))}
    </nav>
  );
};

const Pagination = ({ page, pages, tag }: { page: number; pages: number; tag: string }) => {
  if (pages <= 1) return null;
  const href = (n: number) => {
    const params = new URLSearchParams();
    if (tag) params.set("tag", tag);
    if (n > 1) params.set("page", String(n));
    const query = params.toString();
    return query ? `/blog?${query}` : "/blog";
  };
  const link = "inline-flex items-center gap-2 rounded-md border border-[#e6e8ef] bg-white px-4 py-2 text-sm font-semibold text-[#1f2233] hover:border-[#2e44d6]";
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-between gap-4">
      {page > 1 ? <Link to={href(page - 1)} className={link}><ArrowLeft size={14} /> Newer posts</Link> : <span />}
      <span className="text-sm text-[#6b6f7a]">Page {page} of {pages}</span>
      {page < pages ? <Link to={href(page + 1)} className={link}>Older posts <ArrowRight size={14} /></Link> : <span />}
    </nav>
  );
};

const Blog = () => {
  const [params] = useSearchParams();
  const tag = tagSlug(params.get("tag") ?? "");
  const allTags = getAllTags();
  const activeTag = allTags.find((item) => item.slug === tag);
  const posts = activeTag ? getPostsByTag(activeTag.slug) : getAllPosts();
  const pages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get("page")) || 1));
  const visible = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  // Page one of the full list opens with a wide lead card; everything else sits in the grid.
  const showBento = page === 1 && !activeTag;
  const [lead, ...rest] = visible;
  const grid = showBento ? rest : visible;

  useEffect(() => {
    setSEO({
      title: activeTag ? `#${activeTag.tag} | Blog | Impact Loop` : "Blog | Impact Loop",
      description: DESCRIPTION,
      ogType: "website",
      canonical: "https://impactloop.ca/blog",
    });
    return resetSEO;
  }, [activeTag]);

  return (
    <Layout>
      <main>
        <HeroSection />
        <section className="bg-[#fafbfd] px-6 py-16 md:px-12 md:py-24">
          <div className="mx-auto max-w-6xl">
            <CategoryNav />
            <TagFilter active={activeTag?.slug ?? ""} />

            {activeTag && (
              <div className="mb-8 flex flex-wrap items-center gap-3">
                <h2 className="font-serif text-3xl font-bold text-[#1f2233] md:text-4xl">Posts tagged #{activeTag.tag.replace(/-/g, " ")}</h2>
                <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-[#6e3acb] hover:underline">
                  <X size={14} /> Clear
                </Link>
              </div>
            )}

            {posts.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-6">
                {showBento && lead && <PostCard post={lead} variant="lead" eager />}
                {grid.length > 0 && (
                  <div className={`grid gap-6 md:grid-cols-2 ${grid.length >= 3 ? "lg:grid-cols-3" : ""}`}>
                    {grid.map((post) => (
                      <PostCard key={post.slug} post={post} />
                    ))}
                  </div>
                )}
              </div>
            )}

            <Pagination page={page} pages={pages} tag={activeTag?.slug ?? ""} />
          </div>
        </section>
      </main>
    </Layout>
  );
};

export default Blog;
