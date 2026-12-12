import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  FileText,
  HeartHandshake,
  Mail,
  MessageSquareText,
  PenLine,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import { Kicker } from "@/components/studio/Story";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";
import s from "@/components/studio/Story.module.css";

import { supabase } from "@/integrations/supabase/client";
import { setSEO, resetSEO } from "@/lib/seo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import boardroomFundersPhoto from "@/assets/studio/boardroom-funders.webp";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08 },
  }),
};

const ADAPT_ADVISORY_BOOKING_URL =
  import.meta.env.VITE_ADAPT_ADVISORY_BOOKING_URL || "/bookings?type=adapt-advisory";

const getAdaptAdvisoryBookingLink = (session: string) =>
  `${ADAPT_ADVISORY_BOOKING_URL}${ADAPT_ADVISORY_BOOKING_URL.includes("?") ? "&" : "?"}session=${session}`;

function trackAdaptEvent(eventName: string, payload?: Record<string, unknown>) {
  if (typeof window === "undefined") return;

  const win = window as Window & {
    gtag?: (...args: unknown[]) => void;
    plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
    dataLayer?: unknown[];
  };

  win.gtag?.("event", eventName, payload || {});
  win.plausible?.(eventName, payload ? { props: payload } : undefined);
  win.dataLayer?.push({ event: eventName, ...(payload || {}) });
}

const painPoints = [
  {
    icon: Clock,
    title: "Too much work, not enough time",
    desc: "Reports, emails, updates, proposals, and follow-ups keep piling up while the team is already stretched.",
  },
  {
    icon: MessageSquareText,
    title: "Your impact is hard to explain",
    desc: "The work is meaningful, but the story is scattered across notes, meetings, photos, spreadsheets, and memory.",
  },
  {
    icon: ShieldCheck,
    title: "AI feels overwhelming",
    desc: "Your team knows AI matters, but needs clear rules, practical workflows, and confidence using it safely.",
  },
  {
    icon: PenLine,
    title: "Content is inconsistent",
    desc: "Updates, social posts, newsletters, and stakeholder messages depend on whoever has time that week.",
  },
];

const frameworkSteps = [
  {
    letter: "A",
    title: "Assess",
    desc: "Map where your team spends time, where communication gets stuck, and which workflows are ready for AI support.",
  },
  {
    letter: "D",
    title: "Discover",
    desc: "Explore the AI tools and prompts that fit your work, audience, safety needs, and team capacity.",
  },
  {
    letter: "A",
    title: "Apply",
    desc: "Practice using AI inside real tasks like donor updates, report summaries, stakeholder emails, and planning docs.",
  },
  {
    letter: "P",
    title: "Produce",
    desc: "Turn raw materials from programs, meetings, events, and reports into useful content your team can refine and share.",
  },
  {
    letter: "T",
    title: "Transform",
    desc: "Build repeatable systems so AI becomes a thoughtful assistant for communication, not a random tool on the side.",
  },
];

const pageAnchors = [
  { href: "#framework", label: "Framework" },
  { href: "#adapt-score", label: "Readiness Score" },
  { href: "#advisory", label: "Advisory" },
  { href: "#training-day", label: "Training Day" },
  { href: "#use-cases", label: "Use Cases" },
];

const advisoryHelp = [
  {
    icon: Clock,
    title: "Identify Time Drains",
    desc: "Find the repetitive tasks, communication gaps, and workflow bottlenecks slowing your team down.",
  },
  {
    icon: MessageSquareText,
    title: "Map Practical AI Use Cases",
    desc: "Discover where AI can support real work, including content, reporting, internal communication, admin, planning, and stakeholder updates.",
  },
  {
    icon: ClipboardCheck,
    title: "Clarify Tools and Workflows",
    desc: "Understand which AI tools are worth using, what to avoid, and how to create simple workflows your team can actually follow.",
  },
  {
    icon: ShieldCheck,
    title: "Build Confidence",
    desc: "Give leaders and teams a clearer understanding of how to use AI safely, practically, and without losing the human side of the work.",
  },
  {
    icon: Sparkles,
    title: "Create a Next-Step Plan",
    desc: "Leave with a clear opportunity map and recommended next steps for training, implementation, or internal adoption.",
  },
];

