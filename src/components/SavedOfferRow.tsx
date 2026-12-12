import { useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import { OfferFavicon } from "@/components/OfferFavicon";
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

/**
 * One saved offer. The whole row opens the offer; only the remove button sits
 * above that link. The value drops under the name on phones, so long names
 * and long values stay readable.
 */
export function SavedOfferRow({ benefit, locale }: { benefit: Benefit; locale: Locale }) {
  const { t } = useLocale();
  const [iconFailed, setIconFailed] = useState(false);
  const localized = localizedBenefit(benefit, locale);
  const favicon = faviconFor(benefit.url);
  const checked = offerMeta[benefit.id]?.verifiedAt;
  const label = `${localized.name} — ${localized.offer}`;

  return (
    <article className="group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-4">
      <a
        href={benefit.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        className="absolute inset-0 z-10 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="sr-only">{localized.name}</span>
      </a>

      {favicon && !iconFailed ? (
        <OfferFavicon
          src={favicon}
          size={28}
          loading="lazy"
          onFail={() => setIconFailed(true)}
          className="col-start-1 row-start-1 h-7 w-7 shrink-0 rounded grayscale opacity-80"
        />
      ) : (
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-medium text-muted-foreground"
        >
          {initialsOf(localized.name)}
        </span>
      )}

      <div className="col-start-2 row-start-1 min-w-0">
        <h2 className="truncate text-[14px] font-medium text-foreground underline-offset-2 group-hover:underline">
          {localized.name}
        </h2>
        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {categoryLabel(benefit.category, locale)} · {localized.offer}
        </p>
      </div>

      <div className="col-start-2 row-start-2 flex min-w-0 items-baseline justify-between gap-3 sm:col-start-3 sm:row-start-1 sm:block sm:text-right">
        <p className="line-clamp-2 min-w-0 text-[12px] font-medium tabular-nums text-ink sm:line-clamp-1">
          {localized.value}
        </p>
        {checked && (
          <p className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground sm:mt-0.5">
            {formatMonth(checked, locale)}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => toggleChecklist(benefit.id)}
        aria-label={`${t("checklistRemove")}: ${localized.name}`}
        title={t("checklistRemove")}
        className="relative z-20 -mr-1 col-start-3 row-start-1 inline-flex h-7 w-7 items-center justify-center self-start rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-start-4 sm:self-center"
      >
        <Lunicon name="x" className="h-3.5 w-3.5" />
      </button>
    </article>
  );
}
