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

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-6 py-3.5">
        <a href={homePath} className="flex min-w-0 items-center gap-2">
          <img src="/logo.svg" alt="" className="h-5 w-5 shrink-0" />
          <span className="truncate text-sm font-semibold tracking-tight">studenta.bremlo.uk</span>
        </a>

        <nav
          aria-label={t("navPrimary")}
          className="hidden items-center gap-5 text-sm text-muted-foreground md:flex"
        >
          <a
            href={`${homePath}#offers`}
            className="transition-colors hover:text-foreground"
          >
            {t("navOffers")}
          </a>
          <a
            href={`${homePath}#categories`}
            className="transition-colors hover:text-foreground"
          >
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

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={checklistPath}
            aria-label={`${t("navChecklist")}${savedCount > 0 ? ` (${savedCount})` : ""}`}
            aria-current={location.route.name === "checklist" ? "page" : undefined}
            className={`relative inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              savedCount > 0
                ? "border-emerald-500/30 bg-emerald-500/10 text-foreground hover:bg-emerald-500/15"
                : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("navChecklist")}</span>
            {savedCount > 0 && (
              <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold leading-4 text-white dark:bg-emerald-500">
                {savedCount}
              </span>
            )}
          </a>

          <div
            className="flex h-8 overflow-hidden rounded-md border border-border"
            role="group"
            aria-label={t("languageLabel")}
          >
            {(["en", "de"] as Locale[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                aria-pressed={locale === l}
                className={`inline-flex h-full items-center justify-center px-2.5 text-xs font-semibold uppercase transition-colors ${
                  locale === l
                    ? "bg-primary text-primary-foreground"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border transition-colors hover:bg-accent"
            aria-label={t("toggleTheme")}
          >
            <Sun aria-hidden="true" className="hidden h-3.5 w-3.5 dark:block" />
            <Moon aria-hidden="true" className="block h-3.5 w-3.5 dark:hidden" />
          </button>
        </div>
      </div>
    </header>
  );
}
