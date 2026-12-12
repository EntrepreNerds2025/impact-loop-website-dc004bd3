import Production from "@/components/studio/Production";
import image from "@/assets/reels/black-creek.webp";

const deliverables = [
  { title: "Flagship Impact Film", desc: "60\u2013180 second cinematic documentary capturing real people and real outcomes" },
  { title: "Cutdowns Pack", desc: "6\u201312 short-form edits optimized for LinkedIn, Instagram, and social" },
  { title: "Quote Clips", desc: "Standalone soundbites from interviews, ready for social and presentations" },
  { title: "Partner-Ready Sharing Kit", desc: "Branded assets, thumbnails, and copy for partners and stakeholders to share" },
  { title: "Impact Media Hub Add-on", desc: "Optional always-on media hub for ongoing story distribution" },
];

const audiences = [
  "Nonprofit fundraising & donor trust",
  "CSR and partnership storytelling",
  "Program launches & community initiatives",
  "Employer brand & community credibility",
];

const processSteps = [
  { step: "01", title: "Diagnose", desc: "We audit your current story assets and identify the biggest trust gaps." },
  { step: "02", title: "Blueprint", desc: "Story strategy, interview plan, and shot list tailored to your audience." },
  { step: "03", title: "Capture", desc: "On-location documentary filming with real people, real settings, real moments." },
  { step: "04", title: "Produce", desc: "Cinematic editing, color grading, and sound design to broadcast standard." },
  { step: "05", title: "Deploy", desc: "Strategic deployment guidance for stakeholders, partners, and platforms." },
];

const films = ["1174716942", "1174716851", "1135409664", "1143331891", "1140641190", "1168847247"];

export default function CinematicImpactFilms() {
  return <Production image={image} deliverables={deliverables} audiences={audiences} process={processSteps} films={films} />;
}
