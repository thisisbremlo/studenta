import { useEffect, useRef, useState } from "react";
import { Bookmark, Link as LinkIcon, Trash2 } from "lucide-react";
import { benefits } from "@/data/benefits";
import {
  addToChecklist,
  clearChecklist,
  useChecklist,
} from "@/lib/checklist";
import { formatMoney, sumStatedValues } from "@/lib/offers";
import { replaceUrl, routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale } from "@/i18n/locale";
import { OfferGrid } from "@/components/OfferGrid";

export function ChecklistPage({ location }: { location: AppLocation }) {
  const { locale, t } = useLocale();
  const savedIds = useChecklist();
  const [copied, setCopied] = useState(false);
  const imported = useRef(false);

  usePageMeta(location, {
    title: `${t("checklistTitle")} — studenta.bremlo.uk`,
    description: t("checklistSubtitle"),
    noindex: true,
  });

  // `?saved=id,id` makes a saved list shareable.
  useEffect(() => {
    if (imported.current) return;
    imported.current = true;
    const raw = new URLSearchParams(location.search).get("saved");
    if (!raw) return;
    const valid = raw
      .split(",")
      .map((id) => id.trim())
      .filter((id) => benefits.some((benefit) => benefit.id === id));
    if (valid.length > 0) addToChecklist(valid);
    replaceUrl(routePath({ name: "checklist" }, locale));
  }, [location.search, locale]);

  const offers = benefits.filter((benefit) => savedIds.includes(benefit.id));
  const totals = sumStatedValues(offers);
  const parts: string[] = [];
  if (totals.EUR > 0) parts.push(formatMoney(totals.EUR, "EUR", locale));
  if (totals.USD > 0) parts.push(formatMoney(totals.USD, "USD", locale));

  const copyLink = async () => {
    const base = `${window.location.origin}${routePath({ name: "checklist" }, locale)}`;
    const href = savedIds.length > 0 ? `${base}?saved=${savedIds.join(",")}` : base;
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t("checklistCopy"), href);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">{t("checklistTitle")}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t("checklistSubtitle")}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground">
          <Bookmark aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
          {savedIds.length === 1
            ? t("resultsCountOne")
            : t("resultsCount", { count: savedIds.length })}
        </span>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
        >
          <LinkIcon aria-hidden="true" className="h-3.5 w-3.5" />
          {copied ? t("checklistCopied") : t("checklistCopy")}
        </button>
        {savedIds.length > 0 && (
          <button
            type="button"
            onClick={clearChecklist}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
            {t("checklistClear")}
          </button>
        )}
      </div>

      {savedIds.length > 0 && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("checklistStated")}
          </p>
          <p className="mt-1 text-xl font-bold text-foreground">
            {parts.length > 0 ? parts.join(" + ") : t("checklistNoStated")}
          </p>
          {parts.length > 0 && (
            <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
              {t("checklistDisclaimer")}
            </p>
          )}
        </div>
      )}

      <div className="mt-8">
        {offers.length > 0 ? (
          <OfferGrid offers={offers} locale={locale} />
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
            <Bookmark aria-hidden="true" className="mb-3 h-6 w-6 text-muted-foreground/40" />
            <p className="text-sm font-medium text-foreground">{t("checklistEmpty")}</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {t("checklistEmptyHint")}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs">
              <a
                href={`${routePath({ name: "home" }, locale)}#offers`}
                className="rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("checklistBrowse")}
              </a>
              <a
                href={routePath({ name: "packs" }, locale)}
                className="rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("checklistPacks")}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
