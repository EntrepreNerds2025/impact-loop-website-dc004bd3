import { Play } from "lucide-react";
import { filmPoster } from "@/data/filmPosters";
import FilmDialog from "./FilmDialog";
import styles from "./Studio.module.css";

type FilmPosterProps = {
  vimeoId: string;
  title: string;
  category: string;
  description: string;
  slug?: string;
  hubLink?: string;
  eager?: boolean;
};

export default function FilmPoster({ eager, ...props }: FilmPosterProps) {
  const poster = filmPoster(props.vimeoId);
  return (
    <FilmDialog {...props}>
      <button className={styles.poster} aria-label={`Watch ${props.title}`}
        onPointerMove={({ currentTarget, pointerType, clientX, clientY }) => {
          if (pointerType !== "mouse") return;
          const { left, top, width, height } = currentTarget.getBoundingClientRect();
          currentTarget.style.setProperty("--x", String((clientX - left) / width - 0.5));
          currentTarget.style.setProperty("--y", String((clientY - top) / height - 0.5));
        }}>
        {poster && <img src={poster} width={1280} height={720} alt="" loading={eager ? "eager" : "lazy"} />}
        <span><Play fill="currentColor" size={16} aria-hidden /> Play film</span>
      </button>
    </FilmDialog>
  );
}
