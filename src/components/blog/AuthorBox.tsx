import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { authorInfo } from "@/lib/blog";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** The author's photo, or their initials if the photo is missing. */
export const AuthorAvatar = ({ author, size = 40 }: { author: string; size?: number }) => {
  const info = authorInfo(author);
  const [failed, setFailed] = useState(!info.image);
  return failed ? (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="inline-flex flex-none items-center justify-center rounded-full bg-gradient-to-br from-[#2e44d6] to-[#6e3acb] font-serif text-sm font-bold text-white"
    >
      {initials(info.name)}
    </span>
  ) : (
    <img
      src={info.image}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className="flex-none rounded-full object-cover ring-2 ring-white"
    />
  );
};

/** "Written by" box at the end of a post: photo, name, role, short bio and a link to learn more. */
export const AuthorBox = ({ author }: { author: string }) => {
  const info = authorInfo(author);
  return (
    <aside className="mt-12 flex flex-col gap-5 rounded-md border border-[#e6e8ef] bg-[#fafbfd] p-6 sm:flex-row sm:items-start md:p-8" aria-label="About the author">
      <AuthorAvatar author={author} size={88} />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#6e3acb]">Written by</p>
        <p className="mt-2 font-serif text-2xl font-bold text-[#1f2233]">{info.name}</p>
        {info.role && <p className="text-sm text-[#6b6f7a]">{info.role}</p>}
        {info.bio && <p className="mt-3 leading-relaxed text-[#4b4f5c]">{info.bio}</p>}
        {info.url && (
          <Link to={info.url} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#6e3acb] hover:underline">
            More about {info.name.split(" ")[0]} <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </aside>
  );
};

export default AuthorBox;
