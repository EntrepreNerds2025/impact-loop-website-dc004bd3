import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import FilmDialog from "@/components/shared/FilmDialog";
import { useVisibleMotion } from "@/hooks/useVisibleMotion";
import { trackEvent } from "@/lib/analytics";
import { featuredStories } from "./featuredStories";
import blackCreekLogo from "@/assets/logos/black-creek.png";
import employNextLogo from "@/assets/logos/employnext.png";
import lakeridgeLogo from "@/assets/logos/lakeridge.png";
import cafcanLogo from "@/assets/logos/cafcan.png";
import styles from "./Home.module.css";

const count = featuredStories.length;

function dataSaver() {
  if (typeof navigator === "undefined") return true;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return connection?.saveData || connection?.effectiveType?.includes("2g") || false;
}

function FilmCarousel() {
  const { ref, visible, reduced } = useVisibleMotion<HTMLElement>();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(dataSaver);
  const [watching, setWatching] = useState(false);
  const [failed, setFailed] = useState(false);
  const ring = useRef<SVGCircleElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const story = featuredStories[index];
  const playing = !reduced && !paused && visible && !watching && !failed;

  useEffect(() => {
    const player = video.current;
    if (!player || !story) return;
    if (!playing) {
      if (!player.paused) player.pause();
      return;
    }

    // No video source is attached until playback is allowed. Explicit play also
    // handles users returning to the section after scrolling or watching a film.
    if (!player.getAttribute("src")) {
      player.src = window.matchMedia("(max-width: 700px)").matches ? story.mobileClip : story.clip;
    }
    let active = true;
    player.play().catch(error => {
      if (active && error.name !== "AbortError") setPaused(true);
    });
    return () => { active = false; };
  }, [playing, story]);

  if (!story) return null;
  const { name, title, slug, description, study, frame, runtime } = story;
  function select(next: number) {
    if ((next + count) % count === index) return;
    setFailed(false);
    setIndex((next + count) % count);
  }

  return (
    <section ref={ref} className={styles.hero} aria-label="Featured films" aria-roledescription="carousel"
      onTouchStart={({ touches }) => {
        const touch = touches[0];
        gesture.current = touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchEnd={({ changedTouches }) => {
        if (!gesture.current) return;
        const dx = changedTouches[0].clientX - gesture.current.x;
        const dy = changedTouches[0].clientY - gesture.current.y;
        if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) select(index + (dx < 0 ? 1 : -1));
        gesture.current = null;
      }}>
      <div className={styles.scene} aria-hidden="true">
        <div className={styles.shot} key={slug}>
          <img src={frame} alt="" width="1600" height="900" loading="eager" />
          {!reduced && !failed && <video ref={video} muted playsInline loop preload="none" tabIndex={-1}
            disablePictureInPicture onError={() => setFailed(true)}
            onTimeUpdate={({ currentTarget }) => {
              if (ring.current && currentTarget.duration) {
                ring.current.style.strokeDashoffset = String(1 - currentTarget.currentTime / currentTarget.duration);
              }
            }}
            onPlaying={event => { event.currentTarget.dataset.ready = "true"; }} />}
        </div>
      </div>
      <div className={styles.shell}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}><span className={styles.mark} />Production for nonprofits &amp; organizations</p>
          <h1><span>Show what</span>{" "}<em>changed.
            <svg viewBox="0 0 410 56" aria-hidden="true" fill="none">
              <path d="M4 40C77 22 201 10 297 19C390 28 365 53 342 40C316 25 359 3 406 9"
                pathLength="1" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </em></h1>
          <p className={styles.intro}>We produce events, tell stories on video, document program impact and create content for nonprofits and organizations.</p>
          <a href="#work" className={styles.explore}>Explore our work <ArrowDown size={18} /></a>
        </div>
        <div className={styles.console}>
          <FilmDialog featured vimeoId={study.heroVimeoId} category={study.client} onOpenChange={setWatching}
            title={title} description={description} slug={slug} hubLink={study.hubLink}>
            <button className={styles.watch} aria-label={`Watch ${title} by Impact Loop`}>
              <span className={styles.play}><Play size={23} fill="currentColor" aria-hidden /></span>
              <span aria-live="polite" aria-atomic="true">
                <span className={styles.caption} key={slug}>
                  <span className={styles.meta}>Watch film &nbsp; / &nbsp; {runtime}</span>
                  <strong>{name} <span>·</span> {title}</strong>
                </span>
              </span>
            </button>
          </FilmDialog>
          <div className={styles.controls}>
            <button className={styles.circle} aria-label="Previous film" onClick={() => select(index - 1)}><ArrowLeft /></button>
            <div className={styles.track}>
              {featuredStories.map((item, i) => (
                <button key={item.slug} aria-label={`Show ${item.name}`} aria-pressed={index === i}
                  onClick={() => select(i)}>
                  <img src={item.poster} alt="" width={80} height={48} />
                </button>
              ))}
            </div>
            <button className={styles.circle} aria-label="Next film" onClick={() => select(index + 1)}><ArrowRight /></button>
            {!reduced && !failed && (
              <button className={styles.toggle} aria-label={paused ? "Resume preview" : "Pause preview"}
                onClick={() => setPaused(value => !value)}>
                <svg key={slug} className={styles.progress} viewBox="0 0 44 44" aria-hidden="true">
                  <circle ref={ring} cx="22" cy="22" r="21" pathLength="1" fill="none"
                    stroke="currentColor" strokeWidth="1.8" strokeDasharray="1" strokeDashoffset="1" />
                </svg>
                {paused ? <Play size={17} fill="currentColor" /> : <Pause size={17} fill="currentColor" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedFilms() {
  return (
    <>
      <FilmCarousel />
      <div className={`${styles.shell} ${styles.clients}`}>
        <p className={styles.meta}>Organizations<br />we’ve worked with</p>
        <img src={blackCreekLogo} alt="Black Creek" />
        <img src={employNextLogo} alt="EmployNext" />
        <img src={lakeridgeLogo} alt="Lakeridge Health" />
        <img src={cafcanLogo} alt="CAFCAN" />
      </div>
    </>
  );
}

export function SelectedWork() {
  const [highlight, setHighlight] = useState(0);
  return (
    <section className={styles.work} id="work" aria-labelledby="work-title">
      <div className={styles.shell}>
        <p className={styles.eyebrow}>Selected work</p>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h2 id="work-title">Where the films <em>went next.</em></h2>
          <Link className={styles.underline} to="/work">Full portfolio <ArrowUpRight /></Link>
        </div>
        <div className={styles.cards}>
          {featuredStories.map(({ name, still, slug, summary, sector }, i) => (
            <Link key={slug} to={`/work/${slug}`} className={styles.project}
              data-current={highlight === i}
              onFocus={() => setHighlight(i)}
              onPointerEnter={() => setHighlight(i)}
              onClick={() => trackEvent("featured_case_click", { slug })}>
              <div className={styles.still}>
                <img src={still} alt="" loading="lazy" />
                <span aria-hidden="true" className={styles.meta}>0{i + 1} &nbsp; / &nbsp; {sector}</span>
              </div>
              <h3>{name} <ArrowUpRight aria-hidden="true" /></h3>
              <p>{summary}</p>
              <span className={styles.read}>Read case study <ArrowRight size={17} /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
