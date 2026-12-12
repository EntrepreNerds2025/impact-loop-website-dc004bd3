import { useStoryMeta } from "@/hooks/useStoryMeta";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { hubs } from "@/data/hubs";
import { Invitation, Kicker } from "@/components/studio/Story";
import StudioLayout from "@/components/layout/StudioLayout";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "@/components/hub/Hub.module.css";

export default function HubExamples() {
  useStoryMeta("Media hub examples", "Explore community health, employment and youth programs through films, participant accounts and photos.", "/hub/examples");
  return (
    <StudioLayout>
      <section className={ui.shell + " " + s.examples}>
        <Kicker>Program archive</Kicker>
        <h1 className={layout.display}>Media <em>hubs.</em></h1>
        {Object.values(hubs).map(hub => (
          <Link key={hub.path} to={hub.path}>
            <div><img src={hub.cover} alt={hub.alt} /></div>
            <div>
              <p className={ui.eyebrow}>{hub.client}</p>
              <h2>{hub.title}</h2>
              <p className={layout.body}>{hub.description}</p>
              <span className={ui.underline}>Open hub <ArrowUpRight /></span>
            </div>
          </Link>
        ))}
      </section>
      <Invitation heading="Want a hub for your program?" to="/impact-media-hub" label="Explore what’s included" />
    </StudioLayout>
  );
}
