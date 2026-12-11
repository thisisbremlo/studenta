import { Lunicon } from "@/components/Lunicon";
import type { Benefit } from "@/data/benefits";
import type { Locale } from "@/lib/router";
import { useLocale } from "@/i18n/locale";
import { OfferCard } from "@/components/OfferCard";

interface OfferGridProps {
  offers: Benefit[];
  locale: Locale;
  emptyTitle?: string;
  emptyHint?: string;
}

export function OfferGrid({ offers, locale, emptyTitle, emptyHint }: OfferGridProps) {
  const { t } = useLocale();

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Lunicon name="search" className="mb-3 h-5 w-5 text-muted-foreground/50" />
        <p className="text-sm font-medium text-foreground">{emptyTitle ?? t("noResults")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{emptyHint ?? t("noResultsHint")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((benefit) => (
        <OfferCard key={benefit.id} benefit={benefit} locale={locale} />
      ))}
    </div>
  );
}
