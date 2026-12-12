import Production from "@/components/studio/Production";
import image from "@/assets/studio/gala-premiere.webp";

const deliverables = [
  {
    title: "Multi-Location Principal Photography",
    desc: "Two to three or more days on location with a director of photography and a team for camera, sound, lighting and production support.",
  },
  {
    title: "Original Score & Sound Design",
    desc: "A custom-composed score that carries the emotional arc of your film, paired with broadcast-grade sound design and mix ready for gala playback.",
  },
  {
    title: "Broadcast Motion Graphics Package",
    desc: "Animated timelines, data visualization, program maps, and funder reveals designed for the premiere screen.",
  },
  {
    title: "Archival Research & Integration",
    desc: "We research archival footage, clear rights and restore existing material for use alongside new footage.",
  },
  {
    title: "Cinema-Grade Color & Finishing",
    desc: "Professional color grading, high-dynamic-range finishing, and a master file set ready for gala projection, broadcast, and large-format display.",
  },
  {
    title: "Multi-Cut Deployment Pack",
    desc: "Gala premiere master plus shorter digital, funder-report, and social cuts engineered for the specific audience and channel of each.",
  },
];

const audiences = [
  "Gala and fundraising centerpiece films",
  "Anniversary milestones (25, 50, 75 years)",
  "Capital campaign launches",
  "Foundation and institutional closings",
  "Board and major-donor cultivation films",
  "Legacy portraits for retiring leaders",
  "Government, UN, and policy-milestone moments",
  "Annual impact reports with cinematic scope",
];

const processSteps = [
  {
    step: "01",
    title: "Discover",
    desc: "An in-depth briefing with leadership, the committee, and key stakeholders. We align on narrative thesis, audience, event context, and the legacy you want this film to leave.",
  },
  {
    step: "02",
    title: "Archive",
    desc: "Archival footage and photo research, interview-subject casting, beneficiary and leadership coordination, location scouting, and rights clearance.",
  },
  {
    step: "03",
    title: "Blueprint",
    desc: "Narrative architecture, emotional-beat mapping, shot lists, storyboards, production schedule, and creative brief, signed off before any camera rolls.",
  },
  {
    step: "04",
    title: "Capture",
    desc: "Multi-location cinematic production with a full creative team. Interviews, B-roll, verite moments, event coverage, captured with the care of a feature documentary.",
  },
  {
    step: "05",
    title: "Compose",
    desc: "An offline edit built around the emotional arc, with parallel tracks for original score composition, motion graphics development, and archival integration.",
  },
  {
    step: "06",
    title: "Finish",
    desc: "Color grading, sound design, music mix, motion graphics polish, and mastering, culminating in a premiere-ready film and a deployment-ready asset library.",
  },
  {
    step: "07",
    title: "Premiere",
    desc: "Technical delivery for your gala or premiere event, plus a strategic rollout plan for the film's life after, funder reports, social, partner channels, and year-over-year use.",
  },
];

const films = ["1143331891", "1174716851", "1140641190", "1135409664", "1174716942", "1168847247"];

export default function SignatureProduction() {
  return <Production signature image={image} deliverables={deliverables} audiences={audiences} process={processSteps} films={films} />;
}