const advisoryOffers = [
  {
    name: "ADAPT Clarity Session",
    bestFor:
      "One leader, founder, executive director, business owner, or small team that wants focused direction.",
    format: "60 to 90 minute strategy session",
    outcome: "You leave with a clear AI opportunity map and practical next steps.",
    cta: "Book a Clarity Session",
    event: "adapt_clarity_session_clicked",
    session: "clarity",
  },
  {
    name: "ADAPT Working Session",
    bestFor:
      "Small teams that want to explore AI through real examples from their current work.",
    format: "Half-day working session",
    outcome:
      "You leave with 2 to 3 practical workflows started, plus recommendations for how your team can continue.",
    cta: "Plan a Working Session",
    event: "adapt_working_session_clicked",
    session: "working",
  },
  {
    name: "ADAPT Training Day",
    bestFor: "Organizations ready to train their team and build shared AI confidence.",
    format: "Full-day team training",
    outcome:
      "Your team leaves with shared understanding, practical workflows, templates, and a 30-day action plan.",
    cta: "Bring ADAPT to Your Team",
    event: "adapt_training_day_clicked",
    session: "training-day",
  },
];

const adaptLadder = [
  { step: "01", title: "ADAPT Readiness Score", desc: "Free diagnostic" },
  { step: "02", title: "ADAPT Advisory", desc: "Focused guidance" },
  { step: "03", title: "ADAPT Training Day", desc: "Team activation" },
  { step: "04", title: "ADAPT Implementation", desc: "Custom systems and workflow buildout" },
];

const questions = [
  "Our team understands how AI can help our work.",
  "We currently use AI in daily or weekly tasks.",
  "We have clear rules or guidelines for AI use.",
  "We regularly turn our work into content or updates.",
  "Our team spends too much time on repetitive writing.",
  "Our impact stories are easy to find, organize, and share.",
  "We have systems for donor, client, or stakeholder communication.",
  "Our team feels confident using AI tools safely.",
  "We have workflows for repurposing events, reports, or meetings into content.",
  "We know which tasks AI should and should not handle.",
];

const trainingTimeline = [
  {
    time: "Morning",
    title: "Assess + Align",
    desc: "Clarify where AI can save time, where it needs guardrails, and which communication workflows matter most.",
    outputs: ["AI readiness map", "Workflow priorities", "Team guardrail draft"],
  },
  {
    time: "Midday",
    title: "Discover + Apply",
    desc: "Explore practical tools and prompt patterns, then apply them to real materials from your organization.",
    outputs: ["Reusable prompt bank", "Stakeholder emails", "Donor updates"],
  },
  {
    time: "Afternoon",
    title: "Produce",
    desc: "Turn reports, meetings, events, and program notes into content your team can edit, approve, and publish.",
    outputs: ["Reports", "Social posts", "Content calendars"],
  },
  {
    time: "Final Session",
    title: "Transform",
    desc: "Package the strongest workflows into templates and operating habits the team can keep using after training.",
    outputs: ["Internal templates", "Repurposing system", "Next-step action plan"],
  },
];

const useCases = {
  nonprofits: [
    "Turn program notes into donor updates and board-ready summaries.",
    "Repurpose events, interviews, and reports into newsletter and social content.",
    "Create consistent stakeholder communication without overloading one staff member.",
    "Organize impact stories so they are easier to find, approve, and share.",
  ],
  corporate: [
    "Translate ESG activity into clear internal updates, reports, and campaign content.",
    "Support employee engagement teams with repeatable communication workflows.",
    "Summarize meetings, initiatives, and partner activity into useful briefs.",
    "Create safer AI guidelines for teams working with sensitive stakeholder context.",
  ],
  owners: [
    "Build content systems from client work, meetings, offers, and testimonials.",
    "Draft stronger emails, proposals, service pages, and follow-up sequences.",
    "Save time on repetitive writing while keeping your voice intact.",
    "Create simple operating templates for marketing, sales, and client delivery.",
  ],
};

const orgTypes = ["Nonprofit", "Company", "Corporate / ESG Team", "Business Owner", "Foundation", "Government / Public Sector", "Other"];

type LeadInfo = {
  name: string;
  email: string;
  organization: string;
  role: string;
  organizationType: string;
};

const emptyLead: LeadInfo = {
  name: "",
  email: "",
  organization: "",
  role: "",
  organizationType: "",
};

