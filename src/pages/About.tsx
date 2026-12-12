import { useStoryMeta } from "@/hooks/useStoryMeta";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronsLeftRight } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import { Invitation, Kicker } from "@/components/studio/Story";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "@/components/studio/Story.module.css";
import portrait from "@/assets/studio/founder.webp";
import setup from "@/assets/studio/setup.webp";
import interview from "@/assets/featured/interview.webp";

export default function About() {
  useStoryMeta("About Rovonn Russell and Impact Loop", "Meet the Toronto filmmaker behind Impact Loop’s documentaries and impact reporting for nonprofits, healthcare teams and their partners.", "/about");
  const [split, setSplit] = useState(46);
  return (
    <StudioLayout>
      <section className={ui.shell + " " + s.split}>
        <div>
          <Kicker>About Impact Loop</Kicker>
          <h1 className={layout.display}>Meet <br />Rovonn <em>Russell.</em></h1>
          <p className={layout.body}>Founder and storytelling director. Based in Toronto, working with nonprofits, healthcare teams and their partners across Canada.</p>
          <div className={s.actions}>
            <Link className={ui.action} to="/bookings">Talk with Rovonn <ArrowUpRight /></Link>
            <a href="#on-set" className={ui.underline}>Behind the scenes</a>
          </div>
        </div>
        <div className={s.portrait}>
          <svg viewBox="0 0 600 540" aria-hidden="true">
            {Array.from({ length: 13 }, (_, i) =>
              <ellipse key={i} cx="300" cy="290" rx="326" ry={117 + i * 5} transform={`rotate(${-45 + i * 2} 300 290)`} />)}
          </svg>
          <img src={portrait} alt="Rovonn Russell, founder of Impact Loop" />
        </div>
      </section>
      <section id="on-set" className={layout.paper}>
        <div className={ui.shell}>
          <div className={layout.chapter}>
            <div><Kicker>Behind the scenes</Kicker><h2>From the first conversation to the final frame</h2></div>
            <div className={s.prose}>
              <p>Over more than a decade in documentary filmmaking and communications, Rovonn kept meeting teams who could count how many people came through the door. It was harder to show what those people took home.</p>
              <p>He founded Impact Loop to help teams answer that question. Every client works directly with him on the story, the shoot and the edit. For larger projects, he brings in a Toronto crew of cinematographers, sound engineers, lighting specialists, composers and motion designers.</p>
            </div>
          </div>
          <figure className={s.comparison}>
            <div>
              <img loading="lazy" src={interview} alt="A seated interview in a trades training centre from the EmployNext film" />
              <img loading="lazy" src={setup} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} alt="Lighting and camera equipment on set at a trades training centre" />
              <span style={{ left: split + "%" }}><ChevronsLeftRight /></span>
              <input type="range" min="0" max="100" value={split} aria-label="Compare the set with the finished film" aria-valuetext={`${split}% behind the scenes`} onChange={event => setSplit(Number(event.target.value))} />
            </div>
            <figcaption>
              <p>Drag to compare the set and the finished film.</p>
              <Link className={ui.underline} to="/work/employnext-youth-trades">See EmployNext’s story <ArrowUpRight /></Link>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className={ui.shell + " " + layout.chapter}>
        <div><Kicker>Working together</Kicker><h2>Where our work goes</h2></div>
        <div className={s.prose}>
          <p>For Lakeridge Health, the question was what belonging feels like at work. For Black Creek Community Health Centre, it was how cultural events help neighbours connect. A participant’s own account can bring that difference into a boardroom.</p>
          <p>We help staff identify those moments, plan interviews and organize the material so it’s ready for the next grant application, partner meeting or community event.</p>
          <Link to="/work" className={ui.underline}>Explore the film library <ArrowUpRight /></Link>
        </div>
      </section>
      <Invitation heading="What’s happening in your community?" label="Plan a conversation" to="/bookings?type=story-capture" />
    </StudioLayout>
  );
}
