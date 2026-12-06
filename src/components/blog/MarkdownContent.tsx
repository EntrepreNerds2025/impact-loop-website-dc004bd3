import { useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import "./blog-prose.css";

interface MarkdownContentProps {
  content: string;
}

/**
 * Inline images, for example ![Alt text](/blog/inline/<slug>-1.jpg "Optional caption").
 * Lazy loaded, captioned from the title, and left out entirely until the file exists.
 */
const InlineImage = ({ src, alt, title }: { src?: string; alt?: string; title?: string }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <span className="my-10 block">
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="w-full rounded-md"
      />
      {title && <span className="mt-3 block text-center text-sm text-[#6b6f7a]">{title}</span>}
    </span>
  );
};

const components: Components = {
  img: ({ src, alt, title }) => <InlineImage src={typeof src === "string" ? src : undefined} alt={alt} title={title} />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

export const MarkdownContent = ({ content }: MarkdownContentProps) => (
  <div className="il-prose">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[
        rehypeSlug,
        [rehypeAutolinkHeadings, { behavior: "wrap", properties: { className: ["heading-anchor"] } }],
      ]}
      components={components}
    >
      {content}
    </ReactMarkdown>
  </div>
);

export default MarkdownContent;
