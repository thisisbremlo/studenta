import { useEffect, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import type { LuniconName } from "@/components/lunicons/paths";
import { useLocale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import { useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

type NavLink = {
  href: string;
  label: string;
  icon: LuniconName;
  active: boolean;
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SiteHeader() {
  const { locale, t } = useLocale();
  const location = useLocation();
  const saved = useChecklist();
  const mounted = useMounted();
  const savedCount = mounted ? saved.length : 0;
  const [progress, setProgress] = useState(0);

  const route = location.route.name;
  const homePath = routePath({ name: "home" }, locale);
  const packsPath = routePath({ name: "packs" }, locale);
  const checklistPath = routePath({ name: "checklist" }, locale);
  const onHome = route === "home";
  const onCategory = route === "category";
  const onPacks = route === "packs" || route === "pack";
  const onChecklist = route === "checklist";

  // Thin reading-progress hairline on the header's lower edge.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 8 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const links: NavLink[] = [
    { href: `${homePath}#offers`, label: t("navOffers"), icon: "tag", active: onHome },
    {
      href: `${homePath}#categories`,
      label: t("navCategories"),
      icon: "layout-grid",
      active: onCategory,
    },
    { href: packsPath, label: t("navPacks"), icon: "graduation-cap", active: onPacks },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-3 md:h-16">
          <a
            href={homePath}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl ${FOCUS_RING}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card shadow-sm transition-colors group-hover:border-foreground/20">
              <img src="/logo.svg" alt="" className="h-[18px] w-[18px]" />
            </span>
            <span className="truncate text-[13px] font-medium tracking-tight">
              studenta.bremlo.uk
            </span>
          </a>

          <nav
            aria-label={t("navPrimary")}
            className="hidden items-center gap-1 rounded-full border border-border bg-card/70 p-1 shadow-sm md:flex"
          >
            {links.map((link) => (
              <NavPill key={link.label} link={link} />
            ))}
          </nav>

          <a
            href={checklistPath}
            aria-label={`${t("navChecklist")}${savedCount > 0 ? ` (${savedCount})` : ""}`}
            aria-current={onChecklist ? "page" : undefined}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${FOCUS_RING} ${
              onChecklist
                ? "border-transparent bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:bg-accent"
            }`}
          >
            <Lunicon name="bookmark" className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">{t("navChecklist")}</span>
            {savedCount > 0 && (
              <span
                className={`min-w-[20px] rounded-full px-1.5 text-center text-[11px] font-semibold tabular-nums ${
                  onChecklist ? "bg-primary-foreground/20" : "bg-ink/10 text-ink"
                }`}
              >
                {savedCount}
              </span>
            )}
          </a>
        </div>

        {/* The same links as a scrollable pill row on phones. */}
        <nav
          aria-label={t("navPrimary")}
          className="no-scrollbar -mt-0.5 flex items-center gap-1.5 overflow-x-auto pb-2.5 md:hidden"
        >
          {links.map((link) => (
            <NavPill key={link.label} link={link} compact />
          ))}
        </nav>
      </div>

      <div aria-hidden="true" className="h-px w-full bg-border">
        <div
          className="h-px origin-left bg-ink transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </header>
  );
}

/** One nav pill, in the desktop and the phone size. */
function NavPill({ link, compact = false }: { link: NavLink; compact?: boolean }) {
  return (
    <a
      href={link.href}
      aria-current={link.active ? "page" : undefined}
      className={`${FOCUS_RING} inline-flex shrink-0 items-center transition-colors ${
        compact
          ? "h-8 gap-1.5 rounded-full border px-2.5 text-[12px] font-medium max-[360px]:gap-1 max-[360px]:px-2 max-[360px]:text-[11px]"
          : "h-9 gap-2 rounded-full px-3.5 text-[13px] font-medium"
      } ${
        link.active
          ? `bg-primary text-primary-foreground ${compact ? "border-transparent" : "shadow-sm"}`
          : compact
            ? "border-border bg-card/70 text-muted-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
    >
      <Lunicon name={link.icon} className={compact ? "h-3.5 w-3.5 shrink-0" : "h-4 w-4 shrink-0"} />
      {link.label}
    </a>
  );
}
