import { useState } from "react";
import { ArrowUpRight, Sparkles, X } from "lucide-react";
import type { Benefit } from "@/data/benefits";
import { offerMeta } from "@/data/offerMeta";
import type { Locale } from "@/lib/router";
import { useLocale } from "@/i18n/locale";
import {
  categoryLabel,
  faviconFor,
  formatMonth,
  initialsOf,
  localizedBenefit,
} from "@/lib/offers";
import { toggleChecklist } from "@/lib/checklist";

export function SavedOfferRow({ benefit, locale }: { benefit: Benefit; locale: Locale }) {
  const { t } = useLocale();
  const [iconFailed, setIconFailed] = useState(false);
  const localized = localizedBenefit(benefit, locale);
  const favicon = faviconFor(benefit.url);
  const checked = offerMeta[benefit.id]?.verifiedAt;

  return (
    <article className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-accent/40 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {favicon && !iconFailed ? (
          <img
            src={favicon}
            alt=""
            loading="lazy"
            width={40}
            height={40}
            onError={() => setIconFailed(true)}
            className="h-10 w-10 shrink-0 rounded-lg grayscale opacity-80 transition-all group-hover:grayscale-0 group-hover:opacity-100"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground"
          >
            {initialsOf(localized.name)}
          </span>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="min-w-0 truncate text-sm font-semibold text-foreground">
              <a
                href={benefit.url}
                target="_blank"
                rel="noopener noreferrer"
                title={localized.name}
                className="underline-offset-2 hover:underline"
              >
                {localized.name}
              </a>
            </h2>
            {benefit.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary-foreground">
                <Sparkles aria-hidden="true" className="h-2.5 w-2.5" />
                {t("topPick")}
              </span>
            )}
          </div>

          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {categoryLabel(benefit.category, locale)} · {localized.offer}
          </p>
          <p className="mt-1 truncate text-[11px] text-muted-foreground/70">
            {localized.value}
            {checked && <> · {t("cardLastChecked", { date: formatMonth(checked, locale) })}</>}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2 sm:justify-start sm:pl-3">
        <a
          href={benefit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          {t("checklistOpen")}
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={() => toggleChecklist(benefit.id)}
          aria-label={`${t("checklistRemove")}: ${localized.name}`}
          title={t("checklistRemove")}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-background hover:text-foreground"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
