import { useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import FilmDialog from "@/components/shared/FilmDialog";
import FilmPoster from "@/components/shared/FilmPoster";
import { getCaseStudy, getRelatedCaseStudies } from "@/data/caseStudies";
import { filmPoster } from "@/data/filmPosters";
import { setSEO, resetSEO } from "@/lib/seo";
import ui from "@/components/home/Home.module.css";
import s from "@/components/shared/Studio.module.css";

export default function CaseStudy() {
  const { slug = "" } = useParams();
  const study = getCaseStudy(slug);

  useEffect(() => {
    if (study) {
      setSEO({
        title: `${study.title} | Impact Loop Case Study`,
        description: study.tagline,
        ogType: "article",
        path: `/work/${study.slug}`,
      });
    }
    return resetSEO;
  }, [study]);

  if (!study) return <Navigate to="/work" replace />;

  const { title, client, year, category, tagline, heroVimeoId, overview, hubLink,
    theAsk, theApproach, theDeliverables, theResult, partners, gallery, videoTestimonials } = study;
  const { quote, outcomes } = theResult;
  const related = getRelatedCaseStudies(slug);

  return (
    <StudioLayout>
      <div className={ui.shell}>
        <Link to="/work" className={s.back}><ArrowLeft size={17} /> All films</Link>
        <div className={s.caseIntro}>
          <div>
            <p className={ui.eyebrow}>{category} &nbsp; / &nbsp; {year}</p>
            <h1>{title}</h1>
            <p className={s.body}>{tagline}</p>
            <a href="#results" className={ui.underline}>See the results <ArrowRight /></a>
          </div>
          <FilmPoster eager vimeoId={heroVimeoId} title={title} category={client} description={overview} hubLink={hubLink} />
        </div>
      </div>
      <div className={s.paper}>
        <div className={ui.shell}>
          <section className={s.chapter}>
            <div><p className={ui.eyebrow}>The client</p><h2>{client}</h2></div>
            <p>{overview}</p>
          </section>
          {gallery?.[0] && (
            <figure>
              <img src={gallery[0].src} alt={gallery[0].caption} loading="lazy" />
              <figcaption>{gallery[0].caption}</figcaption>
            </figure>
          )}
          {[theAsk, theApproach].map((part, i) => (
            <section className={s.chapter} key={part.headline}>
              <div>
                <p className={ui.eyebrow}>{i ? "Our approach" : "The challenge"}</p>
                <h2>{part.headline}</h2>
              </div>
              <p>{part.body}</p>
            </section>
          ))}
          <section className={s.chapter}>
            <div>
              <p className={ui.eyebrow}>Deliverables</p>
              <h2>What we made</h2>
              {hubLink && <Link to={hubLink} className={ui.underline}>Visit the media hub <ArrowUpRight /></Link>}
            </div>
            <dl className={s.deliverables}>
              {theDeliverables.map(({ title, description }) => (
                <div key={title}><dt>{title}</dt><dd>{description}</dd></div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <section className={ui.shell} id="results">
        <div className={s.chapter}>
          <div><p className={ui.eyebrow}>The result</p><h2>{theResult.headline}</h2></div>
          <p>{theResult.body}</p>
        </div>
        <dl className={s.outcomes}>
          {outcomes.map(({ label, value }) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {quote && (
          <figure className={s.quote}>
            <blockquote>“{quote.text}”</blockquote>
            <figcaption>{quote.name} · {quote.role}</figcaption>
          </figure>
        )}
        {videoTestimonials?.length > 0 && (
          <section className={s.chapter}>
            <div>
              <p className={ui.eyebrow}>Interviews</p>
              <h2>Voices from the project</h2>
              {hubLink && <Link className={ui.underline} to={hubLink}>All interviews <ArrowUpRight /></Link>}
            </div>
            <div className={s.clips}>
              {videoTestimonials.map(clip => (
                <FilmDialog key={clip.vimeoId} vimeoId={clip.vimeoId} title={clip.title}
                  category={client} description={title} hubLink={hubLink}>
                  <button><Play size={17} />{clip.title}</button>
                </FilmDialog>
              ))}
            </div>
          </section>
        )}
        {partners?.length > 0 && (
          <details className={s.partners}>
            <summary>Project partners ({partners.length})</summary>
            <ul>{partners.map(({ name, role }) => (
              <li key={name}>{name}{role && <span> · {role}</span>}</li>
            ))}</ul>
          </details>
        )}
      </section>
      <section className={s.invite}>
        <div className={ui.shell}>
          <h2>Planning a film for your program?</h2>
          <Link className={ui.action} to="/bookings?type=story-capture">Book a Story Capture Call <ArrowRight /></Link>
        </div>
      </section>
      {related.length > 0 && (
        <section className={ui.shell}>
          <div className={s.related}>
            <h2>More case studies</h2>
            <div>
              {related.map(item => (
                <Link key={item.slug} to={`/work/${item.slug}`}>
                  <img loading="lazy" src={filmPoster(item.heroVimeoId)} alt="" width={1280} height={720} />
                  <h3>{item.title} <ArrowUpRight /></h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </StudioLayout>
  );
}
