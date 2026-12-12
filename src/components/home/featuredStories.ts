import { getCaseStudy } from "@/data/caseStudies";
import blackCreek from "@/assets/featured/black-creek.webp";
import employNext from "@/assets/featured/employnext.webp";
import cafcan from "@/assets/featured/cafcan.webp";
import community from "@/assets/featured/community.webp";
import interview from "@/assets/featured/interview.webp";
import speaker from "@/assets/featured/speaker.webp";
import blackCreekFrame from "@/assets/reels/black-creek.webp";
import blackCreekMobile from "@/assets/reels/black-creek-mobile.mp4";
import blackCreekClip from "@/assets/reels/black-creek.mp4";
import employNextFrame from "@/assets/reels/employnext.webp";
import employNextMobile from "@/assets/reels/employnext-mobile.mp4";
import employNextClip from "@/assets/reels/employnext.mp4";
import cafcanFrame from "@/assets/reels/cafcan.webp";
import cafcanMobile from "@/assets/reels/cafcan-mobile.mp4";
import cafcanClip from "@/assets/reels/cafcan.mp4";

// The case study owns the film ID, client name and optional media hub.
export const featuredStories = [
  {
    slug: "black-creek-bhm",
    name: "Black Creek",
    title: "Black History Month event series",
    sector: "Community health",
    poster: blackCreek,
    frame: blackCreekFrame,
    clip: blackCreekClip,
    mobileClip: blackCreekMobile,
    runtime: "04:29",
    still: community,
    summary: "Three community events became a film, 12 testimonial clips and a photo archive for partners to share.",
    description:
      "Black Creek wanted funders to see how neighbours build connections. We followed three events, from cooking together to making vision boards. Participants describe what those connections mean in their own words.",
  },
  {
    slug: "employnext-youth-trades",
    name: "EmployNext",
    title: "Youth Trades Program",
    sector: "Youth employment",
    poster: employNext,
    frame: employNextFrame,
    clip: employNextClip,
    mobileClip: employNextMobile,
    runtime: "02:30",
    still: interview,
    summary: "One film helps recruit the next cohort of trades students and shows funders how the program works.",
    description:
      "What does it take to move from training to a job in the trades? Participants, instructors and employers each tell a part of the story. EmployNext uses the film in funding proposals, partner conversations and recruitment.",
  },
  {
    slug: "cafcan-opkt",
    name: "CAFCAN",
    title: "Our People’s Keeper, Too",
    sector: "Social services",
    poster: cafcan,
    frame: cafcanFrame,
    clip: cafcanClip,
    mobileClip: cafcanMobile,
    runtime: "02:04",
    still: speaker,
    summary: "Seven sessions gave the team a library of personal accounts to draw on in reports and partner meetings.",
    description:
      "After securing new funding, CAFCAN needed to show what happened over the course of the program. We filmed the launch and followed seven sessions. Staff can now choose the interviews and clips that best illustrate each report.",
  },
].flatMap((story) => {
  const study = getCaseStudy(story.slug);
  return study ? [{ ...story, study }] : [];
});
