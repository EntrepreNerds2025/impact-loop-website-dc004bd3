import { useStoryMeta } from "@/hooks/useStoryMeta";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { ArrowDown, ArrowUpRight, Play, type LucideIcon } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import { Kicker } from "@/components/studio/Story";
import type { hubs } from "@/data/hubs";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import story from "@/components/studio/Story.module.css";
import s from "./Hub.module.css";

type Hub = (typeof hubs)[keyof typeof hubs];
type Section = { id: string; label: string; icon: LucideIcon };

export function HubLayout({ hub, sections, background, children }: {
  hub: Hub; sections: Section[]; background: ReactNode; children: ReactNode;
}) {
  useStoryMeta(hub.title, hub.description, hub.path);
  const [current, setCurrent] = useState("overview");
  const navigation = useRef<HTMLElement>(null);
  const hasFilm = sections.some(section => section.id === "hero-video");

  useEffect(() => {
    const nodes = sections.map(item => document.getElementById(item.id)).filter(Boolean);
    const hash = window.location.hash.slice(1);
    nodes.find(el => el.id === hash)?.scrollIntoView({ behavior: "instant" });
    const update = () => {
      const active = nodes.filter(el => el.getBoundingClientRect().top <= 110).pop();
      setCurrent(active?.id ?? "overview");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [sections]);

  useEffect(() => {
    const nav = navigation.current;
    const active = nav?.querySelector<HTMLElement>("[aria-current]");
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    // Keep the current anchor in view without moving the document on a long page.
    const left = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
    nav.scrollLeft = left;
  }, [current]);

  return (
    <StudioLayout>
      <section className={ui.shell + " " + s.intro} id="overview">
        <div>
          <Kicker>{hub.client}</Kicker>
          <h1>{hub.title}</h1>
          <p className={layout.body}>{hub.description}</p>
          <div className={story.actions}>
            <a className={ui.action} href={hasFilm ? "#hero-video" : "#clips"}>
              {hasFilm ? "Watch the film" : "Hear from students"} <ArrowDown />
            </a>
            {"study" in hub && <Link className={ui.underline} to={hub.study}>Case study <ArrowUpRight /></Link>}
          </div>
          <details><summary>Program background</summary>{background}</details>
        </div>
        <img src={hub.cover} alt={hub.alt} />
      </section>
      <nav ref={navigation} aria-label="Hub sections" className={s.navigation}>
        {sections.map(({ id, label, icon: Icon }) =>
          <a key={id} href={"#" + id} aria-current={current === id ? "location" : undefined}><Icon size={15} />{label}</a>)}
      </nav>
      <MotionConfig reducedMotion="user">
        <div className={s.content}>{children}</div>
      </MotionConfig>
    </StudioLayout>
  );
}

export function HubFilm({ title, cover, onClick }: { title: string; cover: string; onClick: () => void }) {
  return (
    <section id="hero-video" className="section-dark py-20">
      <div className="container mx-auto px-6 max-w-5xl">
        <h2 className="text-3xl md:text-5xl text-white mb-8 text-center">{title}</h2>
        <button className={s.film} onClick={onClick}>
          <img src={cover} alt="" loading="lazy" />
          <span><Play size={18} fill="currentColor" /> Play film</span>
        </button>
      </div>
    </section>
  );
}
