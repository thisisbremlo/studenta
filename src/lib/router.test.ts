import { describe, expect, it } from "vitest";
import { packs } from "@/data/editorial";
import { parseLocation, routePath, type Route } from "@/lib/router";

const packId = packs[0]!.id;

/** Every route the app knows, with one representative instance each. */
const ROUTES: { route: Route; en: string; de: string }[] = [
  { route: { name: "home" }, en: "/", de: "/de" },
  {
    route: { name: "category", category: "development" },
    en: "/category/development",
    de: "/de/category/development",
  },
  { route: { name: "packs" }, en: "/packs", de: "/de/packs" },
  { route: { name: "pack", id: packId }, en: `/packs/${packId}`, de: `/de/packs/${packId}` },
  { route: { name: "checklist" }, en: "/checklist", de: "/de/checklist" },
  { route: { name: "grounding" }, en: "/grounding", de: "/de/grounding" },
  { route: { name: "verification" }, en: "/verification", de: "/de/nachweis" },
  { route: { name: "changelog" }, en: "/changelog", de: "/de/neuigkeiten" },
  { route: { name: "legal", kind: "imprint" }, en: "/legal-notice", de: "/impressum" },
  { route: { name: "legal", kind: "privacy" }, en: "/privacy-policy", de: "/datenschutz" },
  { route: { name: "not-found" }, en: "/404", de: "/404" },
];

describe("routePath", () => {
  for (const entry of ROUTES) {
    it(`writes ${entry.route.name} in both locales`, () => {
      expect(routePath(entry.route, "en")).toBe(entry.en);
      expect(routePath(entry.route, "de")).toBe(entry.de);
    });
  }
});

describe("parseLocation", () => {
  it("reads the English home page", () => {
    expect(parseLocation("/", "")).toEqual({ locale: "en", route: { name: "home" }, search: "" });
  });

  it("reads the German home page", () => {
    expect(parseLocation("/de", "")).toEqual({ locale: "de", route: { name: "home" }, search: "" });
  });

  it("reads a German category page", () => {
    const location = parseLocation("/de/category/development", "");
    expect(location.locale).toBe("de");
    expect(location.route).toEqual({ name: "category", category: "development" });
  });

  it("reads a pack page", () => {
    expect(parseLocation(`/packs/${packId}`, "").route).toEqual({ name: "pack", id: packId });
  });

  it("keeps the query string", () => {
    const location = parseLocation("/", "?q=github&cat=development");
    expect(location.search).toBe("?q=github&cat=development");
  });

  it("ignores a trailing slash", () => {
    expect(parseLocation("/packs/", "").route).toEqual({ name: "packs" });
    expect(parseLocation("/de/", "").locale).toBe("de");
  });

  it("treats the German legal aliases as German", () => {
    const imprint = parseLocation("/impressum", "");
    expect(imprint.locale).toBe("de");
    expect(imprint.route).toEqual({ name: "legal", kind: "imprint" });

    const privacy = parseLocation("/datenschutz", "");
    expect(privacy.locale).toBe("de");
    expect(privacy.route).toEqual({ name: "legal", kind: "privacy" });
  });

  it("reads the German guide slugs", () => {
    expect(parseLocation("/de/nachweis", "").route).toEqual({ name: "verification" });
    expect(parseLocation("/de/neuigkeiten", "").route).toEqual({ name: "changelog" });
  });

  it("sends an unknown path to the 404 page, not to the home page", () => {
    expect(parseLocation("/this-page-does-not-exist", "").route).toEqual({ name: "not-found" });
    expect(parseLocation("/category/nope", "").route).toEqual({ name: "not-found" });
    expect(parseLocation("/de/this-page-does-not-exist", "").route).toEqual({ name: "not-found" });
  });

  it("round-trips every route through its URL", () => {
    for (const entry of ROUTES) {
      for (const locale of ["en", "de"] as const) {
        const url = routePath(entry.route, locale);
        expect(parseLocation(url, "").route).toEqual(entry.route);
      }
    }
  });
});
