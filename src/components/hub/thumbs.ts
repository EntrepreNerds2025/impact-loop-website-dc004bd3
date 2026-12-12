const thumbs = import.meta.glob<string>("../../assets/thumbs/**/*.webp", { eager: true, import: "default" });

export function thumbnail(path: string) {
  return thumbs[path.replace("../assets/hub/", "../../assets/thumbs/").replace(/\.[^/.]+$/, ".webp")];
}
