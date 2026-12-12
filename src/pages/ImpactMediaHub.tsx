import { useStoryMeta } from "@/hooks/useStoryMeta";
import { useState } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { hubs } from "@/data/hubs";
import { Invitation, Kicker, Rows } from "@/components/studio/Story";
import StudioLayout from "@/components/layout/StudioLayout";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "@/components/studio/Story.module.css";
import h from "@/components/hub/Hub.module.css";

const examples = Object.values(hubs);
const questions = [
  { title: "What goes on the page?", desc: "Start with the purpose of your program and its outcomes. Add a film, short interviews, captioned photos, participant quotes, partner credits and a sharing kit. A branded PDF summary is included for board meetings and grant applications." },
  { title: "Can we use material we already have?", desc: "Yes. We review your existing photography, reports and interviews before planning any new filming. Hubs support Vimeo and YouTube, and your team can supply photography in bulk." },
  { title: "How long does it take?", desc: "Most hubs take four to six weeks. We review the material, map out the page, produce any missing stories and prepare your team to share the finished link." },
  { title: "What happens after launch?", desc: "Your team gets a link to share with partners, funders and the people in the story. We can train your team to keep the hub current or arrange quarterly updates to quotes, partner information and results." },
];

export default function ImpactMediaHub() {
  useStoryMeta("Impact Media Hub", "Put a program’s films, photography, voices and results on one page to share with partners and funders.", "/impact-media-hub");
  const [index, setIndex] = useState(0);
  const current = examples[index];
  return (
    <StudioLayout>
      <section className={ui.shell + " " + s.split}>
        <div>
          <Kicker>Impact Media Hub</Kicker>
          <h1 className={layout.display}>One program.<br /><em>One link.</em></h1>
          <p className={layout.body}>Give funders, partners and participants one place to watch the film, hear from the people involved and explore the results.</p>
          <div className={s.actions}>
            <Link className={ui.action} to="/bookings?type=story-capture">Plan a hub <ArrowRight /></Link>
            <Link className={ui.underline} to="/hub/examples">All examples <ArrowUpRight /></Link>
          </div>
        </div>
        <div>
          <div className={h.stack} aria-live="polite">
            {examples.map((hub, i) => (
              <Link key={hub.path} to={hub.path} data-level={(i - index + examples.length) % examples.length}
                aria-hidden={index !== i} tabIndex={index === i ? 0 : -1}>
                <img src={hub.cover} alt="" />
                <div><small>{hub.client}</small><h2>{hub.title}</h2><span>Open hub <ArrowUpRight size={20} /></span></div>
              </Link>
            ))}
          </div>
          <div className={h.picker} role="group" aria-label="Select an example hub">
            {["Black Creek", "CAFCAN", "Newtonbrook"].map((label,i) =>
              <button key={label} aria-pressed={i === index} onClick={() => setIndex(i)}>{label}</button>)}
          </div>
          <span className="sr-only" role="status">{current.title}</span>
        </div>
      </section>
      <section className={layout.paper}>
        <div className={ui.shell + " " + layout.chapter}>
          <div><Kicker>Planning your hub</Kicker><h2>From your archive to a shared resource</h2></div>
          <Rows items={questions} />
        </div>
      </section>
      <Invitation heading="Have a project in mind?" label="Book a Story Capture Call" to="/bookings?type=story-capture" />
    </StudioLayout>
  );
}
