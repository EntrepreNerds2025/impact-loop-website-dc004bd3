import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { trackEvent } from "@/lib/analytics";
import { featuredStories } from "./featuredStories";
import blackCreekLogo from "@/assets/logos/black-creek.png";
import employNextLogo from "@/assets/logos/employnext.png";
import lakeridgeLogo from "@/assets/logos/lakeridge.png";
import cafcanLogo from "@/assets/logos/cafcan.png";
import styles from "./Home.module.css";

const count = featuredStories.length;
const formatNumber = (n: number) => String(n).padStart(2, "0");

function FilmCarousel() {
  const heading = useRef<HTMLHeadingElement>(null);
  const [index, setIndex] = useState(0);
  const story = featuredStories[index];
  if (!story) return null;

  const { title, name, poster, sector, position, description, slug, study } = story;
  const select = (next: number) => setIndex((next + count) % count);

  return (
    <section aria-label="Featured films" aria-roledescription="carousel">
      <Dialog onOpenChange={(open) => open && trackEvent("featured_film_open", { slug })}>
        <DialogTrigger asChild>
          <button className={styles.frame} aria-label={`Watch ${title} by Impact Loop`}>
            <img key={slug} src={poster} alt="" loading="eager" width="1280" height="720"
              style={{ objectPosition: position }} />
            <span className={styles.badge}>Featured film</span>
            <span className={styles.caption}>
              <span className={styles.play}><Play size={22} fill="currentColor" aria-hidden /></span>
              <span aria-live="polite" aria-atomic="true">
                <span className={styles.meta}>{sector} / {name}</span>
                <strong>{title}</strong>
              </span>
            </span>
          </button>
        </DialogTrigger>
        <DialogContent className={styles.film} onOpenAutoFocus={(event) => {
          event.preventDefault();
          heading.current?.focus({ preventScroll: true });
        }}>
          <iframe
            className="aspect-video w-full bg-black"
            src={`https://player.vimeo.com/video/${study.heroVimeoId}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`}
            title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
          />
          <div className="p-5 sm:p-8">
            <p className={styles.eyebrow}>{study.client}</p>
            <DialogTitle ref={heading} tabIndex={-1} className="my-3 text-2xl outline-none sm:text-4xl">{title}</DialogTitle>
            <DialogDescription className="text-base text-white/80">{description}</DialogDescription>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link className={styles.action} to={`/work/${slug}`}>Read case study <ArrowRight /></Link>
              {study.hubLink && <Link className={styles.underline} to={study.hubLink}>Media hub <ArrowUpRight /></Link>}
              <Link className={styles.underline} to="/bookings?type=story-capture"
                onClick={() => trackEvent("film_booking_click", { slug })}>
                Plan a film <ArrowUpRight />
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <div className={styles.controls}>
        <span aria-hidden className="tabular-nums">{formatNumber(index + 1)} <span className="text-white/65">/ {formatNumber(count)}</span></span>
        <div className={styles.track}>
          {featuredStories.map((item, i) => (
            <button key={item.slug} aria-label={`Show ${item.name}`} aria-pressed={index === i}
              onClick={() => select(i)} />
          ))}
        </div>
        <button className={styles.circle} aria-label="Previous film" onClick={() => select(index - 1)}><ArrowLeft /></button>
        <button className={styles.circle} aria-label="Next film" onClick={() => select(index + 1)}><ArrowRight /></button>
      </div>
    </section>
  );
}

export function FeaturedFilms() {
  return (
    <div className={styles.shell}>
      <div className={styles.hero}>
        <div>
          <p className={styles.eyebrow}><span className={styles.mark} />Documentary films &amp; impact reporting</p>
          <h1>Show what<br /><em>changed.</em></h1>
          <p className={styles.intro}>We help nonprofits and their partners tell the story behind the numbers through films, firsthand accounts and reports for funders.</p>
          <a href="#work" className={styles.underline}>Explore our work <ArrowDown /></a>
        </div>
        <FilmCarousel />
      </div>
      <div className={styles.clients}>
        <p className={styles.meta}>Organizations<br />we’ve worked with</p>
        <img src={blackCreekLogo} alt="Black Creek" />
        <img src={employNextLogo} alt="EmployNext" />
        <img src={lakeridgeLogo} alt="Lakeridge Health" />
        <img src={cafcanLogo} alt="CAFCAN" />
      </div>
    </div>
  );
}

export function SelectedWork() {
  return (
    <section className={styles.work} id="work" aria-labelledby="work-title">
      <div className={styles.shell}>
        <p className={styles.eyebrow}>Selected work</p>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h2 id="work-title">Where the films went next</h2>
          <Link className={styles.underline} to="/work">Full portfolio <ArrowUpRight /></Link>
        </div>
        <div className={styles.cards}>
          {featuredStories.map(({ name, still, slug, summary }) => (
            <Link key={slug} to={`/work/${slug}`} className="group flex flex-col items-start"
              onClick={() => trackEvent("featured_case_click", { slug })}>
              <div className="aspect-[1.7] w-full overflow-hidden rounded-md">
                <img className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
                  src={still} alt="" loading="lazy" />
              </div>
              <h3>{name}</h3>
              <p>{summary}</p>
              <span className={styles.underline}>Read case study <ArrowRight /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
