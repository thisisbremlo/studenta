import { useEffect, useRef, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import { OfferFavicon } from "@/components/OfferFavicon";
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
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const [bandHeight, setBandHeight] = useState<number | null>(null);

  // The band fits the longest description of the list, so no card needs a
  // scroll and the rows below never move when the open offer changes.
  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const card = band.querySelector<HTMLElement>(".offer-in");
      const desc = card?.querySelector<HTMLElement>("[data-desc]");
      if (!card || !desc) return;
      const box = getComputedStyle(card);
      const chrome =
        parseFloat(box.paddingTop) +
        parseFloat(box.paddingBottom) +
        Array.from(card.children).reduce(
          (sum, child) => (child === desc ? sum : sum + child.getBoundingClientRect().height),
          0,
        ) +
        (parseFloat(getComputedStyle(desc).marginTop) || 0);
      // Measure every text at the width the card gives it.
      const probe = document.createElement("p");
      probe.className = "text-[14px] leading-[1.65]";
      probe.style.cssText = `position:absolute;left:-9999px;top:0;visibility:hidden;width:${desc.clientWidth}px;`;
      document.body.appendChild(probe);
      let tallest = 0;
      for (const offer of offers) {
        probe.textContent = localizedBenefit(offer, locale).description;
        tallest = Math.max(tallest, probe.offsetHeight);
      }
      probe.remove();
      // 26 px is the band's own top and bottom padding, 4 px absorbs rounding.
      const needed = chrome + tallest + 30;
      setBandHeight(Math.min(needed, Math.round(window.innerHeight * 0.62)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [offers, locale]);

  // The row that has passed the bottom of the card takes the card. Positions
  // are cached, so a scroll frame only compares numbers and never lays out.
  useEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    const card = cardRef.current;
    if (!root || !list || !card) return;
    let rows: HTMLElement[] = [];
    let middles: number[] = [];
    let syncedAt = 0;
    let frame = 0;
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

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

    // A Windows mouse wheel moves about 100 px per notch: two or three rows
    // here, so the open card jumps past entries. Over the list, one notch now
    // moves one row and the browser's jump is cancelled. A long spin moves two
    // rows per notch, so crossing the list stays quick. A trackpad sends small
    // deltas and keeps the native scroll, and so does a description that
    // scrolls on its own.
    let wheelRow: number | null = null;
    let wheelAt = 0;
    let wheelDir = 0;
    let turnAt = 0;
    // Notches closer together than this belong to the same turn.
    const TURN_MS = 400;
    // A turn that goes on longer than this is a spin.
    const SPIN_MS = 1000;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.deltaY === 0) return;
      // An open report dialog owns its own scroll.
      if (document.querySelector("dialog[open]")) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const target = event.target as Element | null;
      const desc = target?.closest?.("[data-desc]");
      if (desc instanceof HTMLElement && desc.scrollHeight > desc.clientHeight + 2) return;
      // A notch is a whole line or a page, or a jump of 40 px and more. A
      // trackpad moves in steps of a few pixels and is left alone.
      const size = Math.abs(event.deltaY);
      const notch =
        event.deltaMode === 1 ? size >= 1 : event.deltaMode === 2 ? true : size >= 40;
      if (!notch) return;
      // Before the card pins, the page still has to reach the list.
      const top = parseFloat(getComputedStyle(card).top) || 0;
      if (card.getBoundingClientRect().top > top + 1) return;
      if (!rows.length) return;
      const now = performance.now();
      const dir = event.deltaY > 0 ? 1 : -1;
      const gap = now - wheelAt;
      // A pause or a turn of the hand starts a new turn, so it moves one entry.
      if (dir !== wheelDir || gap > TURN_MS) turnAt = now;
      // The turn keeps its own row, so quick notches never fall back to the row
      // the smooth scroll has not reached yet.
      if (wheelRow === null || gap > TURN_MS) {
        const shown = rows.findIndex((row) => row.dataset.id === activeRef.current);
        wheelRow = shown > 0 ? shown : 0;
      }
      // A turn moves one entry per notch. A spin moves two and never more, so
      // the list crosses as fast as the page scrolls.
      const step = now - turnAt > SPIN_MS ? 2 : 1;
      const next = Math.max(
        0,
        Math.min(rows.length - 1, wheelRow + dir * step),
      );
      // At the first or the last entry the page scrolls on as usual.
      if (next === wheelRow) {
        wheelRow = null;
        return;
      }
      wheelRow = next;
      wheelAt = now;
      wheelDir = dir;
      const row = rows[next].getBoundingClientRect();
      const bottom = card.getBoundingClientRect().bottom;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // One pixel of margin puts the row's middle just above the line, so it is
      // the open one even after the browser rounds the scroll position.
      const to = Math.max(
        0,
        Math.min(max, window.scrollY + row.top + row.height / 2 - bottom + 1),
      );
      event.preventDefault();
      window.scrollTo({ top: to, behavior: reduced ? "auto" : "smooth" });
    };

    sync();
    paint();
    root.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    const settle = window.setTimeout(schedule, 300);
    return () => {
      root.removeEventListener("wheel", onWheel);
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
    <div ref={rootRef}>
      <div ref={cardRef} className="sticky z-30" style={{ top: pinTop }}>
        {/* The band keeps one height, so a swap never moves the list below it. */}
        <div
          ref={bandRef}
          className="offer-band relative flex h-[clamp(320px,48vh,440px)] flex-col bg-background pb-3 pt-3.5 sm:h-[clamp(288px,30vh,360px)]"
          style={bandHeight ? { height: bandHeight } : undefined}
        >
          <div
            key={active.id}
            className="offer-in flex min-h-0 flex-1 flex-col rounded-xl border hairline bg-card p-4 sm:p-5"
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
  // The text keeps whole lines: it scrolls only when it does not fit.
  const descRef = useRef<HTMLParagraphElement>(null);
  const [descScrolls, setDescScrolls] = useState(false);
  useEffect(() => {
    const el = descRef.current;
    if (!el) return;
    let frame = 0;
    const snap = () => {
      frame = 0;
      const line = parseFloat(getComputedStyle(el).lineHeight) || 23;
      // The card is one fixed height, so the flex column hands out the room.
      el.style.height = "";
      const room = el.clientHeight;
      if (el.scrollHeight > room + 2) {
        el.style.height = `${Math.floor(room / line) * line}px`;
      }
      setDescScrolls(el.scrollHeight - el.clientHeight > 2);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(snap);
    };
    snap();
    const observer = new ResizeObserver(schedule);
    observer.observe(el.parentElement ?? el);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [benefit.id, locale]);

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
          <OfferFavicon
            src={favicon}
            size={40}
            onFail={() => setIconFailed(true)}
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
      <p
        ref={descRef}
        data-desc=""
        className={`mt-3 min-h-0 shrink pr-1 text-[14px] leading-[1.65] text-muted-foreground ${
          descScrolls ? "desc-fade overflow-y-auto" : "overflow-hidden"
        }`}
      >
        {localized.description}
      </p>

      <div className="mt-auto shrink-0 pt-3">
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 border-t hairline pt-3 sm:grid-cols-4">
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

        <div className="mt-3 flex items-center justify-between gap-x-3 border-t hairline pt-3">
          <button
            type="button"
            onClick={onReport}
            aria-label={t("cardReport")}
            title={t("cardReport")}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Lunicon name="info" className="h-4 w-4" />
          </button>
          <a
            href={benefit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-3.5 text-[13px] font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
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
