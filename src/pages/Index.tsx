import { useEffect } from "react";
import { resetSEO } from "@/lib/seo";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu } from "lucide-react";
import { FeaturedFilms, SelectedWork } from "@/components/home/FeaturedFilms";
import styles from "@/components/home/Home.module.css";
import Footer from "@/components/layout/Footer";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import logo from "@/assets/logos/impact-loop-white.png";
import { trackEvent } from "@/lib/analytics";

const navigation = [
  ["Work", "/work"],
  ["Services", "/services"],
  ["The Standard", "/impact-standard"],
  ["Media hubs", "/impact-media-hub"],
  ["About", "/about"],
];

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

function HomeHeader() {
  const links = navigation.map(([label, to]) => <Link key={to} to={to}>{label}</Link>);
  return (
    <header className={`${styles.shell} ${styles.header}`}>
      <Link className={styles.brand} to="/"><img src={logo} alt="" />Impact Loop</Link>
      <nav aria-label="Main">{links}</nav>
      <div className="flex items-center gap-1">
        <Link to="/bookings" className={styles.action}>Start a project <ArrowUpRight /></Link>
        <Sheet>
          <SheetTrigger className={styles.menu} aria-label="Open menu"><Menu /></SheetTrigger>
          <SheetContent aria-describedby={undefined} className="overflow-y-auto">
            <SheetTitle>Impact Loop</SheetTitle>
            <nav aria-label="Mobile" className="mt-6 flex flex-col gap-6 text-lg">
              {links}
              <Link to="/blog">Blog</Link>
              <Link to="/research">Research</Link>
              <Link to="/contact">Contact</Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

const Index = () => {
  useEffect(resetSEO, []);
  return (
    <div className={styles.home}>
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <HomeHeader />
      <main id="main">
        <FeaturedFilms />
        <SelectedWork />
        <section className={`${styles.shell} ${styles.services}`} aria-labelledby="services-title">
          <div>
            <p className={styles.eyebrow}>Work with us</p>
            <h2 id="services-title">What do you<br />need to show?</h2>
            <Link className={styles.underline} to="/services">All services <ArrowUpRight /></Link>
          </div>
          <div>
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
      </main>
      <Footer />
    </div>
  );
};

export default Index;
