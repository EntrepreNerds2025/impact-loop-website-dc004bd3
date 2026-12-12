import { useStoryMeta } from "@/hooks/useStoryMeta";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import { Invitation, Kicker, Rows } from "@/components/studio/Story";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "@/components/studio/Story.module.css";
import production from "@/assets/studio/on-set.webp";
import community from "@/assets/featured/black-creek.webp";
import trades from "@/assets/reels/employnext.webp";
import training from "@/assets/featured/cafcan.webp";

const choices = [
  { need: "Make a film", title: "Cinematic Impact Films", description: "Follow a program through the eyes of the people in it. Start with a short documentary and take home clips for your partners and channels.", image: production, to: "/cinematic-impact-films" },
  { need: "Share a program", title: "Impact Media Hub", description: "Give partners a single link with the film, photos, participant voices and results from your program.", image: community, to: "/impact-media-hub" },
  { need: "Report on outcomes", title: "The Impact Loop Standard", description: "Explore our pilot method for tracking change over time. Try the scoring example before planning your first report.", image: trades, to: "/impact-standard" },
  { need: "Build team skills", title: "ADAPT AI Training", description: "Find where AI can save your team time in day-to-day communications. Start with a short readiness assessment.", image: training, to: "/adapt-ai-training" },
];

const directory = [
  { title: "Impact Readiness Snapshot", desc: "Bring a report or a program idea to a free 45-minute diagnostic. Identify the strongest evidence you already have and decide what to collect next.", href: "/bookings?type=strategy", label: "Book a free snapshot" },
  { title: "Cinematic Impact Films", desc: "A 60–180 second documentary, short edits, interviews and a sharing kit for recruitment, fundraising and stakeholder updates.", href: "/cinematic-impact-films", label: "Explore film production" },
  { title: "Signature Productions", desc: "A multi-location production for galas, capital campaigns and anniversaries, with original music, archival research, motion graphics and a premiere master.", href: "/signature-production", label: "Plan a premiere" },
  { title: "Impact Media Hub", desc: "Put the assets from a campaign or program on a branded page your team can keep sharing. Includes setup and monthly hosting.", href: "/impact-media-hub", label: "See the hubs" },
  { title: "Impact Content Engine", desc: "Repurpose your film, interviews and program updates into monthly clips and posts through the Impact Visibility System.", href: "/impact-visibility-system", label: "Explore ongoing content" },
  { title: "Impact Communication OS", desc: "Ongoing strategy, production and distribution across your organization. Coordinate funder updates, internal communications and partner materials.", href: "/bookings?type=visibility", label: "Discuss a communications plan" },
  { title: "Workshops & Training", desc: "Learn to recognize a good story, interview participants and plan content in-house. We run individual workshops and recurring sessions.", href: "/bookings?type=story-capture", label: "Discuss a workshop", lane: "Nonprofits" },
  { title: "ADAPT AI Training", desc: "Choose a practical advisory session or a training day focused on the work your team does every week.", href: "/adapt-ai-training", label: "Explore ADAPT" },
  { title: "Strategic Advisory", desc: "Work directly with Rovonn on executive positioning, stakeholder strategy and communications decisions through a monthly advisory partnership.", href: "/bookings?type=strategy", label: "Meet Rovonn", lane: "Corporate" },
  { title: "Impact Technology Solutions", desc: "Plan a custom app or reporting platform around your team’s workflows, including integration with the systems you use today.", href: "/contact", label: "Describe your project", lane: "Corporate" },
];

export default function Services() {
  useStoryMeta("Services", "Explore film production, impact measurement, media hubs and training for nonprofits and companies.", "/services");
  const [index, setIndex] = useState(0);
  const [lane, setLane] = useState("All");
  const selected = choices[index];

  return (
    <StudioLayout>
      <section className={ui.shell + " " + s.split}>
        <div>
          <Kicker>Services</Kicker>
          <h1 className={layout.display}>What do you <em>need?</em></h1>
          <div className={s.goals} role="group" aria-label="Choose a project goal">
            {choices.map(({ need }, i) => (
              <button key={need} aria-pressed={i === index} onClick={() => setIndex(i)} aria-controls="suggestion">
                <small>0{i + 1}</small>{need}<ArrowRight />
              </button>
            ))}
          </div>
        </div>
        <div id="suggestion" aria-live="polite" aria-atomic="true">
          <Link to={selected.to} className={s.suggestion}>
            <img key={selected.image} src={selected.image} alt="" />
            <div key={selected.title}>
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
              <span className={ui.underline}>Explore service <ArrowUpRight /></span>
            </div>
          </Link>
        </div>
      </section>
      <section className={layout.paper} id="all-services">
        <div className={ui.shell + " " + layout.chapter}>
          <div>
            <Kicker>Service directory</Kicker>
            <h2>Explore all services</h2>
            <div className={s.filters} role="group" aria-label="Organization type">
              {["All", "Nonprofits", "Corporate"].map(item => (
                <button key={item} aria-pressed={item === lane} onClick={() => setLane(item)}>{item}</button>
              ))}
            </div>
          </div>
          <Rows items={directory.filter(item => !item.lane || lane === "All" || item.lane === lane)} />
        </div>
      </section>
      <Invitation heading="Still deciding where to start?" label="Book a free snapshot" to="/bookings?type=strategy" />
    </StudioLayout>
  );
}
