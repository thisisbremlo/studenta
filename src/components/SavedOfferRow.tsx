import { useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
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
    <article className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {favicon && !iconFailed ? (
          <img
            src={favicon}
            alt=""
            loading="lazy"
            width={32}
            height={32}
            onError={() => setIconFailed(true)}
            className="h-8 w-8 shrink-0 rounded grayscale opacity-80"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-medium text-muted-foreground"
          >
            {initialsOf(localized.name)}
          </span>
        )}

        <div className="min-w-0">
          <h2 className="truncate text-[14px] font-medium text-foreground">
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
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {categoryLabel(benefit.category, locale)} · {localized.offer}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
        <div className="min-w-0 text-left sm:text-right">
          <p className="line-clamp-1 text-[12px] font-medium tabular-nums text-ink" title={localized.value}>
            {localized.value}
          </p>
          {checked && (
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              {formatMonth(checked, locale)}
            </p>
          )}
        </div>

        <a
          href={benefit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          {t("checklistOpen")}
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={() => toggleChecklist(benefit.id)}
          aria-label={`${t("checklistRemove")}: ${localized.name}`}
          title={t("checklistRemove")}
          className="-mr-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
