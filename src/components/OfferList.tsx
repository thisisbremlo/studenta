import { useEffect, useRef, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import type { Benefit } from "@/data/benefits";
import { offerMeta, type Verification } from "@/data/offerMeta";
import type { Locale } from "@/lib/router";
import { useLocale, type StringKey } from "@/i18n/locale";
import {
  categoryLabel,
  faviconFor,
  formatMonth,
  initialsOf,
  localizedBenefit,
} from "@/lib/offers";
import { ContactDialog } from "@/components/ContactDialog";
import { toggleChecklist, useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

const VERIFICATION_LABEL: Record<Verification, StringKey> = {
  "student-email": "verificationStudentEmail",
  sheerid: "verificationSheerid",
  unidays: "verificationUnidays",
  isic: "verificationIsic",
  "student-id": "verificationStudentId",
  institution: "verificationInstitution",
  none: "verificationNone",
};

/**
 * The catalogue as one list of names: a row opens into the full record.
 * Rows ride a shallow arc with the scroll: the offer nearest the middle of the
 * screen sits farthest out and at full ink, its neighbours fall back and fade.
 * The travel, the reach and the fade follow portfolios.here, measured there.
 */
export function OfferList({ offers, locale }: { offers: Benefit[]; locale: Locale }) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState<string | null>(() => offers[0]?.id ?? null);
  const open = openId && offers.some((offer) => offer.id === openId) ? openId : null;
  const listRef = useRef<HTMLUListElement>(null);

  // A finger that scrolls the list must not open a row on its way.
  const lastScroll = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      lastScroll.current = performance.now();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const scrolledRecently = () => performance.now() - lastScroll.current < 250;

  // The arc: each row swings out sideways by its distance from the middle of
  // the screen, and loses ink the farther it sits. Positions are cached, so a
  // scroll frame writes styles only and never measures the page.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let rows: HTMLElement[] = [];
    let tops: number[] = [];
    let heights: number[] = [];
    let syncedAt = 0;
    let frame = 0;
    let room = 0;

    const sync = () => {
      rows = Array.prototype.slice.call(list.children) as HTMLElement[];
      const y = window.scrollY;
      tops = rows.map((row) => row.getBoundingClientRect().top + y);
      heights = rows.map((row) => row.getBoundingClientRect().height);
      // Free space to the right of the list, so a row never runs off the screen.
      room = document.documentElement.clientWidth - list.getBoundingClientRect().right;
      syncedAt = performance.now();
    };

    const paint = () => {
      frame = 0;
      if (!rows.length) return;
      // An opening panel changes the heights, so re-measure now and then.
      if (performance.now() - syncedAt > 400) sync();
      const focus = window.scrollY + window.innerHeight / 2;
      const reach = Math.max(window.innerHeight / 2, 260);
      const travel = Math.min(107, window.innerWidth * 0.084, Math.max(8, room - 4));
      for (let index = 0; index < rows.length; index += 1) {
        const distance = tops[index] + heights[index] / 2 - focus;
        const weight = 1 - (distance / reach) ** 2;
        const row = rows[index];
        if (weight <= 0) {
          if (row.style.opacity) {
            row.style.translate = "";
            row.style.opacity = "";
          }
          continue;
        }
        row.style.translate = `${(travel * weight).toFixed(1)}px`;
        row.style.opacity = `${weight ** 0.8}`.slice(0, 6);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    sync();
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const settle = window.setTimeout(schedule, 300);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.clearTimeout(settle);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [offers, openId]);

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-[15px] font-medium">{t("noResults")}</p>
        <p className="mt-1 text-[14px] text-muted-foreground">{t("noResultsHint")}</p>
      </div>
    );
  }

  return (
    <ul ref={listRef} className="border-b hairline">
      {offers.map((offer) => (
        <OfferRow
          key={offer.id}
          benefit={offer}
          locale={locale}
          open={open === offer.id}
          scrolledRecently={scrolledRecently}
          onToggle={() => setOpenId((current) => (current === offer.id ? null : offer.id))}
        />
      ))}
    </ul>
  );
}

interface OfferRowProps {
  benefit: Benefit;
  locale: Locale;
  open: boolean;
  scrolledRecently: () => boolean;
  onToggle: () => void;
}

