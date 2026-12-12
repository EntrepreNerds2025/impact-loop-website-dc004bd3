import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import logo from "@/assets/logos/impact-loop-white.png";
import Footer from "./Footer";
import styles from "@/components/home/Home.module.css";

const navigation = [
  ["Work", "/work"],
  ["Services", "/services"],
  ["The Standard", "/impact-standard"],
  ["Media hubs", "/impact-media-hub"],
  ["About", "/about"],
];

function SiteHeader() {
  const links = navigation.map(([label, to]) => <NavLink key={to} to={to}>{label}</NavLink>);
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
              {links.map(link => <SheetClose asChild key={link.key}>{link}</SheetClose>)}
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

export default function StudioLayout({ children, immersive = false }: { children: ReactNode; immersive?: boolean }) {
  return (
    <div className={styles.home} data-immersive={immersive || undefined}>
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <SiteHeader />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
