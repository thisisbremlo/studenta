import { describe, expect, it } from "vitest";
import { benefits } from "@/data/benefits";
import { categoryCopy } from "@/data/editorial";
import type { AppLocation, Locale } from "@/lib/router";
import { pageMeta } from "@/lib/meta";

const LOCALES: Locale[] = ["en", "de"];

/** One location per route the app can show. */
const LOCATIONS: AppLocation[] = [
  { locale: "en", route: { name: "home" }, search: "" },
  { locale: "en", route: { name: "category", category: "development" }, search: "" },
  { locale: "en", route: { name: "packs" }, search: "" },
  { locale: "en", route: { name: "checklist" }, search: "" },
  { locale: "en", route: { name: "grounding" }, search: "" },
  { locale: "en", route: { name: "verification" }, search: "" },
  { locale: "en", route: { name: "changelog" }, search: "" },
  { locale: "en", route: { name: "legal", kind: "imprint" }, search: "" },
  { locale: "en", route: { name: "legal", kind: "privacy" }, search: "" },
];

describe("pageMeta", () => {
  it("gives every page and locale a title and a description", () => {
    for (const locale of LOCALES) {
      for (const base of LOCATIONS) {
        const meta = pageMeta({ ...base, locale });
        expect(meta.title.trim().length, `${base.route.name} ${locale} title`).toBeGreaterThan(0);
        expect(
          meta.description.trim().length,
          `${base.route.name} ${locale} description`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("marks only the saved list as noindex", () => {
    for (const locale of LOCALES) {
      for (const base of LOCATIONS) {
        const meta = pageMeta({ ...base, locale });
        expect(meta.noindex === true, `${base.route.name} ${locale}`).toBe(
          base.route.name === "checklist",
        );
      }
    }
  });

  it("names the offer count in the home description", () => {
    for (const locale of LOCALES) {
      const meta = pageMeta({ locale, route: { name: "home" }, search: "" });
      expect(meta.description).toContain(String(benefits.length));
    }
  });

  it("uses the category copy for a category page", () => {
    const meta = pageMeta({
      locale: "en",
      route: { name: "category", category: "development" },
      search: "",
    });
    expect(meta.title).toContain(categoryCopy.development.title);
    expect(meta.description).toBe(categoryCopy.development.description);
  });

  it("keeps the site name in the title of every page but the home page", () => {
    for (const base of LOCATIONS) {
      const meta = pageMeta({ ...base, locale: "en" });
      if (base.route.name === "home") continue;
      expect(meta.title).toContain("studenta.bremlo.uk");
    }
  });

  it("falls back to the pack index for an unknown pack", () => {
    const known = pageMeta({ locale: "en", route: { name: "packs" }, search: "" });
    const unknown = pageMeta({
      locale: "en",
      route: { name: "pack", id: "does-not-exist" },
      search: "",
    });
    expect(unknown.title).toBe(known.title);
    expect(unknown.description).toBe(known.description);
  });
});
