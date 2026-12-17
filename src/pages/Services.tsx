import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useStoryMeta } from "@/hooks/useStoryMeta";
import StudioLayout from "@/components/layout/StudioLayout";
import { services } from "@/lib/services";
import ui from "@/components/home/Home.module.css";
import layout from "@/components/shared/Studio.module.css";

export default function Services() {
  useStoryMeta("Services", services.map(s => s.heading).join(", "), "/services");
  return (
    <StudioLayout>
      <section className={ui.shell + " " + ui.services}>
        <div>
          <p className={ui.eyebrow}>For nonprofits and organizations</p>
          <h1 className={layout.display}>Our <em>services.</em></h1>
          <Link className={ui.underline} to="/contact">Tell us about your project <ArrowUpRight /></Link>
        </div>
        <div className={ui.paths}>
          {services.map(({ heading, text, to }) => (
            <Link key={heading} className={ui.service} to={to} aria-label={"Ask about " + heading}>
              <ArrowUpRight aria-hidden />
              <h2 className="text-2xl pr-8">{heading}</h2>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </StudioLayout>
  );
}
