import { Lunicon } from "@/components/Lunicon";
import { useLocale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import { useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

const FOCUS_RING =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background";

const LINK = "inline-flex h-14 items-center text-[14px] transition-colors";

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
  const onPacks = route === "packs" || route === "pack";
  const onChecklist = route === "checklist";

  // On subpages the home index is gone, so the header carries the three ways back.
  const links: { href: string; label: string; active: boolean }[] = [
    { href: `${homePath}#offers`, label: t("navOffers"), active: false },
    { href: `${homePath}#categories`, label: t("navCategories"), active: false },
    { href: packsPath, label: t("navPacks"), active: onPacks },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <a
          href={homePath}
          aria-label={t("homeLink")}
          className={`inline-flex items-center gap-2 ${FOCUS_RING}`}
        >
          <img src="/logo.svg" alt="" className="h-[18px] w-[18px] shrink-0 dark:invert" />
          <span className="wordmark text-[16px] tracking-[-0.03em]">studenta</span>
        </a>

        <nav aria-label={t("navPrimary")} className="flex items-center gap-4 sm:gap-6">
          {!onChecklist &&
            links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={`${LINK} hidden sm:inline-flex ${FOCUS_RING} ${
                  link.active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </a>
            ))}

          {/* The saved list reads as a control, not as one more word in the line. */}
          <a
            href={checklistPath}
            aria-label={`${t("navChecklist")}${savedCount > 0 ? ` (${savedCount})` : ""}`}
            title={t("navChecklist")}
            aria-current={onChecklist ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-[13px] font-medium transition-colors ${FOCUS_RING} ${
              onChecklist
                ? "border-foreground/25 bg-secondary text-foreground"
                : "border-border bg-card text-foreground hover:bg-accent"
            }`}
          >
            <Lunicon
              name={savedCount > 0 ? "bookmark-check" : "bookmark"}
              className="h-4 w-4 shrink-0 text-muted-foreground"
            />
            {savedCount > 0 && (
              <span className="text-[12px] tabular-nums text-muted-foreground">{savedCount}</span>
            )}
          </a>
        </nav>
      </div>
    </header>
  );
}
