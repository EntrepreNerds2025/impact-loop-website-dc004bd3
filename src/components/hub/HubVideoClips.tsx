import { Play } from "lucide-react";
import s from "./Hub.module.css";

export interface Clip {
  title: string;
  vimeoId: string;
  previewStart?: number;
}

const posters = import.meta.glob<string>("../../assets/clips/*.webp", { eager: true, import: "default" });

export default function HubVideoClips({ clips, onPlay, className }: {
  clips: Clip[];
  onPlay: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={className ?? "grid grid-cols-1 md:grid-cols-2 gap-8"}>
      {clips.map(clip => {
        const image = posters[`../../assets/clips/${clip.vimeoId}.webp`];
        return (
          <button className={s.clip} key={clip.vimeoId} onClick={() => onPlay(clip.vimeoId)}>
            <span>
              {image && <img loading="lazy" src={image} alt="" />}
              <Play size={20} fill="currentColor" aria-hidden />
            </span>
            {clip.title}
          </button>
        );
      })}
    </div>
  );
}
