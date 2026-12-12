import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useVisibleMotion } from "@/hooks/useVisibleMotion";
import clip from "@/assets/reels/black-creek.mp4";
import mobileClip from "@/assets/reels/black-creek-mobile.mp4";
import s from "./Story.module.css";

function needsPlayButton() {
  const { connection } = navigator as Navigator & { connection?: { saveData: boolean; effectiveType: string } };
  return window.matchMedia("(max-width: 740px)").matches || connection?.saveData || /[23]g/.test(connection?.effectiveType ?? "");
}

export default function FilmPreview() {
  const { ref, visible, reduced } = useVisibleMotion<HTMLVideoElement>();
  const range = useRef<HTMLInputElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(() => reduced || needsPlayButton());
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { if (reduced) setPaused(true); }, [reduced]);

  useEffect(() => {
    const reel = ref.current;
    if (!reel || failed) return;
    if (paused || !visible) {
      if (!reel.paused) reel.pause();
      return;
    }
    if (!reel.src) reel.src = window.matchMedia("(max-width: 740px)").matches ? mobileClip : clip;
    let active = true;
    reel.play().catch(() => { if (active) setPaused(true); });
    return () => { active = false; };
  }, [ref, paused, visible, failed]);

  function sync(reel: HTMLVideoElement) {
    if (!range.current || !timer.current || !reel.duration) return;
    range.current.max = String(reel.duration);
    range.current.value = String(reel.currentTime);
    timer.current.textContent = "0:0" + Math.floor(reel.currentTime);
  }

  if (failed) return null;
  return (
    <>
      <video ref={ref} muted playsInline loop preload="none" aria-hidden tabIndex={-1} disablePictureInPicture
        onError={() => setFailed(true)} onLoadedData={() => setReady(true)} data-ready={ready}
        onTimeUpdate={event => sync(event.currentTarget)} onLoadedMetadata={event => sync(event.currentTarget)} />
      <div className={s.scrub} role="group" aria-label="Black Creek film preview">
        <button onClick={() => setPaused(value => !value)} aria-label={paused ? "Play preview" : "Pause preview"}>
          {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
          {!ready && <span>Preview</span>}
        </button>
        <input type="range" hidden={!ready} ref={range} aria-label="Preview time in seconds" min={0} step={0.05} defaultValue={0}
          onChange={event => {
            if (!ref.current) return;
            setPaused(true);
            ref.current.currentTime = event.currentTarget.valueAsNumber;
          }} />
        <span ref={timer} hidden={!ready}>0:00</span>
      </div>
    </>
  );
}
