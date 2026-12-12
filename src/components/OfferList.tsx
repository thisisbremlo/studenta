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
 * The catalogue as one list of names, with one offer open above it.
 *
 * One card stays pinned under the header and holds the full record of the
 * offer that has reached it. The rows travel under the card as you scroll,
 * the one at the line becomes the open one, and the rest fall back and fade.
 * The pin, the fade and the swap follow portfolios.here, measured there.
 */
export function OfferList({
  offers,
  locale,
  pinTop = "3.5rem",
}: {
  offers: Benefit[];
  locale: Locale;
  pinTop?: string;
}) {
  const { t } = useLocale();
  const [activeId, setActiveId] = useState<string | null>(offers[0]?.id ?? null);
  const active = offers.find((offer) => offer.id === activeId) ?? offers[0] ?? null;
  const activeRef = useRef<string | null>(active?.id ?? null);
  activeRef.current = active?.id ?? null;
  const [reportFor, setReportFor] = useState<Benefit | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // The row that has passed the bottom of the card takes the card. Positions
  // are cached, so a scroll frame only compares numbers and never lays out.
  useEffect(() => {
    const list = listRef.current;
    const card = cardRef.current;
    if (!list || !card) return;
    let rows: HTMLElement[] = [];
    let middles: number[] = [];
    let syncedAt = 0;
    let frame = 0;

    const sync = () => {
      const y = window.scrollY;
      rows = Array.prototype.slice.call(list.children) as HTMLElement[];
      middles = rows.map((row) => {
        const rect = row.getBoundingClientRect();
        return rect.top + y + rect.height / 2;
      });
      syncedAt = performance.now();
    };

    const paint = () => {
      frame = 0;
      if (!rows.length) return;
      if (performance.now() - syncedAt > 500) sync();
      const line = window.scrollY + card.getBoundingClientRect().bottom;
      let next = 0;
      for (let index = 0; index < middles.length; index += 1) {
        if (middles[index] <= line) next = index;
      }
      const id = rows[next].dataset.id;
      if (id && id !== activeRef.current) setActiveId(id);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    // Re-measure once the scroll stops, so the row at the line is exact at rest.
    let rest = 0;
    const onScroll = () => {
      schedule();
      window.clearTimeout(rest);
      rest = window.setTimeout(() => {
        sync();
        paint();
      }, 140);
    };

    sync();
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    const settle = window.setTimeout(schedule, 300);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.clearTimeout(rest);
      window.clearTimeout(settle);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [offers, locale]);

  if (!active) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-[15px] font-medium">{t("noResults")}</p>
        <p className="mt-1 text-[14px] text-muted-foreground">{t("noResultsHint")}</p>
      </div>
    );
  }

  return (
    <div>
      <div ref={cardRef} className="sticky z-30" style={{ top: pinTop }}>
        {/* The band keeps one height, so a swap never moves the list below it. */}
        <div className="relative flex h-[clamp(320px,46vh,420px)] flex-col bg-background pb-3 sm:h-[clamp(240px,30vh,360px)]">
          <div
            key={active.id}
            className="offer-in flex min-h-0 max-h-full flex-col rounded-xl border hairline bg-card p-4 sm:p-5"
          >
            <OfferDetail benefit={active} locale={locale} onReport={() => setReportFor(active)} />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-full h-5 bg-gradient-to-b from-background to-transparent"
          />
        </div>
      </div>

      <ul ref={listRef} className="border-b hairline">
        {offers.map((offer) => {
          const isActive = offer.id === active.id;
          const localized = localizedBenefit(offer, locale);
          return (
            <li key={offer.id} data-id={offer.id} className="border-t hairline">
              <button
                type="button"
                aria-current={isActive ? "true" : undefined}
                onClick={() => setActiveId(offer.id)}
                onFocus={() => setActiveId(offer.id)}
                className={`flex w-full items-baseline gap-x-3 py-3.5 text-left transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${
                  isActive ? "opacity-100" : "opacity-40 hover:opacity-70"
                }`}
              >
                <span className="shrink-0 text-[15px] font-medium leading-6 tracking-[-0.012em]">
                  {localized.name}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px] leading-6 text-muted-foreground">
                  {localized.offer}
                </span>
                <span className="ml-auto hidden shrink-0 text-[13px] tabular-nums leading-6 text-muted-foreground md:block">
                  {localized.value}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {reportFor && (
        <ContactDialog
          onClose={() => setReportFor(null)}
          title={t("reportFormTitle")}
          description={t("reportFormIntro", { offer: localizedBenefit(reportFor, locale).name })}
          sourcePath={`/report/${reportFor.id}`}
          initialSubject={
            locale === "de"
              ? `Angebot veraltet: ${localizedBenefit(reportFor, locale).name}`
              : `Offer check: ${localizedBenefit(reportFor, locale).name}`
          }
          initialMessage={
            locale === "de"
              ? `Bei diesem Angebot stimmt etwas nicht:\n\n${localizedBenefit(reportFor, locale).name}\n${reportFor.url}\n\nWas hat sich geändert?\n`
              : `Something is off with this offer:\n\n${localizedBenefit(reportFor, locale).name}\n${reportFor.url}\n\nWhat changed?\n`
          }
        />
      )}
    </div>
  );
}

interface OfferDetailProps {
  benefit: Benefit;
  locale: Locale;
  onReport: () => void;
}

/** The full record of one offer: the card that stays open at the top. */
function OfferDetail({ benefit, locale, onReport }: OfferDetailProps) {
  const { t } = useLocale();
  const [iconFailed, setIconFailed] = useState(false);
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

  return (
    <>
      <div className="flex shrink-0 items-start gap-3">
        {favicon && !iconFailed ? (
          <img
            src={favicon}
            alt=""
            width={40}
            height={40}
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
          <h3
            aria-live="polite"
            className="text-[17px] font-medium leading-6 tracking-[-0.015em]"
          >
            {localized.name}
          </h3>
          <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">
            {categoryLabel(benefit.category, locale)}
            {bundle === "github-pack" ? ` · ${t("cardBundleGithub")}` : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleChecklist(benefit.id)}
          aria-pressed={saved}
          aria-label={saved ? t("checklistSaved") : t("checklistSave")}
          title={saved ? t("checklistSaved") : t("checklistSave")}
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            saved
              ? "text-foreground hover:bg-accent"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          }`}
        >
          <Lunicon name={saved ? "bookmark-check" : "bookmark"} className="h-[18px] w-[18px]" />
        </button>
      </div>

      {/* The text scrolls on its own, so a long offer stays readable and the
          card keeps its height for the next one. */}
      <p className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1 text-[14px] leading-[1.65] text-muted-foreground">
        {localized.description}
      </p>

      <div className="mt-3 shrink-0">
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 border-t hairline pt-3 sm:grid-cols-4">
          <div>
            <dt className="text-[12px] text-muted-foreground">{t("factPrice")}</dt>
            <dd className="text-[13px] leading-5 text-foreground">{localized.value}</dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted-foreground">{t("factProof")}</dt>
            <dd className="text-[13px] leading-5 text-foreground">
              {methods.length > 0
                ? methods.map((method) => t(VERIFICATION_LABEL[method])).join(", ")
                : t("verificationNone")}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted-foreground">{t("factRegion")}</dt>
            <dd className="text-[13px] leading-5 text-foreground">
              {regions.length > 0
                ? regions.map((region) => t(`region${region}` as StringKey)).join(", ")
                : t("regionGlobal")}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] text-muted-foreground">{t("factChecked")}</dt>
            <dd className="text-[13px] tabular-nums leading-5 text-foreground">
              {checked ? formatMonth(checked, locale) : "—"}
            </dd>
          </div>
        </dl>

        <div className="mt-2 flex items-center justify-between gap-x-4 border-t hairline pt-2">
          <button
            type="button"
            onClick={onReport}
            className="text-[11px] text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:text-[12px]"
          >
            {t("cardReport")}
          </button>
          <a
            href={benefit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[13px] font-medium underline decoration-1 underline-offset-4 transition-colors hover:decoration-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card sm:text-[14px]"
          >
            {t("visitSite")}
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            >
              ↗
            </span>
          </a>
        </div>
      </div>
    </>
  );
}
