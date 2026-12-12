import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ChecklistToast } from "@/components/ChecklistToast";
import { SiteFooter } from "@/components/SiteFooter";
import { useLocale } from "@/i18n/locale";
import type { AppLocation } from "@/lib/router";
import { HomePage } from "@/pages/HomePage";
import { CategoryPage } from "@/pages/CategoryPage";
import { PacksPage, PackPage } from "@/pages/PacksPage";
import { ChecklistPage } from "@/pages/ChecklistPage";
import { GroundingPage } from "@/pages/GroundingPage";
import { VerificationPage } from "@/pages/VerificationPage";
import { ChangelogPage } from "@/pages/ChangelogPage";
import { LegalPage } from "@/pages/LegalPage";

function App({ location }: { location: AppLocation }) {
  const { t } = useLocale();

  let page: ReactNode;
  switch (location.route.name) {
    case "home":
      page = <HomePage location={location} />;
      break;
    case "category":
      page = <CategoryPage location={location} categoryId={location.route.category} />;
      break;
    case "packs":
      page = <PacksPage location={location} />;
      break;
    case "pack":
      page = <PackPage location={location} packId={location.route.id} />;
      break;
    case "checklist":
      page = <ChecklistPage location={location} />;
      break;
    case "grounding":
      page = <GroundingPage location={location} />;
      break;
    case "verification":
      page = <VerificationPage location={location} />;
      break;
    case "changelog":
      page = <ChangelogPage location={location} />;
      break;
    case "legal":
      page = <LegalPage location={location} kind={location.route.kind} />;
      break;
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:border-border focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-lg"
      >
        {t("skipToContent")}
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {page}
      </main>
      <SiteFooter />
      <ChecklistToast />
    </div>
  );
}

export default App;
