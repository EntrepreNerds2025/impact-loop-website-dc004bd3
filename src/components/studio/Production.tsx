import FilmPreview from "./FilmPreview";
import { useStoryMeta } from "@/hooks/useStoryMeta";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { projects } from "@/data/portfolio";
import { getCaseStudy } from "@/data/caseStudies";
import StudioLayout from "@/components/layout/StudioLayout";
import FilmPoster from "@/components/shared/FilmPoster";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import { Invitation, Kicker, Rows } from "./Story";
import s from "./Story.module.css";

interface ProductionProps {
  signature?: boolean;
  image: string;
  deliverables: { title: string; desc: string }[];
  audiences: string[];
  process: { step: string; title: string; desc: string }[];
  films: string[];
}

export default function Production({ signature, image, deliverables, audiences, process, films }: ProductionProps) {
  const heading = signature ? "Signature Productions" : "Cinematic Impact Films";
  const intro = signature
    ? "Bring your history into the room with a premiere film for a gala, anniversary or capital campaign. Keep sharing it through shorter cuts for funders and partners."
    : "A short documentary that puts participants at the centre of your program’s story, with cuts for presentations, campaigns and social channels.";
  useStoryMeta(heading, intro, signature ? "/signature-production" : "/cinematic-impact-films");
  const work = signature ? "signature-work" : "selected-work";

  return (
    <StudioLayout immersive>
      <section className={s.marquee}>
        <img src={image} alt="" />
        {!signature && <FilmPreview />}
        <div className={ui.shell}>
          <Kicker>{heading}</Kicker>
          <h1 className={layout.display}>{signature ? <>Made for the <em>premiere.</em></> : <>In their <br /><em>own words.</em></>}</h1>
          <p className={layout.body}>{intro}</p>
          <div className={s.actions}>
            <Link to="/bookings?type=story-capture" className={ui.action}>{signature ? "Request a signature brief" : "Plan a film"} <ArrowUpRight /></Link>
            <a className={ui.underline} href={"#" + work}>View films <ArrowRight /></a>
          </div>
        </div>
      </section>
      <section className={layout.paper}>
        <div className={ui.shell}>
          <div className={layout.chapter}>
            <div>
              <Kicker>Production</Kicker>
              <h2>What you receive</h2>
              <p className="mt-5">{signature
                ? "For multi-day shoots and programs with 50+ participants, we prepare a written brief. The budget reflects your locations, archives, film length, graphics and screening requirements."
                : "Start with a 60–180 second film. Your team also gets 6–12 short edits to use in communications throughout the year."}</p>
            </div>
            <Rows items={deliverables} />
          </div>
          <div className={layout.chapter}>
            <div><Kicker>Planning</Kicker><h2>Where it works</h2></div>
            <ul className={s.list}>{audiences.map(item => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className={ui.shell + " " + s.screening} id={work}>
        <Kicker>From our portfolio</Kicker>
        <h2>Selected films</h2>
        <div className={s.films}>
          {films.map(id => {
            const film = projects.find(item => item.vimeoId === id);
            if (!film) return null;
            const study = film.caseStudySlug ? getCaseStudy(film.caseStudySlug) : undefined;
            return <article key={id}>
              <FilmPoster vimeoId={id} title={film.title} description={film.description}
                category={film.category} slug={study?.slug} hubLink={study?.hubLink} />
              <h3>{film.title}</h3>
            </article>;
          })}
        </div>
        <Link to="/work" className={ui.underline}>Full portfolio <ArrowUpRight /></Link>
      </section>
      <section className={layout.paper}>
        <div className={ui.shell + " " + layout.chapter}>
          <div>
            <Kicker>The process</Kicker>
            <h2>From brief to screen</h2>
            <Link to={signature ? "/cinematic-impact-films" : "/signature-production"} className={ui.underline}>
              {signature ? "Explore cinematic films" : "Explore signature productions"} <ArrowUpRight />
            </Link>
          </div>
          <Rows items={process.map(step => ({ ...step, title: step.step + "  /  " + step.title }))} />
        </div>
      </section>
      <Invitation heading="Who do you want to reach?" label="Book a Story Capture Call" to="/bookings?type=story-capture" />
    </StudioLayout>
  );
}
