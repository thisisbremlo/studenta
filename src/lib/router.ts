import { createContext, useContext, useEffect, useState } from "react";
import { categories, type Category } from "@/data/categories";

export type Locale = "en" | "de";

export type Route =
  | { name: "home" }
  | { name: "category"; category: Category }
  | { name: "packs" }
  | { name: "pack"; id: string }
  | { name: "checklist" }
  | { name: "grounding" }
  | { name: "verification" }
  | { name: "changelog" }
  | { name: "legal"; kind: "imprint" | "privacy" }
  | { name: "not-found" };

export interface AppLocation {
  locale: Locale;
  route: Route;
  /** Raw query string including the leading "?", or "". */
  search: string;
}

const ROUTE_EVENT = "studenta:routechange";
const CATEGORY_IDS = new Set<string>(categories.map((category) => category.id));

/** Lets the prerenderer render a fixed location instead of reading the DOM. */
export const LocationContext = createContext<AppLocation | null>(null);

const SSR_LOCATION: AppLocation = { locale: "en", route: { name: "home" }, search: "" };

function parsePath(path: string): Route {
  if (path === "/") return { name: "home" };

  const segments = path.split("/").filter(Boolean);

  if (segments[0] === "category" && segments[1] && CATEGORY_IDS.has(segments[1])) {
    return { name: "category", category: segments[1] as Category };
  }
  if (segments[0] === "packs") {
    return segments[1] ? { name: "pack", id: segments[1] } : { name: "packs" };
  }
  if (path === "/checklist") return { name: "checklist" };
  if (path === "/grounding") return { name: "grounding" };
  if (path === "/verification" || path === "/nachweis") return { name: "verification" };
  if (path === "/changelog" || path === "/neuigkeiten") return { name: "changelog" };
  if (path === "/legal-notice" || path === "/impressum") return { name: "legal", kind: "imprint" };
  if (path === "/privacy-policy" || path === "/datenschutz") {
    return { name: "legal", kind: "privacy" };
  }

  // Anything else is a 404: a wrong link, a removed offer, a typo.
  return { name: "not-found" };
}

export function parseLocation(
  pathname: string = window.location.pathname,
  search: string = window.location.search,
): AppLocation {
  let path = decodeURIComponent(pathname).replace(/\/+$/, "") || "/";
  let locale: Locale = "en";

  if (path === "/de") {
    locale = "de";
    path = "/";
  } else if (path.startsWith("/de/")) {
    locale = "de";
    path = path.slice(3) || "/";
  }

  // German legal aliases are German-only URLs.
  if (path === "/impressum" || path === "/datenschutz") locale = "de";

  return { locale, route: parsePath(path), search };
}

export function routePath(route: Route, locale: Locale): string {
  const prefix = locale === "de" ? "/de" : "";

  switch (route.name) {
    case "home":
      return locale === "de" ? "/de" : "/";
    case "category":
      return `${prefix}/category/${route.category}`;
    case "packs":
      return `${prefix}/packs`;
    case "pack":
      return `${prefix}/packs/${route.id}`;
    case "checklist":
      return `${prefix}/checklist`;
    case "grounding":
      return `${prefix}/grounding`;
    case "verification":
      return locale === "de" ? "/de/nachweis" : "/verification";
    case "changelog":
      return locale === "de" ? "/de/neuigkeiten" : "/changelog";
    case "legal":
      if (route.kind === "imprint") return locale === "de" ? "/impressum" : "/legal-notice";
      return locale === "de" ? "/datenschutz" : "/privacy-policy";
    case "not-found":
      return "/404";
  }
}

export function navigate(href: string) {
  window.history.pushState(null, "", href);
  window.dispatchEvent(new Event(ROUTE_EVENT));
  window.scrollTo({ top: 0, behavior: "auto" });
}

/** Replace the URL silently so typing in the search field keeps focus. */
export function replaceUrl(href: string) {
  window.history.replaceState(null, "", href);
}

export function useLocation(): AppLocation {
  const provided = useContext(LocationContext);
  const [location, setLocation] = useState<AppLocation>(() =>
    typeof window === "undefined" ? SSR_LOCATION : parseLocation(),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => setLocation(parseLocation());
    window.addEventListener("popstate", update);
    window.addEventListener(ROUTE_EVENT, update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener(ROUTE_EVENT, update);
    };
  }, []);

  return provided ?? location;
}

export function absoluteUrl(path: string): string {
  return `https://studenta.bremlo.uk${path}`;
}