function getTier(score: number) {
  if (score <= 25) {
    return {
      label: "Behind but ready",
      desc: "Start with the basics: shared language, simple rules, and a few high-value writing workflows your team can practice right away.",
    };
  }
  if (score <= 50) {
    return {
      label: "Exploring",
      desc: "You have momentum. The next step is turning experimentation into safer habits, stronger prompts, and repeatable team workflows.",
    };
  }
  if (score <= 75) {
    return {
      label: "Building",
      desc: "Your team is ready to systemize. Focus on templates, approval paths, content repurposing, and communication standards.",
    };
  }
  return {
    label: "Advanced",
    desc: "You are positioned to scale. The next move is refining governance, training champions, and building durable AI-assisted systems.",
  };
}

const AdaptAITraining = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [quizStep, setQuizStep] = useState(0);
  const [leadInfo, setLeadInfo] = useState<LeadInfo>(emptyLead);
  const [answers, setAnswers] = useState<number[]>(Array(questions.length).fill(3));
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    setSEO({
      title: "ADAPT: AI Training for Impact-Driven Teams | Impact Loop",
      description:
        "ADAPT is Impact Loop's AI training framework for nonprofits, companies, and mission-driven teams who want to save time, communicate better, and turn their work into clear stories, content, and action.",
      ogType: "website",
    });
    return resetSEO;
  }, []);

  const leadComplete = Object.values(leadInfo).every((value) => value.trim().length > 0);

  const score = useMemo(() => {
    const total = answers.reduce((sum, answer) => sum + answer, 0);
    return Math.round(((total - questions.length) / (questions.length * 4)) * 100);
  }, [answers]);

  const tier = getTier(score);
  const quizProgress = completed ? 100 : quizStep === 0 ? 34 : quizStep === 1 ? 68 : 92;

  const updateLead = (key: keyof LeadInfo, value: string) => {
    setLeadInfo((prev) => ({ ...prev, [key]: value }));
  };

  const submitAdaptScore = async () => {
    setCompleted(true);
    if (!leadInfo.email.trim() || !leadInfo.name.trim()) return;
    try {
      await supabase.functions.invoke("send-lead-emails", {
        body: {
          source: "adapt-readiness",
          lead_id: `${leadInfo.email.trim()}-${Date.now()}`,
          submitter: {
            name: leadInfo.name.trim(),
            email: leadInfo.email.trim(),
            organization: leadInfo.organization.trim() || undefined,
          },
          details: {
            Role: leadInfo.role,
            "Organization Type": leadInfo.organizationType,
            Score: `${score}%`,
            Tier: tier.label,
            Recommendation: tier.desc,
            Answers: questions
              .map((q, i) => `${i + 1}. ${q} — ${answers[i]}/5`)
              .join(" | "),
          },
        },
      });
    } catch (err) {
      console.warn("ADAPT lead emails failed", err);
    }
  };

  const downloadSummary = () => {
    const lines = [
      "ADAPT Readiness Summary",
      "",
      `Name: ${leadInfo.name}`,
      `Email: ${leadInfo.email}`,
      `Organization: ${leadInfo.organization}`,
      `Role: ${leadInfo.role}`,
      `Organization Type: ${leadInfo.organizationType}`,
      "",
      `Score: ${score}%`,
      `Tier: ${tier.label}`,
      `Recommendation: ${tier.desc}`,
      "",
      "Readiness Answers",
      ...questions.map((question, index) => `${index + 1}. ${question} - ${answers[index]}/5`),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "adapt-readiness-summary.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderQuestionGroup = (start: number, end: number) => (
    <div className="space-y-5">
      {questions.slice(start, end).map((question, index) => {
        const questionIndex = start + index;
        return (
          <div key={question} className="rounded-lg border border-[#dcdbe3] bg-white/85 p-4 shadow-sm">
            <p className="text-sm font-semibold text-[#2a231c]">{questionIndex + 1}. {question}</p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    const next = [...answers];
                    next[questionIndex] = value;
                    setAnswers(next);
                  }}
                  className={`h-10 rounded-md border text-sm font-semibold transition-all ${
                    answers[questionIndex] === value
                      ? "border-[#403d50] bg-[#403d50] text-white shadow-sm"
                      : "border-[#dcdbe3] bg-[#f7f6f1] text-[#534f5e] hover:border-[#c9955c]"
                  }`}
                  aria-pressed={answers[questionIndex] === value}
                  aria-label={`${question} score ${value}`}
                >
                  {value}
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] uppercase text-[#9b8771]">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <StudioLayout immersive>
      <section className={s.marquee}>
        <img src={boardroomFundersPhoto} alt="" />
        <div className={ui.shell}>
          <Kicker>ADAPT · AI training</Kicker>
          <h1 className={layout.display}>AI with a<br /><em>human touch.</em></h1>
          <p className={layout.body}>A hands-on training day for teams who want to spend less time drafting reports and updates while protecting the people in their stories.</p>
          <div className={s.actions}>
            <a href="#adapt-score" className={ui.action}>Get your ADAPT score <ArrowRight /></a>
            <a href="#training-day" className={ui.underline}>Explore the training day</a>
          </div>
        </div>
      </section>
      <MotionConfig reducedMotion="user">
        <div className={s.guide}>

        <nav className="sticky top-0 z-30 border-b border-[#dcdbe3] bg-[#f7f6f1]/92 backdrop-blur-md" aria-label="ADAPT page sections">
          <div className="container mx-auto flex gap-2 overflow-x-auto px-6 py-3">
            {pageAnchors.map((anchor) => (
              <a
                key={anchor.href}
                href={anchor.href}
                className="whitespace-nowrap rounded-full border border-[#dcdbe3] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#534f5e] transition hover:border-[#5444a5] hover:text-[#101116]"
              >
                {anchor.label}
              </a>
            ))}
          </div>
        </nav>

        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase text-[#5444a5]">Capacity before tools</p>
              <h2 className="font-serif text-3xl font-bold leading-tight text-[#101116] md:text-5xl">
                Your team does not need more tools. It needs more capacity.
              </h2>
            </motion.div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {painPoints.map((item, index) => (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={index}
                  className="rounded-lg border border-[#dcdbe3] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-[#efedfc] text-[#5444a5]">
                    <item.icon size={22} />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#101116]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#534f5e]">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="framework" className="scroll-mt-28 overflow-hidden bg-[#101116] py-20 text-white md:py-28">
          <div className="container mx-auto px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase text-[#c0bcff]">The ADAPT Framework</p>
              <h2 className="font-serif text-3xl font-bold md:text-5xl">A practical loop for real teams doing real work.</h2>
            </div>

            <div className="relative mx-auto hidden h-[760px] max-w-5xl lg:block">
              <div className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c0bcff]/25" />
              <div className="absolute left-1/2 top-1/2 flex h-52 w-52 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-white/[0.08] p-6 text-center shadow-2xl backdrop-blur-md">
                <p className="font-serif text-xl font-bold leading-snug">More Capacity. Better Communication. Greater Impact.</p>
              </div>

              {frameworkSteps.map((step, index) => {
                // Pentagon positions (top, right, lower-right, lower-left, left) as % of container
                const positions = [
                  { top: "4%", left: "50%" },
                  { top: "38%", left: "87%" },
                  { top: "92%", left: "72%" },
                  { top: "92%", left: "28%" },
                  { top: "38%", left: "13%" },
                ];
                const pos = positions[index];
                return (
                  <button
                    key={`${step.letter}-${step.title}`}
                    type="button"
                    onClick={() => setActiveStep(index)}
                    aria-pressed={activeStep === index}
                    style={{ top: pos.top, left: pos.left, transform: "translate(-50%, -50%)" }}
                    className={`absolute w-60 rounded-lg border p-5 text-left transition-all ${
                      activeStep === index
                        ? "border-[#c0bcff] bg-[#c0bcff] text-[#101116] shadow-xl z-10"
                        : "border-white/12 bg-white/[0.08] text-white hover:border-[#c0bcff]/60"
                    }`}
                  >
                    <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#101116] font-serif text-xl font-bold text-[#c0bcff]">
                      {step.letter}
                    </span>
                    <span className="block font-serif text-2xl font-bold">{step.title}</span>
                    <span className={`mt-2 block text-sm leading-relaxed ${activeStep === index ? "text-[#403d50]" : "text-white/65"}`}>
                      {activeStep === index ? step.desc : "Tap to expand this step."}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:hidden">
              <div className="rounded-lg border border-white/10 bg-white/8 p-6 text-center md:col-span-2">
                <p className="font-serif text-2xl font-bold">More Capacity. Better Communication. Greater Impact.</p>
              </div>
              {frameworkSteps.map((step, index) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  aria-pressed={activeStep === index}
                  className={`rounded-lg border p-5 text-left transition ${activeStep === index ? "border-[#c0bcff] bg-[#c0bcff] text-[#101116]" : "border-white/12 bg-white/8 text-white"}`}
                >
                  <span className="text-xs font-bold uppercase">Step {index + 1}</span>
                  <span className="mt-2 block font-serif text-2xl font-bold">{step.letter}: {step.title}</span>
                  {activeStep === index && <span className="mt-2 block text-sm leading-relaxed text-[#403d50]">{step.desc}</span>}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section id="adapt-score" className="scroll-mt-28 bg-gradient-to-b from-[#f7f6f1] to-[#efedfc] py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="lg:sticky lg:top-28">
                <p className="mb-3 text-xs font-bold uppercase text-[#5444a5]">Team self-assessment</p>
                <h2 className="font-serif text-3xl font-bold leading-tight md:text-5xl">Get your ADAPT Readiness Score.</h2>
                <p className="mt-5 text-base leading-relaxed text-[#534f5e]">
                  Answer ten practical questions and see where your team sits today: behind but ready, exploring, building, or advanced.
                </p>
                <div className="mt-8 rounded-lg border border-[#dcdbe3] bg-white/75 p-5">
                  <p className="text-sm font-semibold text-[#101116]">Your score is based on:</p>
                  <div className="mt-4 grid gap-3 text-sm text-[#534f5e]">
                    {["AI confidence", "Content systems", "Communication workflows", "Safety and guidelines"].map((item) => (
                      <div key={item} className="flex items-center gap-3">
                        <CheckCircle2 className="h-4 w-4 text-[#5444a5]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="rounded-lg border border-[#dcdbe3] bg-white p-5 shadow-xl md:p-8">
                <div className="mb-7">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase text-[#9b8771]">
                    <span>{completed ? "Complete" : `Step ${quizStep + 1} of 3`}</span>
                    <span>{quizProgress}%</span>
                  </div>
                  <Progress value={quizProgress} className="h-2 bg-[#efedfc] [&>div]:bg-[#5444a5]" />
                </div>

                {!completed && quizStep === 0 && (
                  <div>
                    <h3 className="font-serif text-3xl font-bold text-[#101116]">First, tell us who this score is for.</h3>
                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <input className="rounded-md border border-[#dcdbe3] bg-[#f7f6f1] px-4 py-3 text-sm outline-none focus:border-[#5444a5]" aria-label="Name" placeholder="Name" value={leadInfo.name} onChange={(e) => updateLead("name", e.target.value)} />
                      <input className="rounded-md border border-[#dcdbe3] bg-[#f7f6f1] px-4 py-3 text-sm outline-none focus:border-[#5444a5]" aria-label="Email" placeholder="Email" type="email" value={leadInfo.email} onChange={(e) => updateLead("email", e.target.value)} />
                      <input className="rounded-md border border-[#dcdbe3] bg-[#f7f6f1] px-4 py-3 text-sm outline-none focus:border-[#5444a5]" aria-label="Organization" placeholder="Organization" value={leadInfo.organization} onChange={(e) => updateLead("organization", e.target.value)} />
                      <input className="rounded-md border border-[#dcdbe3] bg-[#f7f6f1] px-4 py-3 text-sm outline-none focus:border-[#5444a5]" aria-label="Role" placeholder="Role" value={leadInfo.role} onChange={(e) => updateLead("role", e.target.value)} />
                      <select aria-label="Organization type" className="rounded-md border border-[#dcdbe3] bg-[#f7f6f1] px-4 py-3 text-sm outline-none focus:border-[#5444a5] md:col-span-2" value={leadInfo.organizationType} onChange={(e) => updateLead("organizationType", e.target.value)}>
                        <option value="">Organization Type</option>
                        {orgTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                      </select>
                    </div>
                    <button type="button" disabled={!leadComplete} onClick={() => setQuizStep(1)} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#101116] px-6 py-3 text-sm font-bold uppercase text-white transition hover:bg-[#403d50] disabled:cursor-not-allowed disabled:opacity-40 md:w-auto">
                      Start Readiness Questions
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}

                {!completed && quizStep === 1 && (
                  <div>
                    <h3 className="font-serif text-3xl font-bold text-[#101116]">AI clarity and communication habits</h3>
                    <div className="mt-6">{renderQuestionGroup(0, 5)}</div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                      <button type="button" onClick={() => setQuizStep(0)} className="rounded-md border border-[#dcdbe3] px-5 py-3 text-sm font-bold uppercase text-[#403d50]">Back</button>
                      <button type="button" onClick={() => setQuizStep(2)} className="rounded-md bg-[#101116] px-5 py-3 text-sm font-bold uppercase text-white">Continue</button>
                    </div>
                  </div>
                )}

                {!completed && quizStep === 2 && (
                  <div>
                    <h3 className="font-serif text-3xl font-bold text-[#101116]">Systems, safety, and content reuse</h3>
                    <div className="mt-6">{renderQuestionGroup(5, 10)}</div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
                      <button type="button" onClick={() => setQuizStep(1)} className="rounded-md border border-[#dcdbe3] px-5 py-3 text-sm font-bold uppercase text-[#403d50]">Back</button>
                      <button type="button" onClick={submitAdaptScore} className="rounded-md bg-[#5444a5] px-5 py-3 text-sm font-bold uppercase text-white">Calculate My Score</button>
                    </div>
                  </div>
                )}

                {completed && (
                  <div className="text-center">
                    <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-[#efedfc] bg-[#f7f6f1]">
                      <div>
                        <p className="font-serif text-5xl font-bold text-[#5444a5]">{score}%</p>
                        <p className="text-xs font-bold uppercase text-[#8b7865]">Score</p>
                      </div>
                    </div>
                    <h3 className="mt-6 font-serif text-3xl font-bold text-[#101116]">{tier.label}</h3>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#534f5e]">{tier.desc}</p>
                    <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                      <Link to="/bookings?type=adapt-advisory" className="inline-flex items-center justify-center gap-2 rounded-md bg-[#101116] px-5 py-3 text-sm font-bold uppercase text-white transition hover:bg-[#403d50]">
                        <PhoneCall size={16} />
                        Book an ADAPT Strategy Call
                      </Link>
                      <button type="button" onClick={downloadSummary} className="inline-flex items-center justify-center gap-2 rounded-md border border-[#dcdbe3] px-5 py-3 text-sm font-bold uppercase text-[#403d50] transition hover:bg-[#f7f6f1]">
                        <Download size={16} />
                        Download Your ADAPT Summary
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        <motion.section
          id="advisory"
          className="scroll-mt-28 bg-[#101116] py-20 text-white md:py-28"
          onViewportEnter={() => trackAdaptEvent("adapt_advisory_section_viewed")}
          viewport={{ once: true, amount: 0.25 }}
        >
          <div className="container mx-auto px-6">
            <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
              <div className="lg:sticky lg:top-32">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#c0bcff]">
                  Need focused guidance before a full training day?
                </p>
                <h2 className="font-serif text-4xl font-bold leading-tight md:text-6xl">
                  Book an ADAPT Advisory Session
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-white/78">
                  A focused strategy session for leaders and teams who want to understand where AI fits into their real work before committing to full training or implementation.
                </p>
                <div className="mt-7 rounded-2xl border border-[#c0bcff]/25 bg-[#c0bcff]/10 p-5">
                  <p className="font-serif text-2xl font-bold text-[#c0bcff]">
                    Most AI training starts with tools. ADAPT starts with your actual work.
                  </p>
                </div>
                <div className="mt-7 space-y-4 text-white/70">
                  <p>AI is moving fast, but your organization does not need to chase every tool.</p>
                  <p>
                    ADAPT Advisory gives you practical, human-centered guidance so you can identify where AI can save time, improve communication, support your team, and create better systems without overwhelming your people.
                  </p>
                  <p className="font-semibold text-white">
                    In a focused session, we help you look at your actual work and map the clearest next step.
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="font-serif text-3xl font-bold">What we help with</h3>
                  <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {advisoryHelp.map((item, index) => (
                      <motion.article
                        key={item.title}
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        custom={index}
                        className={`rounded-xl border border-white/10 bg-white/8 p-5 backdrop-blur ${index === advisoryHelp.length - 1 ? "md:col-span-2" : ""}`}
                      >
                        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[#c0bcff] text-[#101116]">
                          <item.icon size={21} />
                        </div>
                        <h4 className="font-serif text-xl font-bold">{item.title}</h4>
                        <p className="mt-3 text-sm leading-relaxed text-white/66">{item.desc}</p>
                      </motion.article>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#c0bcff]">Offer ladder</p>
                      <h3 className="mt-2 font-serif text-3xl font-bold">Start with the right level of guidance.</h3>
                    </div>
                    <div className="hidden items-center text-sm font-semibold text-white/50 md:flex">
                      Clarity <ArrowRight className="mx-2 h-4 w-4 text-[#c0bcff]" /> Working Session <ArrowRight className="mx-2 h-4 w-4 text-[#c0bcff]" /> Training Day
                    </div>
                  </div>

                  <div className="grid gap-5 lg:grid-cols-3">
                    {advisoryOffers.map((offer, index) => (
                      <motion.article
                        key={offer.name}
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        custom={index}
                        className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#f7f6f1] p-6 text-[#101116] shadow-2xl"
                      >
                        <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#c0bcff] text-xs font-bold">
                          {index + 1}
                        </div>
                        <h4 className="max-w-[12rem] font-serif text-2xl font-bold">{offer.name}</h4>
                        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#675645]">
                          <p><span className="font-bold text-[#101116]">Best for:</span> {offer.bestFor}</p>
                          <p><span className="font-bold text-[#101116]">Format:</span> {offer.format}</p>
                          <p><span className="font-bold text-[#101116]">Outcome:</span> {offer.outcome}</p>
                        </div>
                        <Link
                          to={getAdaptAdvisoryBookingLink(offer.session)}
                          onClick={() => trackAdaptEvent(offer.event, { offer: offer.name })}
                          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#101116] px-4 py-3 text-xs font-bold uppercase text-white transition hover:bg-[#403d50]"
                        >
                          {offer.cta}
                          <ArrowRight size={15} />
                        </Link>
                      </motion.article>
                    ))}
                  </div>

                  <p className="mt-5 rounded-xl border border-white/12 bg-white/8 p-5 text-sm leading-relaxed text-white/70">
                    Not sure where to start? Begin with an ADAPT Clarity Session and we'll help you identify the most useful next step for your team.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#c0bcff]/25 bg-[#c0bcff]/12 p-6 md:p-8">
                  <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div>
                      <h3 className="font-serif text-3xl font-bold">Start with clarity before complexity.</h3>
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/72">
                        If your team knows AI matters but does not know where to begin, ADAPT Advisory gives you a practical first step.
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                      <Link
                        to={ADAPT_ADVISORY_BOOKING_URL}
                        onClick={() => trackAdaptEvent("adapt_clarity_session_clicked", { source: "advisory_cta" })}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#c0bcff] px-5 py-3 text-xs font-bold uppercase text-[#101116] transition hover:bg-[#dddafe]"
                      >
                        Book an ADAPT Advisory Session
                      </Link>
                      <a
                        href="#adapt-score"
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-white/22 px-5 py-3 text-xs font-bold uppercase text-white transition hover:bg-white hover:text-[#101116]"
                      >
                        Take the ADAPT Readiness Score
                      </a>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-4">
                  {adaptLadder.map((item) => (
                    <div key={item.title} className="rounded-xl border border-white/10 bg-white/8 p-4">
                      <p className="text-xs font-bold text-[#c0bcff]">{item.step}</p>
                      <p className="mt-2 font-serif text-lg font-bold">{item.title}</p>
                      <p className="mt-1 text-xs text-white/58">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        <section id="training-day" className="scroll-mt-28 py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase text-[#5444a5]">Training Day Breakdown</p>
              <h2 className="font-serif text-3xl font-bold md:text-5xl">One day that turns uncertainty into usable workflows.</h2>
            </div>
            <div className="mx-auto max-w-5xl">
              {trainingTimeline.map((item, index) => (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={index}
                  className="grid gap-5 border-t border-[#dcdbe3] py-8 md:grid-cols-[180px_1fr]"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-[#5444a5]">{item.time}</p>
                    <p className="mt-2 font-serif text-2xl font-bold text-[#101116]">{item.title}</p>
                  </div>
                  <div>
                    <p className="leading-relaxed text-[#534f5e]">{item.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.outputs.map((output) => (
                        <span key={output} className="rounded-full bg-[#efedfc] px-3 py-1 text-xs font-semibold text-[#6e4527]">{output}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section id="use-cases" className="scroll-mt-28 bg-[#f7f6f1] py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase text-[#5444a5]">Use cases</p>
              <h2 className="font-serif text-3xl font-bold md:text-5xl">Built for different teams with the same pressure: more work, less time.</h2>
            </div>

            <Tabs defaultValue="nonprofits" className="mx-auto max-w-5xl">
              <TabsList className="flex h-auto w-full flex-col gap-2 rounded-lg bg-white/70 p-2 sm:flex-row">
                <TabsTrigger value="nonprofits" className="w-full rounded-md py-3">Nonprofits</TabsTrigger>
                <TabsTrigger value="corporate" className="w-full rounded-md py-3">Corporate / ESG Teams</TabsTrigger>
                <TabsTrigger value="owners" className="w-full rounded-md py-3">Business Owners</TabsTrigger>
              </TabsList>
              {[
                { value: "nonprofits", icon: HeartHandshake, items: useCases.nonprofits },
                { value: "corporate", icon: BarChart3, items: useCases.corporate },
                { value: "owners", icon: Users, items: useCases.owners },
              ].map((tab) => (
                <TabsContent key={tab.value} value={tab.value} className="mt-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    {tab.items.map((item) => (
                      <div key={item} className="flex gap-4 rounded-lg border border-[#dcdbe3] bg-white p-5 shadow-sm">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#efedfc] text-[#5444a5]">
                          <tab.icon size={20} />
                        </div>
                        <p className="text-sm leading-relaxed text-[#534f5e]">{item}</p>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#101116] py-20 text-white md:py-28">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,177,95,0.18),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.06),transparent)]" />
          <div className="container relative z-10 mx-auto grid items-center gap-10 px-6 lg:grid-cols-[1fr_0.8fr]">
            <div>
              <p className="mb-3 text-xs font-bold uppercase text-[#c0bcff]">Human-centered AI</p>
              <h2 className="font-serif text-3xl font-bold leading-tight md:text-5xl">
                AI should not replace your voice. It should help your team express it more clearly.
              </h2>
              <p className="mt-6 max-w-2xl leading-relaxed text-white/70">
                ADAPT helps teams capture, organize, and communicate their work with clarity and consistency. The goal is not to automate the soul out of your message. The goal is to give your people more room to think, decide, connect, and tell the truth of the work with care.
              </p>
            </div>
            <div className="grid gap-4">
              {[
                { icon: ClipboardCheck, title: "Capture what matters" },
                { icon: FileText, title: "Organize stories and updates" },
                { icon: Mail, title: "Communicate with consistency" },
                { icon: CalendarDays, title: "Build repeatable rhythms" },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-4 rounded-lg border border-white/10 bg-white/8 p-5 backdrop-blur">
                  <item.icon className="h-5 w-5 text-[#c0bcff]" />
                  <p className="font-semibold text-white">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#f7f6f1] py-20 md:py-28">
          <div className="container mx-auto px-6 text-center">
            <div className="mx-auto max-w-3xl">
              <Sparkles className="mx-auto mb-6 h-8 w-8 text-[#5444a5]" />
              <h2 className="font-serif text-4xl font-bold leading-tight md:text-6xl">Ready to help your team ADAPT?</h2>
              <p className="mx-auto mt-5 max-w-2xl text-[#534f5e]">
                Start with the score, then turn the result into a practical training plan for your team.
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                <a href="#adapt-score" className="inline-flex items-center justify-center gap-2 rounded-md bg-[#5444a5] px-6 py-3 text-sm font-bold uppercase text-white transition hover:bg-[#8f5f31]">
                  Get Your ADAPT Score
                  <ArrowRight size={16} />
                </a>
                <Link to="/bookings?type=adapt-advisory&session=training-day" className="inline-flex items-center justify-center gap-2 rounded-md border border-[#101116] px-6 py-3 text-sm font-bold uppercase text-[#101116] transition hover:bg-[#101116] hover:text-white">
                  Book a Training Call
                </Link>
              </div>
            </div>
          </div>
        </section>
        </div>
      </MotionConfig>
    </StudioLayout>
  );
};

export default AdaptAITraining;
