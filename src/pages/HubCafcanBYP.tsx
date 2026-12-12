import { useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BookOpen, Video, Images, Quote, Handshake, BarChart3,
  Play, Download
} from "lucide-react";
import { HubFilm, HubLayout } from "@/components/hub/HubLayout";
import { hubs } from "@/data/hubs";
import { downloadSinglePhoto, saveAlbum } from "@/components/hub/downloads";
import { thumbnail } from "@/components/hub/thumbs";
import { slideUp, staggerContainer } from "@/hooks/useScrollAnimation";
import { useToast } from "@/hooks/use-toast";
import HubVideoClips from "@/components/hub/HubVideoClips";
import MediaLightbox, { type MediaItem } from "@/components/shared/MediaLightbox";

import cafcanLogo from "@/assets/hub/cafcan-opkt/logos/cafcan-full.png";
import newtonbrookLogo from "@/assets/hub/cafcan-byp-newtonbrook/logos/newtonbrook-secondary-school.jpg";

/* ─────────────────────────────────────────────────────────────
   CAFCAN Black Youth Program × Newtonbrook Secondary School
   Impact Media Hub
   ───────────────────────────────────────────────────────────── */

/* ─── Sections nav (Story + Clips appear only when their media exists) ─── */
const baseSectionsTop = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "initiative", label: "Program Pillars", icon: BookOpen },
];
const baseSectionsBottom = [
  { id: "photos", label: "Photos", icon: Images },
  { id: "quotes", label: "Voices", icon: Quote },
  { id: "partners", label: "Partners", icon: Handshake },
  { id: "outcomes", label: "Outcomes", icon: BarChart3 },
];

/* ─── Hero video ───
   When a program film is ready, paste its Vimeo numeric ID here and the hero
   automatically swaps from the group photo to the video. */
const heroVimeoId = "";

/* ─── Clips (Vimeo) ─── */
const clips: { title: string; vimeoId: string }[] = [
  { title: "Javonte Testimonial Segment", vimeoId: "1200474919" },
  { title: "Isaiah Testimonial Segment", vimeoId: "1200474918" },
  { title: "Ben Testimonial Segment", vimeoId: "1200474920" },
  { title: "Testimonial 4", vimeoId: "1200479865" },
  { title: "Testimonial 3", vimeoId: "1200479868" },
  { title: "Testimonial 2", vimeoId: "1200479866" },
  { title: "Testimonial 1", vimeoId: "1200479869" },
];

/* ─── Photos ───
   Drop image files into:  src/assets/hub/cafcan-byp-newtonbrook/photos
   They auto-load below. The group photo (HERO_PHOTO_BASENAME) is pulled out
   to use as the hero and is excluded from the gallery. */
const HERO_PHOTO_BASENAME = "cafcan-byp-headline";

const localPhotoModules = import.meta.glob<{ default: string }>(
  "../assets/hub/cafcan-byp-newtonbrook/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}",
  { eager: true }
);

const toBaseNameFromPath = (filePath: string) =>
  filePath.split("/").pop()?.replace(/\.[^/.]+$/, "") ?? "";

