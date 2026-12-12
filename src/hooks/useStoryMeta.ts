import { useEffect } from "react";
import { resetSEO, setSEO } from "@/lib/seo";

export function useStoryMeta(title: string, description: string, path: string) {
  useEffect(() => {
    setSEO({ title: title + " | Impact Loop", description, path, ogType: "website" });
    return resetSEO;
  }, [title, description, path]);
}
