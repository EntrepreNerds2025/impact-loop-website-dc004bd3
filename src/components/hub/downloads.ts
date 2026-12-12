import { saveAs } from "file-saver";
import type { MediaItem } from "@/components/shared/MediaLightbox";

async function original(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error("Original unavailable");
  const blob = await response.blob();
  if (!blob.type.startsWith("image/")) throw new Error("Invalid photo");
  return { blob, ext: blob.type.slice(6).replace("jpeg", "jpg") };
}

export async function downloadSinglePhoto(src: string, title = "Photo") {
  try {
    const { blob, ext } = await original(src);
    saveAs(blob, title.replace(/[^a-zA-Z0-9-_ ]/g, "") + "." + ext);
  } catch {
    window.open(src, "_blank", "noopener,noreferrer");
  }
}

export async function saveAlbum(photos: MediaItem[], name: string, progress: (value: number) => void) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const folder = zip.folder(name)!;
  for (const [i, photo] of photos.entries()) {
    const { blob, ext } = await original(photo.src);
    const label = (photo.title || "Photo").replace(/[^a-zA-Z0-9-_ ]/g, "");
    folder.file(String(i + 1).padStart(3, "0") + "-" + label + "." + ext, blob);
    progress(Math.round(((i + 1) / photos.length) * 100));
  }
  saveAs(await zip.generateAsync({ type: "blob" }), name + ".zip");
}
