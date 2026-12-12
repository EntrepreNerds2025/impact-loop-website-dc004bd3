import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { BlogPost, formatPostDate, categorySlug } from "@/lib/blog";
import CoverImage from "./CoverImage";
import { AuthorAvatar } from "./AuthorBox";

interface PostCardProps {
  post: BlogPost;
  /** lead: the large card that opens the blog. default: a grid card. compact: related posts. */
  variant?: "default" | "feature" | "lead" | "compact";
  eager?: boolean;
}

/** A post card with its cover as the featured image. The whole card is one link to the post. */
export const PostCard = ({ post, variant = "default", eager = false }: PostCardProps) => {
  const isLead = variant === "lead" || variant === "feature";
  const isCompact = variant === "compact";

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-md border border-[#e6e8ef] bg-white transition-colors hover:border-[#2e44d6] focus-within:border-[#2e44d6] ${isLead ? "lg:grid lg:grid-cols-12" : ""}`}
    >
      <CoverImage post={post} decorative eager={eager} className={isLead ? "aspect-[16/9] lg:col-span-7" : "aspect-[16/9]"} />
      <div className={isLead ? "flex flex-col justify-center gap-3 p-6 md:p-8 lg:col-span-5 lg:p-10" : "flex flex-1 flex-col gap-3 p-5 md:p-6"}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-wider text-[#6b6f7a]">
          <Link
            to={`/blog/category/${categorySlug(post.category)}`}
            className="relative z-10 inline-flex min-h-8 items-center font-semibold text-[#6e3acb] hover:underline"
          >
            {post.category}
          </Link>
          <span className="opacity-50">·</span>
          <span>{post.readingMinutes} min read</span>
        </div>
        <h2
          className={
            isLead
              ? "font-serif text-2xl font-bold leading-tight text-[#1f2233] md:text-4xl lg:text-[2.6rem]"
              : "font-serif text-xl font-bold leading-snug text-[#1f2233] md:text-2xl"
          }
        >
          <Link
            to={`/blog/${post.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus:outline-none group-hover:text-[#2e44d6]"
          >
            {post.title}
          </Link>
        </h2>
        {!isCompact && <p className={isLead ? "leading-relaxed text-[#4b4f5c] md:text-lg" : "leading-relaxed text-[#6b6f7a]"}>{post.excerpt}</p>}
        <div className={`${isLead ? "" : "mt-auto"} flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-sm text-[#6b6f7a]`}>
          <span className="inline-flex items-center gap-2 font-medium text-[#1f2233]">
            <AuthorAvatar author={post.author} size={28} />
            {post.authorName}
          </span>
          <span>{formatPostDate(post.date)}</span>
          {!isCompact && (
            <span className="ml-auto inline-flex items-center gap-1 font-semibold text-[#6e3acb]" aria-hidden="true">
              Read the post
              <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default PostCard;
