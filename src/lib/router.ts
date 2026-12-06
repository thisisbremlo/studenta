import { useEffect, useState } from "react";
import { categories, type Category } from "@/data/benefits";

export type Locale = "en" | "de";

export type Route =
  | { name: "home" }
  | { name: "category"; category: Category }
  | { name: "packs" }
  | { name: "pack"; id: string }
  | { name: "checklist" }
  | { name: "legal"; kind: "imprint" | "privacy" };

export interface AppLocation {
  locale: Locale;
  route: Route;
  /** Locale-independent path, e.g. "/packs/engineering". */
  path: string;
  /** Raw query string including the leading "?", or "". */
  search: string;
}

const ROUTE_EVENT = "studenta:routechange";
const CATEGORY_IDS = new Set<string>(categories.map((c) => c.id));

function parsePath(path: string): Route {
  if (path === "/") return { name: "home" };

  const segments = path.split("/").filter(Boolean);

  if (segments[0] === "category" && segments[1] && CATEGORY_IDS.has(segments[1])) {
    return { name: "category", category: segments[1] as Category };
  }
  if (segments[0] === "packs") {
    if (segments[1]) return { name: "pack", id: segments[1] };
    return { name: "packs" };
  }
  if (path === "/checklist") return { name: "checklist" };
  if (path === "/legal-notice" || path === "/impressum") return { name: "legal", kind: "imprint" };
  if (path === "/privacy-policy" || path === "/datenschutz") return { name: "legal", kind: "privacy" };

  return { name: "home" };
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

  return { locale, route: parsePath(path), path, search };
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
    case "legal":
      if (route.kind === "imprint") return locale === "de" ? "/impressum" : "/legal-notice";
      return locale === "de" ? "/datenschutz" : "/privacy-policy";
  }
}

export function navigate(href: string, options: { replace?: boolean; scroll?: boolean } = {}) {
  if (options.replace) {
    window.history.replaceState(null, "", href);
  } else {
    window.history.pushState(null, "", href);
  }
  window.dispatchEvent(new Event(ROUTE_EVENT));
  if (!options.replace && options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

/**
 * Replace the current URL without notifying the router. Used while the user
 * types in the search field so the input does not lose focus or reset.
 */
export function replaceUrl(href: string) {
  window.history.replaceState(null, "", href);
}

export function useLocation(): AppLocation {
  const [location, setLocation] = useState<AppLocation>(() => parseLocation());

  useEffect(() => {
    const update = () => setLocation(parseLocation());
    window.addEventListener("popstate", update);
    window.addEventListener(ROUTE_EVENT, update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener(ROUTE_EVENT, update);
    };
  }, []);

  return location;
}

export function withSearch(path: string, search: string): string {
  return search ? `${path}${search}` : path;
}

export function absoluteUrl(path: string): string {
  return `https://studenta.bremlo.uk${path}`;
}
