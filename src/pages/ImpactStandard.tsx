import { useEffect } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import LoopArtwork from "@/components/shared/LoopArtwork";
import StudioLayout from "@/components/layout/StudioLayout";
import ScoreExample from "@/components/standard/ScoreExample";
import { resetSEO, setSEO } from "@/lib/seo";
import ui from "@/components/home/Home.module.css";
import studio from "@/components/shared/Studio.module.css";
import s from "@/components/standard/Standard.module.css";

const steps = [
  ["Capture a moment", "A staff member records an observation during a session, tags the skill and rates the moment from 1 to 5. A short voice note preserves what actually happened."],
  ["Follow change over time", "The score combines ratings across sessions. Recent observations carry more weight. Staff can compare scores with the previous quarter and see how many observations support each one."],
  ["Check the evidence", "Staff compare their observations with participants’ self-assessments. When the two perspectives differ, the team can ask why before drawing conclusions."],
  ["Prepare the report", "Pair changes in scores with anonymized observations, participant counts and the method used. Staff can trace a result back to the dated observations behind it."],
];

const pillars = [
  ["Identity", "Self-awareness, confidence and personal integrity"],
  ["Character", "Integrity, accountability and resilience"],
  ["Relationships", "Communication, trust and healthy conflict"],
  ["Service", "Empathy, initiative and teamwork"],
  ["Purpose", "Goal-setting, gifts and talents"],
];

const questions = [
  ["What does the score measure?", "A pillar score summarizes staff observations in one area of development. The score in the example uses five observations from the published specification. The change between scores 91 days apart is the quarterly growth measure. A pillar without observations has no score."],
  ["How does the calculation work?", "Multiply each effective rating by its weight, divide the sum by the total weight, then multiply by 20. A 30-day-old observation has half the weight of one made today. Neutral observations carry half weight again. A setback receives a rating of 1 with no reduction for direction."],
  ["How much evidence supports a score?", "Fewer than three observations give an emerging picture. Three to nine are developing evidence. Ten or more reach the strong evidence tier. These labels tell you how many observations back the score. They cannot establish that the program caused a change."],
  ["How can staff check a report?", "The pilot uses a dated, append-only record. Each correction creates a new entry. The team can check earlier versions and compare independent staff ratings of the same session as data accumulates."],
  ["What informed the design?", "Impact Loop reviewed 43 sector reports, mapped 8 funder frameworks and studied more than 20 measurement platforms and methodologies. The published specification explains the assumptions, scoring rules and plans for validation."],
  ["What is still being tested?", "Version 1.0 is in pilot use. Studies of agreement between staff and comparisons with other measures are still underway. A participant’s score alone cannot establish a verified outcome. Network benchmarks require more organizations using comparable indicators."],
];

const partnership = [
  ["Plan and assess", "Bring an example of how you report today. We’ll map the questions your funders ask, identify gaps and agree on the outcomes you want to track."],
  ["Configure and train", "Together we define indicators, rating guidelines and consent procedures. Impact Loop sets up the platform, connects existing tools and trains staff."],
  ["Run a pilot term", "Your program lead and frontline staff record observations during ordinary sessions, including setbacks. A typical entry takes about 15 seconds."],
  ["Review and report", "Review staff agreement and participant feedback, then prepare a report for funders and a shorter version for families. Use the findings to plan the next term."],
];

export default function ImpactStandard() {
  useEffect(() => {
    setSEO({
      title: "The Impact Loop Standard | Program impact measurement",
      description: "Explore the Impact Loop Standard, a pilot method for turning frontline observations into measurable changes and transparent reports for funders.",
      ogType: "article",
      path: "/impact-standard",
    });
    return resetSEO;
  }, []);

  return (
    <StudioLayout>
      <div className={ui.shell}>
        <div className={s.hero}>
          <div>
            <p className={ui.eyebrow}><span className={ui.mark} />The Impact Loop Standard · Pilot</p>
            <h1 className={studio.display}>Beyond <em>attendance.</em></h1>
            <p className={studio.body}>Who spoke up for the first time? Who helped a younger teammate? The Standard helps staff record these moments, track growth across a term and show funders what changed.</p>
            <div className={s.actions}>
              <Link to="/bookings?type=strategy" className={ui.action}>Free Impact Readiness Snapshot <ArrowRight /></Link>
              <a href="#how-it-works" className={ui.underline}>How it works</a>
            </div>
            <p className={s.disclosure}>The interactive example uses fictional observations from a youth program. The method is being tested with pilot partners.</p>
          </div>
          <ScoreExample />
        </div>
      </div>
      <div id="how-it-works" className={studio.paper}>
        <div className={ui.shell}>
          <section className={studio.chapter}>
            <div><p className={ui.eyebrow}>How it works</p><h2>From a staff note to a quarterly report</h2></div>
            <dl className={studio.deliverables}>
              {steps.map(([title, body], i) => <div key={title}><dt>0{i + 1} &nbsp; {title}</dt><dd>{body}</dd></div>)}
            </dl>
          </section>
          <section className={studio.chapter}>
            <div>
              <p className={ui.eyebrow}>What staff observe</p>
              <h2>Five areas of growth</h2>
              <p className="mt-4">These are the five pillars in the youth program example. Partners can adapt the indicators to their own programs.</p>
            </div>
            <dl className={studio.deliverables}>
              {pillars.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}
            </dl>
          </section>
        </div>
      </div>
      <div className={ui.shell}>
        <section className={studio.chapter}>
          <div>
            <p className={ui.eyebrow}>Published methodology</p>
            <h2>How to read the evidence</h2>
            <Link className={ui.underline} to="/impact-standard/spec">Read the specification, v1.0 <ArrowUpRight /></Link>
            <LoopArtwork />
          </div>
          <div className={s.questions}>
            {questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
          </div>
        </section>
      </div>
      <div id="partner-journey" className={studio.paper}>
        <div className={ui.shell}>
          <section className={studio.chapter}>
            <div>
              <p className={ui.eyebrow}>Partner applications</p>
              <h2>Run a pilot with us</h2>
              <p className="mt-5">We’re developing the Standard with Inner City Outreach in Toronto’s Jane and Finch community and the Jean Augustine Centre for Young Women’s Empowerment.</p>
              <p className="mt-4">We welcome youth and community organizations, funders supporting several programs and teams with existing platforms.</p>
              <Link to="/impact-visibility-system" className={ui.underline}>Explore our systems <ArrowUpRight /></Link>
            </div>
            <dl className={studio.deliverables}>
              {partnership.map(([title, body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}
            </dl>
          </section>
        </div>
      </div>
      <section className={studio.invite}>
        <div className={ui.shell}>
          <div><h2>Where can you start?</h2><p className="mt-3">Spend 45 minutes with us and leave with a measurement plan.</p></div>
          <Link className={ui.action} to="/bookings?type=strategy">Book a free snapshot <ArrowRight /></Link>
        </div>
      </section>
    </StudioLayout>
  );
}