const seededShuffle = <T,>(items: T[]) => {
  const result = [...items];
  let seed = 20260610;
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

const galleryPhotoEntries = sortedPhotoEntries.filter(
  ([filePath]) => toBaseNameFromPath(filePath) !== HERO_PHOTO_BASENAME
);

const photoItems: MediaItem[] = seededShuffle(galleryPhotoEntries).map(([filePath, module], index) => ({
  type: "photo",
  src: module.default,
  thumb: thumbnail(filePath),
  title: `Newtonbrook workshop · Photo ${index + 1}`,
}));

/* ─── Voices ─── */
const quotes = [
  { text: "I wasn't always confident, but now going to CAFCAN, it brings out confidence. I feel free.", name: "Participant", role: "Newtonbrook Student" },
  { text: "You can really open up to everyone and talk with people who are just like you.", name: "Participant", role: "Newtonbrook Student" },
  { text: "I learned so much about my community, being Black, why it is good to be Black, to express yourself.", name: "Participant", role: "Newtonbrook Student" },
  { text: "This is for us, a program for us. You really do feel wanted and needed in a program like that.", name: "Participant", role: "Newtonbrook Student" },
  { text: "Every Thursday, we're always discussing things, important topics that need to be spoken about as people together, as one.", name: "Participant", role: "Newtonbrook Student" },
  { text: "When you're surrounded by people that look like you and are there to support you, you feel so proud. You feel so confident.", name: "Participant", role: "Newtonbrook Student" },
  { text: "I actually do intend to take a trade in my future, and I feel like this is a great opportunity to learn and network.", name: "Participant", role: "Newtonbrook Student" },
  { text: "It did help me see what I could do in the future because this is one of the things I really want to pursue.", name: "Participant", role: "Newtonbrook Student" },
  { text: "We got to do little exercises here, team building, and we got to see what it was like to build stuff. It's definitely given me some more options.", name: "Participant", role: "Newtonbrook Student" },
  { text: "In my life, I didn't learn a lot about tools and all that, so being here is pretty nice.", name: "Participant", role: "Newtonbrook Student" },
  { text: "People's true goals came out because they weren't scared to say it anymore.", name: "Participant", role: "Newtonbrook Student" },
  { text: "I can be whoever I want. It doesn't matter who I am, my skin color, or anything. I can do whatever I want.", name: "Participant", role: "Newtonbrook Student" },
];

/* ─── Program Pillars ─── */
const pillars = [
  { label: "Roots & History", value: "Learning the Black history, heritage, and ancestry too often left out of the classroom." },
  { label: "Identity & Self-Worth", value: "Helping young Black men know who they are and carry their identity with pride." },
  { label: "Confidence & Voice", value: "Building the confidence to speak, lead, and take up space without apology." },
  { label: "Brotherhood", value: "Creating a circle of accountability and belonging where young men support one another." },
  { label: "Mentorship", value: "Connecting students with mentors who reflect them and believe in their potential." },
  { label: "Future & Excellence", value: "Turning self-knowledge into aspiration, focus, and momentum toward their future." },
  { label: "School Belonging", value: "Affirming that Black students belong fully within the life of Newtonbrook Secondary School." },
  { label: "Hands-On Skills", value: "Real-world experiences like the Refugee Skills Trade sessions that build practical confidence." },
];

/* ─── Partners ─── */
const partners: { name: string; logo?: string }[] = [
  { name: "CAFCAN Social Services", logo: cafcanLogo },
  { name: "Newtonbrook Secondary School", logo: newtonbrookLogo },
];

const spotlights = [
  { name: "CAFCAN Social Services", contribution: "Designed and led the Black Youth Program, bringing culturally grounded mentorship, history-based learning, and hands-on skills sessions to students.", outcome: "Created a consistent, affirming space for young Black men to learn and grow." },
  { name: "Newtonbrook Secondary School", contribution: "Opened its doors to host the program, embedding the work directly within the school day and community.", outcome: "Brought identity-affirming programming to students where they already are." },
];

/* ─── Outcomes (qualitative) ─── */
const outcomes = [
  { value: "Roots", label: "Grounded in Black history & heritage" },
  { value: "Identity", label: "Stronger sense of self and pride" },
  { value: "Confidence", label: "Greater voice and self-belief" },
  { value: "Brotherhood", label: "Belonging and mutual accountability" },
  { value: "Mentorship", label: "Trusted role models who reflect them" },
  { value: "Future", label: "Aspiration toward excellence" },
];

const INITIAL_CLIPS_VISIBLE = 6;
const INITIAL_PHOTOS_VISIBLE = 12;

const sections = [
  ...baseSectionsTop,
  ...(heroVimeoId ? [{ id: "hero-video", label: "Story", icon: Video }] : []),
  ...(clips.length > 0 ? [{ id: "clips", label: "Clips", icon: Play }] : []),
  ...baseSectionsBottom,
];

const HubCafcanBYP = () => {
  const { toast } = useToast();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showAllClips, setShowAllClips] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const allMedia: MediaItem[] = useMemo(() => [
    ...(heroVimeoId ? [{ type: "video" as const, src: heroVimeoId, title: "CAFCAN Black Youth Program, Full Story" }] : []),
    ...clips.map(c => ({ type: "video" as const, src: c.vimeoId, title: c.title })),
    ...photoItems,
  ], []);

  const openVideo = (vimeoId: string) => {
    const idx = allMedia.findIndex(m => m.type === "video" && m.src === vimeoId);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const openPhoto = (photoIndex: number) => {
    const offset = (heroVimeoId ? 1 : 0) + clips.length;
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
      await saveAlbum(photoItems, "cafcan-byp-newtonbrook-photos", setZipProgress);
    } catch {
      toast({ title: "Download failed", description: "Could not build the ZIP file. Try again." });
    } finally {
      setZipping(false);
      setZipProgress(0);
    }
  }, [zipping, toast]);

  return (
    <HubLayout
      hub={hubs.youth}
      sections={sections}
      background={
        <>
          <p>CAFCAN's Black Youth Program, hosted in partnership with Newtonbrook Secondary School, gives young Black men a space to learn the history and heritage they are rarely taught, to understand who they are, and to build the confidence and brotherhood that carry them forward. Grounded in CAFCAN's decades of service to Caribbean and African Canadian communities, the program treats identity not as a lesson but as a foundation, turning self-knowledge into aspiration, leadership, and a clear belief in the future they are capable of building.</p>
        </>
      }
    >

      {/* 2. Program Pillars */}
      <section id="initiative" className="py-16 md:py-20 bg-[hsl(var(--impact-cream))]">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <h2 className="font-serif text-2xl md:text-5xl font-bold text-foreground mb-8 md:mb-12 text-center">Program Pillars</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {pillars.map((d, idx) => (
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

      {/* 3. Hero Story, DARK — group photo now, swaps to video when heroVimeoId is set */}
      {heroVimeoId && (
        <HubFilm title="Program Story" cover={hubs.youth.cover} onClick={() => openVideo(heroVimeoId)} />
      )}

      {/* 4. Clips */}
      {clips.length > 0 && (
        <section id="clips" className="py-20 bg-background">
          <div className="container mx-auto px-6">
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-foreground mb-4 text-center">Voices of the Program</h2>
            <p className="text-muted-foreground text-center text-sm md:text-base mb-12 max-w-2xl mx-auto">Testimonials from the young men, including reflections from CAFCAN's Refugee Skills Trade sessions.</p>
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
      )}

      {/* 5. Photo Gallery, DARK */}
      <section id="photos" className="section-dark py-20">
        <div className="container mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-white text-center sm:text-left">Photo Gallery</h2>
            {photoItems.length > 0 && (
              <button
                onClick={downloadAllPhotos}
                disabled={zipping}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                <Download size={16} />
                {zipping ? `Zipping… ${zipProgress}%` : `Download All (${photoItems.length})`}
              </button>
            )}
          </div>

          {photoItems.length === 0 ? (
            <div className="border border-dashed border-white/20 rounded-xl py-16 text-center">
              <Images className="w-8 h-8 text-white/30 mx-auto mb-4" />
              <p className="text-white/60 text-sm">
                Drop program photos into <code className="text-white/80">src/assets/hub/cafcan-byp-newtonbrook/photos</code> and they will auto-appear here.
              </p>
            </div>
          ) : (
            <>
              <p className="text-white/40 text-sm text-center sm:text-left mb-12">Photos from the CAFCAN Black Youth Program at Newtonbrook Secondary School.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {visiblePhotos.map((photo, i) => (
                  <div
                    key={`${photo.src}-${i}`}
                    className="group relative overflow-hidden rounded-xl bg-white/5 border border-white/10 shadow-lg"
                  >
                    <button onClick={() => openPhoto(i)} className="block w-full text-left">
                      <img
                        src={photo.thumb ?? photo.src}
                        alt={photo.title || "Hub photo"}
                        className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        decoding="async"
                        loading="lazy"
                      />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); downloadSinglePhoto(photo.src, photo.title); }}
                      className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 z-10"
                      aria-label="Download photo"
                      title="Download photo"
                    >
                      <Download size={14} className="text-white" />
                    </button>
                    {photo.title && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity pointer-events-none">
                        <p className="text-white text-xs line-clamp-2">{photo.title}</p>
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
            </>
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
                {p.logo ? (
                  <img loading="lazy" src={p.logo} alt={p.name} className="h-full w-auto object-contain max-w-[180px]" />
                ) : (
                  <span className="font-serif text-sm md:text-base font-semibold text-foreground text-center px-2">{p.name}</span>
                )}
              </div>
            ))}
          </div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 max-w-3xl mx-auto">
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

      {/* 8. Quick Outcomes, DARK */}
      <section id="outcomes" className="section-dark py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-12 text-center">What the Program Builds</h2>
          <div className="grid grid-cols-1 min-[370px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {outcomes.map((o) => (
              <div key={o.label} className="bg-white/5 border border-white/10 rounded-sm px-2 py-6 text-center">
                <p className="text-xl font-bold text-impact-blue">{o.value}</p>
                <p className="text-white/75 text-xs mt-1">{o.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Final CTA, DARK */}
      <section className="section-dark py-24 border-t border-white/10">
        <div className="container mx-auto px-6 text-center max-w-2xl">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-6">Build your Impact Media Hub</h2>
          <p className="text-white/60 mb-10">Let's turn your program's impact into a living, shareable media page.</p>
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

export default HubCafcanBYP;
