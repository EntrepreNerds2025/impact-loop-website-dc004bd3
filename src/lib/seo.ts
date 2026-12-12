const DEFAULT_TITLE = "Impact Loop | Documentary Films & Impact Reporting";
const DEFAULT_DESCRIPTION =
  "Toronto-based Impact Loop helps nonprofits and their partners show what changed through documentary films, firsthand accounts and reports for funders.";
const DEFAULT_IMAGE = "https://impactloop.ca/images/impact-loop-social.jpg";

function setOrCreateMeta(property: string, content: string, isOg = false) {
  const attr = isOg ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function setSEO({
  title,
  description,
  ogTitle,
  ogDescription,
  ogImage,
  ogType = "article",
  canonical,
  path,
}: {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  canonical?: string;
  path?: string;
}) {
  document.title = title || DEFAULT_TITLE;
  setOrCreateMeta("description", description || DEFAULT_DESCRIPTION);
  setOrCreateMeta("og:title", ogTitle || title || DEFAULT_TITLE, true);
  setOrCreateMeta("og:description", ogDescription || description || DEFAULT_DESCRIPTION, true);
  setOrCreateMeta("og:type", ogType, true);
  setOrCreateMeta("og:image", ogImage || DEFAULT_IMAGE, true);
  setOrCreateMeta("twitter:title", ogTitle || title || DEFAULT_TITLE);
  setOrCreateMeta("twitter:description", ogDescription || description || DEFAULT_DESCRIPTION);
  setOrCreateMeta("twitter:image", ogImage || DEFAULT_IMAGE);
  const resolvedCanonical =
    canonical ||
    (path && typeof window !== "undefined" ? `${window.location.origin}${path}` : undefined);
  if (resolvedCanonical) {
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", resolvedCanonical);
  }
}

export function resetSEO() {
  setSEO({ ogType: "website" });
  document.querySelector('link[rel="canonical"]')?.remove();
}
