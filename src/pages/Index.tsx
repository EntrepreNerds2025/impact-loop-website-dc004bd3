import { useEffect } from "react";
import { resetSEO } from "@/lib/seo";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { FeaturedFilms, SelectedWork } from "@/components/home/FeaturedFilms";
import styles from "@/components/home/Home.module.css";
import LoopArtwork from "@/components/shared/LoopArtwork";
import StudioLayout from "@/components/layout/StudioLayout";
import { trackEvent } from "@/lib/analytics";

const services = [
  {
    heading: "Bring a program to life",
    text: "Book a Story Capture Call to plan a documentary, interviews or an event film.",
    to: "/bookings?type=story-capture",
  },
  {
    heading: "Give partners a place to share it",
    text: "Gather your film, photos, quotes and reports in one media hub.",
    to: "/impact-media-hub",
  },
  {
    heading: "Show funders what changed",
    text: "Book a free 45-minute Impact Readiness Snapshot. Leave with a plan for what to measure next.",
    to: "/bookings?type=strategy",
  },
];

const Index = () => {
  useEffect(resetSEO, []);
  return (
    <StudioLayout immersive>
      <FeaturedFilms />
      <SelectedWork />
      <section className={`${styles.shell} ${styles.services}`} aria-labelledby="services-title">
        <div>
          <p className={styles.eyebrow}>Work with us</p>
          <h2 id="services-title">What do you<br />need to <em>show?</em></h2>
          <Link className={styles.underline} to="/services">All services <ArrowUpRight /></Link>
          <LoopArtwork />
        </div>
        <div className={styles.paths}>
          {services.map(({ heading, text, to }) => (
            <Link key={to} to={to} className={styles.service}
              onClick={() => trackEvent("homepage_service_click", { destination: to })}>
              <ArrowUpRight aria-hidden />
              <h3>{heading}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </StudioLayout>
  );
};

export default Index;
