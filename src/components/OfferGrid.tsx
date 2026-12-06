import { Search } from "lucide-react";
import type { Benefit } from "@/data/benefits";
import type { Locale } from "@/lib/router";
import { useLocale } from "@/i18n/locale";
import { Reveal } from "@/components/Reveal";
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
        <Search aria-hidden="true" className="mb-3 h-6 w-6 text-muted-foreground/40" />
        <p className="text-sm font-medium text-foreground">{emptyTitle ?? t("noResults")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{emptyHint ?? t("noResultsHint")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((benefit, index) => (
        <Reveal key={benefit.id} delay={(index % 3) * 90} variant="up">
          <OfferCard benefit={benefit} locale={locale} />
        </Reveal>
      ))}
    </div>
  );
}
