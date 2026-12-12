import { useRef, type ReactElement } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trackEvent } from "@/lib/analytics";
import styles from "@/components/home/Home.module.css";

interface FilmDialogProps {
  children: ReactElement;
  title: string;
  category: string;
  description: string;
  vimeoId: string;
  slug?: string;
  hubLink?: string;
  featured?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function FilmDialog({
  children, title, category, description, vimeoId, slug, hubLink, featured, onOpenChange,
}: FilmDialogProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <Dialog onOpenChange={(open) => {
      onOpenChange?.(open);
      if (open) trackEvent(featured ? "featured_film_open" : "film_open", { vimeoId, slug });
    }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className={styles.film} onOpenAutoFocus={(event) => {
        event.preventDefault();
        heading.current?.focus({ preventScroll: true });
      }}>
        <iframe
          className="aspect-video w-full bg-black"
          src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`}
          title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
        />
        <div className="p-5 sm:p-8">
          <p className={styles.eyebrow}>{category}</p>
          <DialogTitle ref={heading} tabIndex={-1} className="my-3 text-2xl outline-none sm:text-4xl">{title}</DialogTitle>
          <DialogDescription className="text-base text-white/80">{description}</DialogDescription>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            {slug && <Link className={styles.action} to={`/work/${slug}`}>Read case study <ArrowRight /></Link>}
            {hubLink && <Link className={styles.underline} to={hubLink}>Media hub <ArrowUpRight /></Link>}
            <Link className={styles.underline} to="/bookings?type=story-capture"
              onClick={() => trackEvent("film_booking_click", { vimeoId })}>
              Plan a film <ArrowUpRight />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
