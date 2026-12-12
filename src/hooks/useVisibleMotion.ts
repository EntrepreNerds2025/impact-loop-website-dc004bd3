import { useEffect, useRef, useState } from "react";

// A visible tab alone isn't enough. Stop the work when the section leaves the screen.
const motionPreference = "(prefers-reduced-motion: reduce)";

export function useVisibleMotion<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(() =>
    typeof window === "undefined" || !("IntersectionObserver" in window) || window.matchMedia(motionPreference).matches,
  );
  useEffect(() => {
    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const media = window.matchMedia(motionPreference);
    const preference = () => setReduced(media.matches);
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    preference();
    update();
    observer.observe(element);
    media.addEventListener?.("change", preference);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      media.removeEventListener?.("change", preference);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return { ref, visible, reduced };
}
