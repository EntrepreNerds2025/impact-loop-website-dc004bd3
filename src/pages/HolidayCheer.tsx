import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUpRight, CalendarDays, Images, MapPin, Video } from "lucide-react";
import StudioLayout from "@/components/layout/StudioLayout";
import MediaLightbox, { type MediaItem } from "@/components/shared/MediaLightbox";
import { supabase } from "@/integrations/supabase/client";
import { useStoryMeta } from "@/hooks/useStoryMeta";
import logo from "@/assets/tropicana-holidaycheer-logo.png.asset.json";
import ui from "@/components/home/Home.module.css";
import hub from "@/components/hub/Hub.module.css";
import s from "./HolidayCheer.module.css";

const collections = [
  { title: "Holiday Cheer highlights", count: 18, url: "https://drive.google.com/drive/folders/1yidKnCv1CQv2T_7NoLkpQHOIbVIQdc-V" },
  { title: "Full event photo collection", count: 119, url: "https://drive.google.com/drive/folders/1oUuMHyWVyF8mfDacEYbchDWoDoE7fe-M" },
];

export default function HolidayCheer() {
  useStoryMeta("Holiday Cheer: A Community Celebration", "Tropicana Community Services’ Holiday Community Celebration, Saturday, December 12, 2026. Watch the event film and explore the photos.", "/holidaycheer");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const { data: photos = [], isPending, isError, refetch } = useQuery({
    queryKey: ["hub-photos", "holidaycheer"],
    queryFn: async () => {
      const { data, error } = await supabase.from("hub_photos")
        .select("id,image_url,caption,sort_order").eq("hub_slug", "holidaycheer")
        .order("sort_order").order("id").limit(100);
      if (error) throw error;
      return data;
    },
  });
  const items: MediaItem[] = photos.map(photo => ({ type: "photo", src: photo.image_url, title: photo.caption ?? "Holiday Cheer event photo" }));
  const cover = photos[0]?.image_url;

  useEffect(() => {
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const previous = favicon?.getAttribute("href");
    if (favicon) favicon.href = "/holidaycheer-favicon.png";
    return () => { if (favicon && previous) favicon.setAttribute("href", previous); };
  }, []);

  return <StudioLayout>
    <section id="overview" className={`${ui.shell} ${hub.intro} ${s.intro}`}>
      <div>
        <div className={s.logo}><img src={logo.url} alt="Tropicana Community Services" /></div>
        <p className={s.eyebrow}>Holiday Community Celebration</p>
        <h1>Holiday Cheer<span>A Community Celebration</span></h1>
        <p className={s.description}>A free celebration for families and seniors to meet neighbours, share in the season, and feel part of the community.</p>
        <div className={s.details}>
          <p><CalendarDays size={17} />Saturday, December 12, 2026 · 11 a.m.–2 p.m.</p>
          <p><MapPin size={17} />1385 Huntingwood Drive, Scarborough</p>
        </div>
        <div className={s.actions}>
          <a href="#hero-video" className={ui.action}>Watch the film <ArrowDown /></a>
          <a href="#photos" className={ui.underline}>Explore photos <ArrowDown /></a>
        </div>
      </div>
      {cover && <img src={cover} alt="A young guest in a red holiday sweater at the Tropicana celebration" />}
    </section>
    <nav className={hub.navigation} aria-label="Hub sections">
      <a href="#overview"><CalendarDays size={15} />The celebration</a>
      <a href="#hero-video"><Video size={15} />Event film</a>
      <a href="#photos"><Images size={15} />Photos</a>
    </nav>
    <div className={hub.content}>
      <section id="hero-video" className={`section-dark ${s.film}`}>
        <div className={ui.shell}>
          <p className={s.eyebrow}>The event film</p>
          <h2>Share in the celebration.</h2>
          <iframe src="https://player.vimeo.com/video/1257941016?autoplay=0&title=0&byline=0&portrait=0" title="Holiday Cheer — event film" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className={s.player} />
          <a href="https://vimeo.com/1257941016" target="_blank" rel="noreferrer" className={s.vimeo}>Watch on Vimeo <ArrowUpRight size={16} /></a>
          <p className={s.about}>Hosted by Tropicana Community Services, Holiday Cheer brought the community together for the holiday season. The event programme included a holiday lunch, children’s crafts, live steelpan by Tropicana students, and a toy drive and gift distribution led by the Timeless Treasures seniors.</p>
        </div>
      </section>
      <section id="photos" className={s.photos}>
        <div className={ui.shell}>
          <div className={s.heading}><div><p className={s.eyebrow}>Moments from the day</p><h2>Holiday Cheer in photos.</h2></div><p>Open a photo to explore the gallery.</p></div>
          {isPending && <p role="status">Loading event photos…</p>}
          {isError && <div role="alert"><p>We couldn’t load the photos. You can still open the collections below.</p><button onClick={() => refetch()} className={s.more}>Try again</button></div>}
          {!isPending && !isError && photos.length === 0 && <p>The photo collections are available below.</p>}
          <div className={s.gallery}>
            {(showAll ? items : items.slice(0, 9)).map((photo, i) => <button key={photo.src} onClick={() => setLightboxIndex(i)} aria-label={`Open Holiday Cheer photo ${i + 1}`}>
              <img src={photo.src} alt={photo.title} loading="lazy" decoding="async" />
              <span>View photo <ArrowUpRight size={16} /></span>
            </button>)}
          </div>
          {items.length > 9 && <button className={s.more} onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer photos" : "View all 18 highlights"}</button>}
          <div className={s.collections}>
            {collections.map(collection => <a key={collection.url} href={collection.url} target="_blank" rel="noreferrer">
              <Images size={22} /><div><h3>{collection.title}</h3><p>{collection.count} photos · Open in Google Drive</p></div><ArrowUpRight size={24} />
            </a>)}
          </div>
        </div>
      </section>
    </div>
    <MediaLightbox items={items} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />
  </StudioLayout>;
}