function OfferRow({ benefit, locale, open, scrolledRecently, onToggle }: OfferRowProps) {
  const { t } = useLocale();
  const [iconFailed, setIconFailed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const downAt = useRef<{ x: number; y: number } | null>(null);

  // The panel stays mounted while it folds away, so closing is as smooth as opening.
  const [panelVisible, setPanelVisible] = useState(open);
  const [panelHeight, setPanelHeight] = useState<number | "auto">(0);
  const panelBodyRef = useRef<HTMLDivElement>(null);

  // Open: mount at 0, then grow to the measured height. Close: fold back to 0.
  useEffect(() => {
    if (open) {
      setPanelVisible(true);
      setPanelHeight(0);
      let inner = 0;
      const frame = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => {
          const full = panelBodyRef.current?.scrollHeight ?? 0;
          if (full > 0) setPanelHeight(full);
        });
      });
      return () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(inner);
      };
    }

    // Fix the current height first, then fold: a jump from auto cannot animate.
    const current = panelBodyRef.current?.offsetHeight ?? 0;
    setPanelHeight(current);
    let inner = 0;
    const frame = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setPanelHeight(0));
    });
    const timer = window.setTimeout(() => setPanelVisible(false), 260);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(inner);
      window.clearTimeout(timer);
    };
  }, [open]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const start = downAt.current;
    // Ignore a tap that moved, or that ended a scroll with momentum.
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
    if (scrolledRecently()) return;
    onToggle();
  };
  const reportButtonRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();
  const savedList = useChecklist();
  const saved = mounted && savedList.includes(benefit.id);

  const localized = localizedBenefit(benefit, locale);
  const meta = offerMeta[benefit.id];
  const favicon = faviconFor(benefit.url);
  const regions = (meta?.regions ?? []).filter((region) => region !== "global");
  const methods = meta?.verification ?? [];
  const bundle = meta?.bundle;
  const checked = meta?.verifiedAt;
  const panelId = `offer-panel-${benefit.id}`;

  const closeReport = () => {
    setReportOpen(false);
    reportButtonRef.current?.focus();
  };

  return (
    <li className="border-t hairline">
      <button
        type="button"
        onPointerDown={(event) => {
          downAt.current = { x: event.clientX, y: event.clientY };
        }}
        onClick={handleClick}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-baseline gap-x-3 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <span className="shrink-0 text-[15px] font-medium leading-6 tracking-[-0.012em]">
          {localized.name}
        </span>
        <span className="hidden min-w-0 flex-1 truncate text-[14px] leading-6 text-muted-foreground sm:block">
          {localized.offer}
        </span>
        <span className="ml-auto hidden shrink-0 text-[13px] tabular-nums leading-6 text-muted-foreground md:block">
          {localized.value}
        </span>
        <span className="ml-auto shrink-0 text-muted-foreground md:ml-4">
          <Lunicon
            name="chevron-down"
            className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {panelVisible && (
        <div
          className="overflow-hidden transition-[height] duration-200 ease-out"
          style={{ height: panelHeight }}
          onTransitionEnd={() => {
            if (open) setPanelHeight("auto");
          }}
        >
        <div ref={panelBodyRef} className="pb-5">
        <div
          id={panelId}
          className="rounded-xl border hairline bg-card p-5 sm:p-6"
        >
          <div className="flex items-start gap-4">
            {favicon && !iconFailed ? (
              <img
                src={favicon}
                alt=""
                width={40}
                height={40}
                loading="lazy"
                onError={() => setIconFailed(true)}
                className="h-10 w-10 shrink-0 rounded-md border hairline object-contain p-1"
              />
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border hairline text-[12px] font-medium text-muted-foreground"
              >
                {initialsOf(localized.name)}
              </span>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="text-[17px] font-medium leading-6 tracking-[-0.015em]">
                {localized.name}
              </h3>
              <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
                {categoryLabel(benefit.category, locale)}
                {bundle === "github-pack" ? ` · ${t("cardBundleGithub")}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => toggleChecklist(benefit.id)}
                aria-pressed={saved}
                aria-label={saved ? t("checklistSaved") : t("checklistSave")}
                title={saved ? t("checklistSaved") : t("checklistSave")}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  saved ? "text-foreground hover:bg-accent" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                <Lunicon name={saved ? "bookmark-check" : "bookmark"} className="h-[18px] w-[18px]" />
              </button>

            </div>
          </div>

          <p className="mt-4 max-w-2xl text-[14px] leading-[1.65] text-muted-foreground">
            {localized.description}
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t hairline pt-4 sm:grid-cols-4">
            <div>
              <dt className="text-[12px] text-muted-foreground">{t("factPrice")}</dt>
              <dd className="mt-0.5 text-[13px] leading-5 text-foreground">{localized.value}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">{t("factProof")}</dt>
              <dd className="mt-0.5 text-[13px] leading-5 text-foreground">
                {methods.length > 0
                  ? methods.map((method) => t(VERIFICATION_LABEL[method])).join(", ")
                  : t("verificationNone")}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">{t("factRegion")}</dt>
              <dd className="mt-0.5 text-[13px] leading-5 text-foreground">
                {regions.length > 0
                  ? regions.map((region) => t(`region${region}` as StringKey)).join(", ")
                  : t("regionGlobal")}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-muted-foreground">{t("factChecked")}</dt>
              <dd className="mt-0.5 text-[13px] tabular-nums leading-5 text-foreground">
                {checked ? formatMonth(checked, locale) : "—"}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex items-center justify-between gap-4 border-t hairline pt-4">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
              <button
                ref={reportButtonRef}
                type="button"
                onClick={() => setReportOpen(true)}
                className="underline underline-offset-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {t("cardReport")}
              </button>
            </span>
            <a
              href={benefit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 text-[14px] font-medium underline decoration-1 underline-offset-4 transition-colors hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
            >
              {t("visitSite")}
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                ↗
              </span>
            </a>
          </div>
        </div>
        </div>
        </div>
      )}

      {reportOpen && (
        <ContactDialog
          onClose={closeReport}
          title={t("reportFormTitle")}
          description={t("reportFormIntro", { offer: localized.name })}
          sourcePath={`/report/${benefit.id}`}
          initialSubject={
            locale === "de" ? `Angebot veraltet: ${localized.name}` : `Offer check: ${localized.name}`
          }
          initialMessage={
            locale === "de"
              ? `Bei diesem Angebot stimmt etwas nicht:\n\n${localized.name}\n${benefit.url}\n\nWas hat sich geändert?\n`
              : `Something is off with this offer:\n\n${localized.name}\n${benefit.url}\n\nWhat changed?\n`
          }
        />
      )}
    </li>
  );
}
