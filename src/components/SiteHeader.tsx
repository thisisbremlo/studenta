import { useEffect, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import { useLocale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import { useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SiteHeader() {
  const { locale, t } = useLocale();
  const location = useLocation();
  const saved = useChecklist();
  const mounted = useMounted();
  const savedCount = mounted ? saved.length : 0;
  const [progress, setProgress] = useState(0);

  const homePath = routePath({ name: "home" }, locale);
  const checklistPath = routePath({ name: "checklist" }, locale);
  const onChecklist = location.route.name === "checklist";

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

  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16">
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

      <div aria-hidden="true" className="h-px w-full bg-border">
        <div
          className="h-px origin-left bg-ink transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </header>
  );
}
