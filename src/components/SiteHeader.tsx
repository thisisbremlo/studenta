import { useState, useEffect } from "react";
import { Bookmark, Moon, Sun } from "lucide-react";
import { useLocale, type Locale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import { useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

function getInitialDark() {
  if (typeof window === "undefined") return true;
  return localStorage.getItem("theme") !== "light";
}

export function SiteHeader() {
  const { locale, setLocale, t } = useLocale();
  const location = useLocation();
  const saved = useChecklist();
  const mounted = useMounted();
  const savedCount = mounted ? saved.length : 0;
  const [dark, setDark] = useState(getInitialDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const homePath = routePath({ name: "home" }, locale);
  const packsPath = routePath({ name: "packs" }, locale);
  const checklistPath = routePath({ name: "checklist" }, locale);
  const onPacks = location.route.name === "packs" || location.route.name === "pack";
  const onChecklist = location.route.name === "checklist";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-6">
        <a href={homePath} className="flex min-w-0 items-center gap-2">
          <img src="/logo.svg" alt="" className="h-5 w-5 shrink-0" />
          <span className="truncate text-[13px] font-medium tracking-tight">studenta.bremlo.uk</span>
        </a>

        <nav
          aria-label={t("navPrimary")}
          className="hidden items-center gap-5 text-[13px] text-muted-foreground md:flex"
        >
          <a href={`${homePath}#offers`} className="transition-colors hover:text-foreground">
            {t("navOffers")}
          </a>
          <a href={`${homePath}#categories`} className="transition-colors hover:text-foreground">
            {t("navCategories")}
          </a>
          <a
            href={packsPath}
            aria-current={onPacks ? "page" : undefined}
            className={onPacks ? "text-foreground" : "transition-colors hover:text-foreground"}
          >
            {t("navPacks")}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <a
            href={checklistPath}
            aria-label={`${t("navChecklist")}${savedCount > 0 ? ` (${savedCount})` : ""}`}
            aria-current={onChecklist ? "page" : undefined}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] transition-colors hover:bg-accent ${
              onChecklist ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("navChecklist")}</span>
            {savedCount > 0 && (
              <span className="text-[11px] font-medium tabular-nums text-ink">{savedCount}</span>
            )}
          </a>

          <div className="flex items-center rounded-md bg-secondary p-0.5" role="group" aria-label={t("languageLabel")}>
            {(["en", "de"] as Locale[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                aria-pressed={locale === l}
                className={`inline-flex h-7 items-center justify-center rounded px-2 text-[11px] font-medium uppercase transition-colors ${
                  locale === l
                    ? "bg-card text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label={t("toggleTheme")}
          >
            <Sun aria-hidden="true" className="hidden h-4 w-4 dark:block" />
            <Moon aria-hidden="true" className="block h-4 w-4 dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
}
