import { useEffect } from "react";
import { absoluteUrl, routePath, type AppLocation } from "@/lib/router";

export interface PageMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

function setNamedMeta(name: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setPropertyMeta(property: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("property", property);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let element = document.head.querySelector<HTMLLinkElement>(selector);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    if (hreflang) element.setAttribute("hreflang", hreflang);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

/**
 * Keep title, description, canonical, hreflang and Open Graph tags in sync
 * with the current route. Static defaults live in index.html; this only
 * overrides them for the page being rendered.
 */
export function usePageMeta(location: AppLocation, meta: PageMeta) {
  const canonical = absoluteUrl(routePath(location.route, location.locale));
  const english = absoluteUrl(routePath(location.route, "en"));
  const german = absoluteUrl(routePath(location.route, "de"));

  useEffect(() => {
    document.title = meta.title;
    setNamedMeta("description", meta.description);
    setNamedMeta("robots", meta.noindex ? "noindex, follow" : "index, follow");

    setLink("canonical", canonical);
    setLink("alternate", english, "en");
    setLink("alternate", german, "de");
    setLink("alternate", english, "x-default");

    setPropertyMeta("og:title", meta.title);
    setPropertyMeta("og:description", meta.description);
    setPropertyMeta("og:url", canonical);
    setPropertyMeta("og:locale", location.locale === "de" ? "de_DE" : "en_US");
    setPropertyMeta("og:locale:alternate", location.locale === "de" ? "en_US" : "de_DE");

    document.documentElement.lang = location.locale;
  }, [
    canonical,
    english,
    german,
    location.locale,
    meta.title,
    meta.description,
    meta.noindex,
  ]);
}
