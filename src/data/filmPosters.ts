import { featuredStories } from "@/components/home/featuredStories";

// Keys match the Vimeo IDs already used by the portfolio and case studies.
const files = import.meta.glob<string>("../assets/posters/*.webp", { eager: true, import: "default" });

export function filmPoster(id: string): string | undefined {
  return featuredStories.find(({ study }) => study.heroVimeoId === id)?.poster
    ?? files[`../assets/posters/${id}.webp`];
}
