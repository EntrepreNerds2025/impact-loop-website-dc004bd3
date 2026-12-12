import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Download, ExternalLink } from "lucide-react";
import { downloadSinglePhoto } from "@/components/hub/downloads";

export interface MediaItem {
  type: "video" | "photo";
  /** Vimeo ID for videos, URL for photos */
  src: string;
  thumb?: string;
  title?: string;
  caption?: string;
}

interface MediaLightboxProps {
  items: MediaItem[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

const control = "w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors disabled:opacity-30";

export default function MediaLightbox({ items, currentIndex, onClose, onNavigate }: MediaLightboxProps) {
  const [downloading, setDownloading] = useState(false);
  const touch = useRef<{ x: number; y: number }>();
  const opener = useRef<HTMLElement | null>(null);
  const item = currentIndex !== null ? items[currentIndex] : undefined;
  const group = item ? items.flatMap((entry, i) => entry.type === item.type ? [i] : []) : [];
  const position = currentIndex === null ? -1 : group.indexOf(currentIndex);
  const previous = group[position - 1] ?? null;
  const next = group[position + 1] ?? null;

  useEffect(() => {
    if (!item) return;
    const navigate = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && previous !== null) onNavigate(previous);
      if (event.key === "ArrowRight" && next !== null) onNavigate(next);
    };
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, [item, previous, next, onNavigate]);

  return (
    <Dialog.Root open={!!item} onOpenChange={open => { if (!open) onClose(); }}>
      {item && (
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[99] bg-black/95" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed z-[100] inset-0 m-auto w-[96%] max-w-6xl h-fit max-h-[98dvh] overflow-auto flex flex-col items-center gap-3 text-white"
            onOpenAutoFocus={() => { opener.current = document.activeElement as HTMLElement; }}
            onCloseAutoFocus={event => { event.preventDefault(); opener.current?.focus({ preventScroll: true }); }}
          >
            <div className="flex self-end gap-2 px-2 pt-2">
              {item.type === "video" ? (
                <a href={"https://vimeo.com/" + item.src} className={control} target="_blank" rel="noreferrer" aria-label="View on Vimeo"><ExternalLink size={19} /></a>
              ) : (
                <button aria-disabled={downloading} className={control} aria-label="Download photo" onClick={async () => {
                  if (downloading) return;
                  setDownloading(true);
                  await downloadSinglePhoto(item.src, item.title);
                  setDownloading(false);
                }}><Download size={19} /></button>
              )}
              <Dialog.Close className={control} aria-label="Close"><X /></Dialog.Close>
            </div>
            <motion.div key={item.src} initial={{ opacity: .6 }} animate={{ opacity: 1 }} transition={{ duration: .18 }}
              className="w-full flex justify-center"
              onTouchStart={event => {
                const point = event.touches[0];
                touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : undefined;
              }}
              onTouchEnd={event => {
                if (!touch.current || item.type !== "photo") return;
                const point = event.changedTouches[0];
                const dx = point.clientX - touch.current.x;
                const target = dx > 0 ? previous : next;
                if (Math.abs(dx) > 55 && Math.abs(point.clientY - touch.current.y) < 45 && target !== null) onNavigate(target);
                touch.current = undefined;
              }}
            >
              {item.type === "video" ? (
                <iframe
                  src={`https://player.vimeo.com/video/${item.src}?autoplay=1&title=0&byline=0&portrait=0`}
                  className="w-full aspect-video max-h-[70dvh]"
                  allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
                  title={item.title || "Video player"}
                />
              ) : (
                <img src={item.src} alt={item.caption || item.title || "Photo"} className="w-full h-[60dvh] sm:h-[70dvh] object-contain bg-center bg-contain bg-no-repeat"
                  style={item.thumb ? { backgroundImage: `url("${item.thumb}")` } : undefined}
                  onLoad={event => { event.currentTarget.style.backgroundImage = "none"; }} />
              )}
            </motion.div>
            <div className="grid grid-cols-[48px_1fr_48px] items-center text-center w-full px-2 pb-3">
              <button className={control} disabled={previous === null} onClick={() => previous !== null && onNavigate(previous)} aria-label="Previous"><ChevronLeft /></button>
              <div className="px-3" aria-live="polite">
                <Dialog.Title className="text-sm">{item.title || item.caption || "Media"}</Dialog.Title>
                <p className="text-white/70 text-xs mt-1">{position + 1} / {group.length}</p>
              </div>
              <button className={control} disabled={next === null} onClick={() => next !== null && onNavigate(next)} aria-label="Next"><ChevronRight /></button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
