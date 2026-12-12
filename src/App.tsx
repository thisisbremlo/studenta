import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ChecklistToast } from "@/components/ChecklistToast";
import { SiteFooter } from "@/components/SiteFooter";
import { useLocale } from "@/i18n/locale";

/**
 * The frame around every page. The page itself arrives as a node, so each
 * route can load its own code (see `src/pages/load.tsx`).
 */
function App({ page }: { page: ReactNode }) {
  const { t } = useLocale();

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
