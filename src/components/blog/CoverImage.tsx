import { useState } from "react";
import type { BlogPost } from "@/lib/blog";

interface CoverImageProps {
  post: BlogPost;
  className?: string;
  eager?: boolean;
  /** Decorative inside a card (the title is the link text); described on the post page. */
  decorative?: boolean;
  /** Leave the cover out entirely while the file is missing, instead of showing the placeholder. */
  hideWhenMissing?: boolean;
}

/**
 * A post's cover. Until the file exists in /public/blog/covers, a branded placeholder
 * stands in, so a post never shows a broken image.
 */
export const CoverImage = ({ post, className = "", eager = false, decorative = false, hideWhenMissing = false }: CoverImageProps) => {
  const [failed, setFailed] = useState(!post.featuredImage);
  if (failed && hideWhenMissing) return null;

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#2e44d6] via-[#4838d8] to-[#6e3acb] ${className}`}>
      {failed ? (
        <div className="absolute inset-0 flex flex-col justify-between p-5 text-white md:p-7" aria-hidden={decorative ? true : undefined}>
          <span className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#f7d76a]/20 blur-3xl" />
          <span className="relative text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-[#f7d76a]">{post.category}</span>
          <span className="relative max-w-[18ch] font-serif text-lg italic leading-snug text-white/85 md:text-xl">Impact Loop</span>
          {!decorative && <span className="sr-only">{post.featuredImageAlt}</span>}
        </div>
      ) : (
        <img
          src={post.featuredImage}
          alt={decorative ? "" : post.featuredImageAlt}
          width={1600}
          height={900}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      )}
    </div>
  );
};

export default CoverImage;
