import { getCaseStudy } from "@/data/caseStudies";
import { blackCreekPhotos } from "@/data/blackCreekPhotos";
import { useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen, Video, Images, Quote, Handshake, FileDown, BarChart3,
  Play, Download
} from "lucide-react";
import { HubFilm, HubLayout } from "@/components/hub/HubLayout";
import { hubs } from "@/data/hubs";
import { downloadSinglePhoto, saveAlbum } from "@/components/hub/downloads";
import { thumbnail } from "@/components/hub/thumbs";
import { slideUp, staggerContainer } from "@/hooks/useScrollAnimation";
import { useToast } from "@/hooks/use-toast";
import HubVideoClips from "@/components/hub/HubVideoClips";
import PdfExportPreview from "@/components/hub/PdfExportPreview";
import MediaLightbox, { type MediaItem } from "@/components/shared/MediaLightbox";

import filmStill from "@/assets/reels/black-creek.webp";
import blackCreekLogo from "@/assets/hub/black-creek-logo.jpg";
import cssdLogo from "@/assets/hub/cssd-logo.png";
import ahcLogo from "@/assets/hub/ahc-logo.png";
import ellaCharlesLogo from "@/assets/hub/ella-charles-logo.png";

/* ─── Sections nav ─── */
const sections = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "initiative", label: "Themes", icon: BookOpen },
  { id: "hero-video", label: "Main film", icon: Video },
  { id: "clips", label: "Clips", icon: Play },
  { id: "photos", label: "Photos", icon: Images },
  { id: "quotes", label: "Voices", icon: Quote },
  { id: "partners", label: "Partners", icon: Handshake },
  { id: "pdf-export", label: "Program summary", icon: FileDown },
  { id: "outcomes", label: "Outcomes", icon: BarChart3 },
];

/* ─── Clips (Vimeo, from the user's library) ─── */
const clips = [
  { title: "Dr Akeem on Community Event Importance", vimeoId: "1174190910" },
  { title: "Victoria Testimonial 1", vimeoId: "1174191105" },
  { title: "Patricia Testimonial", vimeoId: "1174191067" },
  { title: "Ella Charles Cuisine Spotlight", vimeoId: "1174190976" },
  { title: "Edith Testimonial Video", vimeoId: "1174203013" },
  { title: "Victoria Testimonial 2", vimeoId: "1174191137" },
  { title: "Emma Testimonial", vimeoId: "1174191016" },
  { title: "Doreen Testimonial", vimeoId: "1174190887" },
  { title: "Dr Akeem on the BCCHC Partnership", vimeoId: "1174190944" },
  { title: "Miss Emma Community Ambassador", vimeoId: "1174191042" },
  { title: "Carol Testimonial Video", vimeoId: "1174203036" },
  { title: "Veroni Testimonial Video", vimeoId: "1174203026" },
];

const localPhotoModules = import.meta.glob<{ default: string }>(
  "../assets/hub/black-creek-bhm/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
  { eager: true }
);

const FEATURED_PHOTO_BASENAME = "dsc06165";

const toBaseNameFromPath = (filePath: string) =>
  filePath.split("/").pop()?.replace(/\.[^/.]+$/, "") ?? "";

