import { useLocale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import { useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

const FOCUS_RING =
  "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const LINK_BASE = "inline-flex min-h-9 items-center text-[13px] transition-colors sm:min-h-0";

export function SiteHeader() {
  const { locale, t } = useLocale();
  const location = useLocation();
  const saved = useChecklist();
  const mounted = useMounted();
  const savedCount = mounted ? saved.length : 0;

  const route = location.route.name;
  const homePath = routePath({ name: "home" }, locale);
  const packsPath = routePath({ name: "packs" }, locale);
  const checklistPath = routePath({ name: "checklist" }, locale);
  const onHome = route === "home";
  const onPacks = route === "packs" || route === "pack";
  const onChecklist = route === "checklist";

  // On subpages the home index is gone, so the header carries the three ways back.
  const links: { href: string; label: string; active: boolean }[] = [
    { href: `${homePath}#offers`, label: t("navOffers"), active: false },
    { href: `${homePath}#categories`, label: t("navCategories"), active: false },
    { href: packsPath, label: t("navPacks"), active: onPacks },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:h-[72px] sm:flex-nowrap sm:px-6 sm:py-0">
        <a
          href={homePath}
          aria-label={t("homeLink")}
          className={`flex min-w-0 items-center gap-2 ${FOCUS_RING}`}
        >
          <img src="/logo.svg" alt="" className="h-5 w-5 shrink-0" />
          <span
            className={`truncate text-[13px] font-medium tracking-tight ${
              onHome ? "" : "hidden sm:inline"
            }`}
          >
            studenta.bremlo.uk
          </span>
        </a>

        {!onHome && (
          <nav
            aria-label={t("navPrimary")}
            className="order-last flex w-full items-center gap-4 sm:order-none sm:w-auto"
          >
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={`${LINK_BASE} whitespace-nowrap ${FOCUS_RING} ${
                  link.active
                    ? "text-foreground underline decoration-1 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}

        <a
          href={checklistPath}
          aria-label={`${t("navChecklist")}${savedCount > 0 ? ` (${savedCount})` : ""}`}
          aria-current={onChecklist ? "page" : undefined}
          className={`${LINK_BASE} ${FOCUS_RING} inline-flex shrink-0 items-baseline gap-1 font-medium ${
            onChecklist
              ? "text-foreground underline decoration-1 underline-offset-4"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {t("navChecklist")}
          {savedCount > 0 && (
            <span className="tabular-nums text-muted-foreground">({savedCount})</span>
          )}
        </a>
      </div>
    </header>
  );
}
