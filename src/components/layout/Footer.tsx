import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import logoWhite from "@/assets/logos/impact-loop-white.png";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-impact-dark text-white py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img src={logoWhite} alt="" className="h-10 w-auto" />
              <span className="font-serif text-xl font-semibold">Impact Loop</span>
            </Link>
            <p className="text-white/60 text-sm leading-relaxed">
              Documentary films and impact reporting for nonprofits and their partners.
            </p>
          </div>

          {[
            {
              title: "Explore",
              links: [
                ["Home", "/"],
                ["About", "/about"],
                ["Work", "/work"],
                ["Research", "/research"],
                ["Blog", "/blog"],
                ["Contact us", "/contact"],
                ["Book a call", "/bookings"],
              ],
            },
            {
              title: "Services",
              links: [
                ["All services", "/services"],
                ["Story capture", "/impact-story-capture"],
                ["Signature production", "/signature-production"],
                ["Impact Media Hub", "/impact-media-hub"],
                ["Media hub examples", "/hub/examples"],
                ["The Standard", "/impact-standard"],
                ["ADAPT AI training", "/adapt-ai-training"],
              ],
            },
          ].map(({ title, links }) => (
            <nav key={title} aria-label={`Footer ${title}`} className="space-y-4">
              <h4 className="font-serif text-lg font-semibold">{title}</h4>
              <div className="flex flex-col gap-2">
                {links.map(([label, href]) => (
                  <Link key={href} to={href} className="text-white/70 hover:text-white text-sm">
                    {label}
                  </Link>
                ))}
              </div>
            </nav>
          ))}

          {/* Contact */}
          <div className="col-span-2 lg:col-span-1 space-y-4">
            <h4 className="font-serif text-lg font-semibold">Contact</h4>
            <div className="flex flex-col gap-3">
              <a
                href="mailto:info@impactloop.ca"
                className="flex items-center gap-3 text-white/60 hover:text-white text-sm transition-colors duration-300"
              >
                <Mail size={16} />
                info@impactloop.ca
              </a>
              <a
                href="tel:+16478329775"
                className="flex items-center gap-3 text-white/60 hover:text-white text-sm transition-colors duration-300"
              >
                <Phone size={16} />
                (647) 832-9775
              </a>
              <div className="flex items-center gap-3 text-white/60 text-sm">
                <MapPin size={16} />
                Toronto, ON, Canada
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/70 text-sm">
            © {currentYear} Impact Loop. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/privacy"
              className="text-white/70 hover:text-white text-sm transition-colors duration-300"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="text-white/70 hover:text-white text-sm transition-colors duration-300"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