const seededShuffle = <T,>(items: T[]) => {
  const result = [...items];
  let seed = 20260217;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const sortedPhotoEntries = Object.entries(localPhotoModules).sort(([pathA], [pathB]) =>
  pathA.localeCompare(pathB, undefined, { numeric: true, sensitivity: "base" })
);

const featuredPhotoEntries = sortedPhotoEntries.filter(
  ([filePath]) => toBaseNameFromPath(filePath).toLowerCase() === FEATURED_PHOTO_BASENAME
);

const regularPhotoEntries = sortedPhotoEntries.filter(
  ([filePath]) => toBaseNameFromPath(filePath).toLowerCase() !== FEATURED_PHOTO_BASENAME
);

const orderedPhotoEntries = [
  ...featuredPhotoEntries,
  ...seededShuffle(regularPhotoEntries),
];

const photoItems: MediaItem[] = orderedPhotoEntries.map(([filePath, module], index) => ({
    type: "photo",
    src: module.default,
    thumb: thumbnail(filePath),
    title: blackCreekPhotos[toBaseNameFromPath(filePath)] ?? `Black History Month photo ${index + 1}`,
  }));

/* ─── Quotes ─── */
const quotes = [
  { text: "The events are so enjoyable. We always enjoy the food and the hospitality.", name: "Community Member", role: "Community Member and Participant" },
  { text: "This gives us opportunity to meet people. I did not know my friend beside me before, and now we connect.", name: "Community Member", role: "Community Member and Participant" },
  { text: "It is a wonderful opportunity to come out and be happy, especially for people who do not go out often.", name: "Community Member", role: "Community Member and Participant" },
  { text: "Thank you for the opportunity to participate. This helps us make new friends and learn new skills.", name: "Community Member", role: "Community Member and Participant" },
  { text: "Before COVID we were serving 20 to 30 meals a day. Now it is over 100.", name: "Community Member", role: "Community Member and Participant" },
  { text: "As humans, we are not supposed to be in isolation. Being together promotes a better sense of wellness.", name: "Dr. Akeem Stewart", role: "Alliance for Healthier Communities" },
  { text: "Creating culturally safe spaces and representation helps people feel safe to step forward and seek care.", name: "Dr. Akeem Stewart", role: "Alliance for Healthier Communities" },
  { text: "My name is Emma, and I am a Black Community Ambassador and an advocate for my community.", name: "Emma", role: "Community Ambassador" },
  { text: "Black Creek gives a sense of belonging. Black Creek is the beacon of our community.", name: "Emma", role: "Community Ambassador" },
];

/* ─── Partners ─── */
const partners = [
  { name: "Black Creek Community Health Centre", logo: blackCreekLogo },
  { name: "Church of St. Stephen Downsview", logo: cssdLogo },
  { name: "Alliance for Healthier Communities", logo: ahcLogo },
  { name: "Ella Charles Cuisine", logo: ellaCharlesLogo },
];

const spotlights = [
  { name: "Church of St. Stephen Downsview", contribution: "Provided venue space and community coordination for the event series", outcome: "Hosted 3 events reaching 120+ community members" },
  { name: "Alliance for Healthier Communities", contribution: "Partner speaker Akeem Stewart, M.D. presented on community health and wellness", outcome: "Connected attendees with health resources and follow-up supports" },
  { name: "Ella Charles Cuisine", contribution: "Led the Community Cooking Workshop, teaching, feeding, and equipping participants", outcome: "Participants left with meals, recipes, and supplies to take home" },
];

// Use the same published outcomes for the case study, hub and PDF preview.
const outcomes = getCaseStudy("black-creek-bhm")?.theResult.outcomes ?? [];

/* ─── Events ─── */
const events = [
  { label: "Afrocentric Design", value: "Programs and events rooted in Afrocentricity." },
  { label: "Culturally Affirming Care", value: "Safe, equitable care that improves Black health outcomes." },
  { label: "Social Connection", value: "Stronger relationships that reduce social isolation." },
  { label: "Cultural Food Programming", value: "Food-led programming that addresses health inequities." },
  { label: "Community Trust", value: "Community-led engagement that builds trust with providers." },
  { label: "Barrier-Free Access", value: "Barrier-free access to workshops and trainings." },
  { label: "Social Infrastructure", value: "Markets and events as community social infrastructure." },
  { label: "Black-Owned Collaboration", value: "Black-owned businesses and partners as health assets." },
];

const INITIAL_CLIPS_VISIBLE = 6;
const INITIAL_PHOTOS_VISIBLE = 12;

const HubBlackCreekBHM = () => {
  const { toast } = useToast();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showAllClips, setShowAllClips] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const heroVimeoId = "1174716851";

  const allMedia: MediaItem[] = useMemo(() => [
    { type: "video" as const, src: heroVimeoId, title: "Black History Month Event Series, Full Story" },
    ...clips.map(c => ({ type: "video" as const, src: c.vimeoId, title: c.title })),
    ...photoItems,
  ], []);

  const openVideo = (vimeoId: string) => {
    const idx = allMedia.findIndex(m => m.type === "video" && m.src === vimeoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const openPhoto = (photoIndex: number) => {
    const offset = 1 + clips.length;
    setLightboxIndex(offset + photoIndex);
  };

  const [zipping, setZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);

  const visibleClips = showAllClips ? clips : clips.slice(0, INITIAL_CLIPS_VISIBLE);
  const visiblePhotos = showAllPhotos ? photoItems : photoItems.slice(0, INITIAL_PHOTOS_VISIBLE);

  const downloadAllPhotos = useCallback(async () => {
    if (zipping) return;
    setZipping(true);
    setZipProgress(0);
    try {
      await saveAlbum(photoItems, "black-creek-bhm-photos", setZipProgress);
    } catch {
      toast({ title: "Download failed", description: "Could not build the ZIP file. Try again." });
    } finally {
      setZipping(false);
      setZipProgress(0);
    }
  }, [zipping, toast]);

  return (
    <HubLayout
      hub={hubs.creek}
      sections={sections}
      background={
        <>
          <p>Black Creek Community Health Centre's Black History Month programming was designed to strengthen social connection, reduce isolation, and create culturally affirming care pathways. Through barrier-free workshops, cultural food programming, and collaboration with Black-owned businesses and trusted partners, these events helped build trust and improve access to community health supports.</p>
        </>
      }
    >

      {/* 2. Events Overview */}
      <section id="initiative" className="py-16 md:py-20 bg-[hsl(var(--impact-cream))]">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 className="font-serif text-2xl md:text-5xl font-bold text-foreground mb-8 md:mb-12 text-center">Community Themes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {events.map((d, idx) => (
              <div key={d.label} className="bg-white border border-border rounded-xl p-4 md:p-6 shadow-sm">
                <p className="text-impact-blue text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em] md:tracking-widest mb-2">
                  {String(idx + 1).padStart(2, "0")} • {d.label}
                </p>
                <p className="text-foreground text-sm md:text-base leading-relaxed">{d.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Main film, DARK */}
      <HubFilm title="Event Series Story" cover={filmStill} onClick={() => openVideo(heroVimeoId)} />

      {/* 4. Clips */}
      <section id="clips" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-12 text-center">Video Clips</h2>
          <HubVideoClips
            clips={visibleClips}
            onPlay={openVideo}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          />
          {clips.length > INITIAL_CLIPS_VISIBLE && (
            <div className="mt-10 text-center">
              <button
                onClick={() => setShowAllClips((prev) => !prev)}
                className="btn-secondary"
              >
                {showAllClips ? "Show Fewer Clips" : "View More Clips"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. Photo Gallery, DARK */}
      <section id="photos" className="section-dark py-20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-white text-center sm:text-left">Photo Gallery</h2>
            <button
              onClick={downloadAllPhotos}
              disabled={zipping}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors disabled:opacity-50"
            >
              <Download size={16} />
              {zipping ? `Zipping… ${zipProgress}%` : `Download All (${photoItems.length})`}
            </button>
          </div>
          <p className="text-white/75 text-sm text-center sm:text-left mb-12">Explore the vision board workshop, community kitchen and Black History Month gathering.</p>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {visiblePhotos.map((photo, i) => (
              <div
                key={i}
                className="group relative w-full overflow-hidden rounded-xl bg-white/5"

              >
                <button
                  onClick={() => openPhoto(i)}
                  className="w-full"
                >
                  <img
                    src={photo.thumb ?? photo.src}
                    alt={photo.title || "Hub photo"}
                    className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    decoding="async"
                    loading="lazy"
                  />
                </button>
                {/* Download overlay */}
                <button
                  onClick={(e) => { e.stopPropagation(); downloadSinglePhoto(photo.src, photo.title); }}
                  className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-300 z-10"
                  aria-label={`Download photo ${i + 1}`}
                  title="Download photo"
                >
                  <Download size={14} className="text-white" />
                </button>
                {photo.title && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <p className="text-white text-xs">{photo.title}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
          {photoItems.length > INITIAL_PHOTOS_VISIBLE && (
            <div className="mt-10 text-center">
              <button
                onClick={() => setShowAllPhotos((prev) => !prev)}
                className="btn-secondary !border-white/30 !text-white hover:!bg-white hover:!text-impact-dark"
              >
                {showAllPhotos ? "Show Fewer Photos" : "View More Photos"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 6. Quotes */}
      <section id="quotes" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-12 text-center">Voices</h2>
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quotes.map((q, i) => (
              <motion.div key={i} variants={slideUp} className="bg-card border border-border rounded-sm p-6 space-y-3">
                <p className="text-foreground italic text-sm leading-relaxed">"{q.text}"</p>
                <div>
                  <p className="text-foreground font-semibold text-sm">{q.name}</p>
                  <span className="inline-block bg-impact-blue/10 text-impact-blue text-xs font-semibold px-2 py-0.5 rounded-sm mt-1">{q.role}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 7. Partners */}
      <section id="partners" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-12 text-center">Partners</h2>

          <div className="flex flex-wrap justify-center items-center gap-8 mb-12">
            {partners.map((p) => (
              <div key={p.name} className="h-16 md:h-20 bg-white border border-border rounded-lg px-4 py-2 flex items-center justify-center" title={p.name}>
                <img loading="lazy" src={p.logo} alt={p.name} className="h-full w-auto object-contain max-w-[180px]" />
              </div>
            ))}
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {spotlights.map((s) => (
              <motion.div key={s.name} variants={slideUp} className="bg-card border border-border rounded-sm p-6 space-y-3">
                <h3 className="font-serif text-lg font-semibold text-foreground">{s.name}</h3>
                <p className="text-muted-foreground text-sm"><strong className="text-foreground">Contribution:</strong> {s.contribution}</p>
                <p className="text-muted-foreground text-sm"><strong className="text-foreground">Outcome:</strong> {s.outcome}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* 8. Program summary */}
      <section id="pdf-export" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-12 text-center">Program summary</h2>
          <PdfExportPreview
            hubTitle="Black History Month Community Event Series"
            hubSubtitle="Black Creek Community Health Centre • February 2025"
            outcomes={outcomes}
            quotes={quotes}
            isDemoMode={false}
            onDownload={() => window.print()}
          />
        </div>
      </section>

      {/* 9. Quick Outcomes, DARK */}
      <section id="outcomes" className="section-dark py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-12 text-center">Quick Outcomes</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {outcomes.map((o) => (
              <div key={o.label} className="bg-white/5 border border-white/10 rounded-sm p-6 text-center">
                <p className="font-serif text-3xl font-bold text-impact-blue">{o.value}</p>
                <p className="text-white/75 text-xs mt-1">{o.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Final CTA, DARK */}
      <section className="section-dark py-24 border-t border-white/10">
        <div className="container mx-auto px-6 text-center max-w-2xl">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-6">Build your Impact Media Hub</h2>
          <p className="text-white/60 mb-10">Let's turn your impact into a living, shareable media page.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/impact-media-hub" className="btn-secondary !border-white/30 !text-white hover:!bg-white hover:!text-impact-dark">Learn More</Link>
          </div>
        </div>
      </section>
      <MediaLightbox
        items={allMedia}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </HubLayout>
  );
};

export default HubBlackCreekBHM;
