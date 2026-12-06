import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { benefits, categories, type Category } from "@/data/benefits";
import { categoryCopy } from "@/data/editorial";
import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale } from "@/i18n/locale";
import { categoryIcon } from "@/lib/icons";
import { Reveal } from "@/components/Reveal";
import { OfferGrid } from "@/components/OfferGrid";

export function CategoryPage({
  location,
  categoryId,
}: {
  location: AppLocation;
  categoryId: Category;
}) {
  const { locale, t } = useLocale();
  const copy = categoryCopy[categoryId];
  const category = categories.find((entry) => entry.id === categoryId);
  const offers = useMemo(
    () => benefits.filter((benefit) => benefit.category === categoryId),
    [categoryId],
  );

  const title = locale === "de" ? copy.titleDe : copy.title;
  const description = locale === "de" ? copy.descriptionDe : copy.description;
  const tips = locale === "de" ? copy.tipsDe : copy.tips;
  const Icon = categoryIcon(category?.icon ?? "LayoutGrid");

  usePageMeta(location, {
    title: `${title} — studenta.bremlo.uk`,
    description,
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <a
        href={routePath({ name: "home" }, locale)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
        {t("categoryBack")}
      </a>

      <Reveal className="mt-5">
        <div className="flex items-start gap-3">
          <span className="mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
            <Icon aria-hidden="true" className="h-4 w-4" />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {offers.length === 1
                ? t("resultsCountOne")
                : t("resultsCount", { count: offers.length })}
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal delay={80} className="mt-6 rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-semibold text-foreground">{t("categoryTips")}</h2>
        <ul className="mt-2 space-y-1.5">
          {tips.map((tip) => (
            <li
              key={tip}
              className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
            >
              <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
              {tip}
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="mt-8">
        <OfferGrid offers={offers} locale={locale} />
      </div>

      <section className="mt-12 border-t border-border pt-8">
        <h2 className="text-base font-semibold tracking-tight">{t("categoryOtherTitle")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {categories
            .filter((entry) => entry.id !== categoryId)
            .map((entry) => {
              const EntryIcon = categoryIcon(entry.icon);
              return (
                <a
                  key={entry.id}
                  href={routePath({ name: "category", category: entry.id }, locale)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <EntryIcon aria-hidden="true" className="h-3 w-3" />
                  {locale === "de" ? entry.labelDe : entry.label}
                </a>
              );
            })}
        </div>
      </section>
    </div>
  );
}
