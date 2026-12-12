import type { ReactNode } from "react";
import type { AppLocation, Route } from "@/lib/router";

/**
 * The module behind each route. The prerenderer turns this into a
 * `<link rel="modulepreload">`, so the page code loads with the entry script
 * instead of one round trip later.
 */
export const PAGE_SOURCES: Record<Route["name"], string> = {
  home: "src/pages/HomePage.tsx",
  category: "src/pages/CategoryPage.tsx",
  packs: "src/pages/PacksPage.tsx",
  pack: "src/pages/PacksPage.tsx",
  checklist: "src/pages/ChecklistPage.tsx",
  grounding: "src/pages/GroundingPage.tsx",
  verification: "src/pages/VerificationPage.tsx",
  changelog: "src/pages/ChangelogPage.tsx",
  legal: "src/pages/LegalPage.tsx",
  "not-found": "src/pages/NotFoundPage.tsx",
};

/**
 * Loads the page for one location. Every page is a dynamic import, so the
 * browser fetches only the code of the route it shows. The prerenderer and
 * the first client render await the same function, so both build the same
 * tree and hydration finds no difference.
 */
export async function loadPage(location: AppLocation): Promise<ReactNode> {
  switch (location.route.name) {
    case "home": {
      const { HomePage } = await import("@/pages/HomePage");
      return <HomePage location={location} />;
    }
    case "category": {
      const { CategoryPage } = await import("@/pages/CategoryPage");
      return <CategoryPage location={location} categoryId={location.route.category} />;
    }
    case "packs": {
      const { PacksPage } = await import("@/pages/PacksPage");
      return <PacksPage location={location} />;
    }
    case "pack": {
      const { PackPage } = await import("@/pages/PacksPage");
      return <PackPage location={location} packId={location.route.id} />;
    }
    case "checklist": {
      const { ChecklistPage } = await import("@/pages/ChecklistPage");
      return <ChecklistPage location={location} />;
    }
    case "grounding": {
      const { GroundingPage } = await import("@/pages/GroundingPage");
      return <GroundingPage location={location} />;
    }
    case "verification": {
      const { VerificationPage } = await import("@/pages/VerificationPage");
      return <VerificationPage location={location} />;
    }
    case "changelog": {
      const { ChangelogPage } = await import("@/pages/ChangelogPage");
      return <ChangelogPage location={location} />;
    }
    case "legal": {
      const { LegalPage } = await import("@/pages/LegalPage");
      return <LegalPage location={location} kind={location.route.kind} />;
    }
    case "not-found": {
      const { NotFoundPage } = await import("@/pages/NotFoundPage");
      return <NotFoundPage location={location} />;
    }
  }
}
