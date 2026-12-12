import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Plus } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import FilmPoster from "@/components/shared/FilmPoster";
import { categories, projects, type Project } from "@/data/portfolio";
import { getCaseStudy } from "@/data/caseStudies";
import { setSEO, resetSEO } from "@/lib/seo";
import ui from "@/components/home/Home.module.css";
import s from "@/components/shared/Studio.module.css";

function FilmCard({ film, eager }: { film: Project; eager: boolean }) {
  const { title, category, vimeoId, description, caseStudy, caseStudySlug } = film;
  const study = caseStudySlug ? getCaseStudy(caseStudySlug) : undefined;
  return (
    <article>
      <FilmPoster {...{ title, category, vimeoId, description, eager }} slug={study?.slug} hubLink={study?.hubLink} />
      <p className={ui.eyebrow}>{category}</p>
      <h2>{title}</h2>
      {study ? (
        <Link to={`/work/${study.slug}`} className={ui.underline}>Read case study <ArrowUpRight /></Link>
      ) : caseStudy ? (
        <details className={s.details}>
          <summary>Inside the project <Plus size={18} /></summary>
          <h3>The challenge</h3><p>{caseStudy.problem}</p>
          <h3>Production</h3><p>{caseStudy.process}</p>
          <h3>The result</h3><p>{caseStudy.result}</p>
          <Link to="/bookings?type=story-capture" className={ui.underline}>Plan a film <ArrowUpRight /></Link>
        </details>
      ) : <p className={s.body}>{description}</p>}
    </article>
  );
}

export default function Work() {
  const [params, setParams] = useSearchParams();
  const selected = categories.find(item => item === params.get("category")) ?? "All";
  const filtered = projects.filter(film => selected === "All" || film.category === selected);

  useEffect(() => {
    setSEO({
      title: "Film portfolio | Impact Loop",
      description: "Watch documentary films, program highlights and event stories from Impact Loop. Explore how nonprofits use them in recruitment, reporting and partnerships.",
      ogType: "website",
      path: "/work",
    });
    return resetSEO;
  }, []);

  return (
    <StudioLayout>
      <div className={ui.shell}>
        <section className={s.libraryIntro}>
          <div>
            <p className={ui.eyebrow}><span className={ui.mark} />Our work</p>
            <h1 className={s.display}>Film <em>library.</em></h1>
          </div>
          <p>Meet the people behind the programs. See how each organization uses its film to reach funders, partners and participants.</p>
        </section>
        <div className={s.filters} role="group" aria-label="Filter films by category">
          {categories.map(category => (
            <button key={category} aria-pressed={selected === category}
              onClick={() => setParams(previous => {
                const next = new URLSearchParams(previous);
                if (category === "All") next.delete("category");
                else next.set("category", category);
                return next;
              }, { replace: true })}>
              {category}
            </button>
          ))}
          <span role="status">{filtered.length} films</span>
        </div>
        <div key={selected} className={s.library}>
          {filtered.map((film, index) => <FilmCard key={film.id} film={film} eager={index < 2} />)}
        </div>
      </div>
      <section className={s.invite}>
        <div className={ui.shell}>
          <h2>What story would you like to tell?</h2>
          <Link to="/bookings?type=story-capture" className={ui.action}>Book a Story Capture Call <ArrowRight /></Link>
        </div>
      </section>
    </StudioLayout>
  );
}
