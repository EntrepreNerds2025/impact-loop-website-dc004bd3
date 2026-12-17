import { useEffect } from "react";
import { resetSEO } from "@/lib/seo";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { FeaturedFilms, SelectedWork } from "@/components/home/FeaturedFilms";
import styles from "@/components/home/Home.module.css";
import LoopArtwork from "@/components/shared/LoopArtwork";
import StudioLayout from "@/components/layout/StudioLayout";
import { trackEvent } from "@/lib/analytics";

import { services } from "@/lib/services";

const Index = () => {
  useEffect(resetSEO, []);
  return (
    <StudioLayout immersive>
      <FeaturedFilms />
      <SelectedWork />
      <section className={`${styles.shell} ${styles.services}`} aria-labelledby="services-title">
        <div>
          <p className={styles.eyebrow}>Work with us</p>
          <h2 id="services-title">How we can<br /><em>help.</em></h2>
          <Link className={styles.underline} to="/contact">Get in touch <ArrowUpRight /></Link>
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
