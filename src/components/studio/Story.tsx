import { type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "./Story.module.css";

export function Kicker({ children }: { children: ReactNode }) {
  return <p className={ui.eyebrow}><span className={ui.mark} />{children}</p>;
}

export function Invitation({ heading, to, label }: { heading: string; to: string; label: string }) {
  return (
    <section className={layout.invite}>
      <div className={ui.shell}>
        <h2>{heading}</h2>
        <Link className={ui.action} to={to}>{label} <ArrowRight /></Link>
      </div>
    </section>
  );
}

export function Rows({ items }: { items: { title: string; desc: string; href?: string; label?: string }[] }) {
  return <div className={s.rows}>
    {items.map(({ title, desc, href, label }) => (
      <details key={title}>
        <summary>{title}</summary>
        <div>
          <p>{desc}</p>
          {href && <Link to={href} className={ui.underline}>{label} <ArrowUpRight /></Link>}
        </div>
      </details>
    ))}
  </div>;
}
