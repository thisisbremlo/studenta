import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Download,
  Lock,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { benefits, categories, type Category } from "@/data/benefits";
import { packs } from "@/data/editorial";
import { addToChecklist, clearChecklist, useChecklist } from "@/lib/checklist";
import {
  annualStatedValue,
  categoryLabel,
  formatMoney,
  localizedBenefit,
  sumStatedValues,
} from "@/lib/offers";
import { replaceUrl, routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useMounted } from "@/lib/useMounted";
import { useLocale } from "@/i18n/locale";
import { FilterMenu, type FilterOption } from "@/components/FilterMenu";
import { SavedOfferRow } from "@/components/SavedOfferRow";

type SavedSort = "recent" | "name" | "value";

export function ChecklistPage({ location }: { location: AppLocation }) {
  const { locale, t } = useLocale();
  const mounted = useMounted();
  const liveSavedIds = useChecklist();
  // Match the prerendered empty state on the first client render, then hydrate
  // the real list after mount.
  const savedIds = useMemo(() => (mounted ? liveSavedIds : []), [mounted, liveSavedIds]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [sort, setSort] = useState<SavedSort>("recent");
  const [copied, setCopied] = useState(false);
  const [importedCount, setImportedCount] = useState(0);
  const imported = useRef<string | null>(null);

  usePageMeta(location);

  // `?saved=id,id` makes a saved list shareable.
  useEffect(() => {
    const raw = new URLSearchParams(location.search).get("saved");
    if (!raw || imported.current === raw) return;
    imported.current = raw;
    const valid = Array.from(
      new Set(
        raw
          .split(",")
          .map((id) => id.trim())
          .filter((id) => benefits.some((benefit) => benefit.id === id)),
      ),
    );
    if (valid.length > 0) addToChecklist(valid, { silent: true });
    setImportedCount(valid.length);
    replaceUrl(routePath({ name: "checklist" }, locale));
  }, [location.search, locale]);

  const savedOffers = useMemo(
    () =>
      [...savedIds]
        .reverse()
        .map((id) => benefits.find((benefit) => benefit.id === id))
        .filter((benefit): benefit is (typeof benefits)[number] => Boolean(benefit)),
    [savedIds],
  );

  const hasSaved = savedOffers.length > 0;
  const totals = sumStatedValues(savedOffers);
  const parts: string[] = [];
  if (totals.EUR > 0) parts.push(formatMoney(totals.EUR, "EUR", locale));
  if (totals.USD > 0) parts.push(formatMoney(totals.USD, "USD", locale));

  const categoryCount = new Set(savedOffers.map((offer) => offer.category)).size;
  const freeCount = savedOffers.filter((offer) => offer.pricing === "free").length;
  const hasFilters = query.trim().length > 0 || category !== "all" || sort !== "recent";

  const presentCategories = useMemo(
    () =>
      categories.filter((entry) => savedOffers.some((offer) => offer.category === entry.id)),
    [savedOffers],
  );

  useEffect(() => {
    if (category !== "all" && !presentCategories.some((entry) => entry.id === category)) {
      setCategory("all");
    }
  }, [category, presentCategories]);

  const categoryOptions: FilterOption<Category | "all">[] = [
    { value: "all", label: t("categoryAll") },
    ...presentCategories.map((entry) => ({
      value: entry.id,
      label: locale === "de" ? entry.labelDe : entry.label,
    })),
  ];

  const sortOptions: FilterOption<SavedSort>[] = [
    { value: "recent", label: t("checklistSortRecent") },
    { value: "name", label: t("sortName") },
    { value: "value", label: t("checklistSortValue") },
  ];

  const visibleOffers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = savedOffers.filter((offer) => {
      if (category !== "all" && offer.category !== category) return false;
      if (!needle) return true;
      const localized = localizedBenefit(offer, locale);
      const haystack = [
        localized.name,
        localized.description,
        localized.offer,
        localized.value,
        categoryLabel(offer.category, locale),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    if (sort === "name") {
      return [...filtered].sort((a, b) =>
        localizedBenefit(a, locale).name.localeCompare(localizedBenefit(b, locale).name, locale),
      );
    }
    if (sort === "value") {
      return [...filtered].sort(
        (a, b) => (annualStatedValue(b)?.amount ?? -1) - (annualStatedValue(a)?.amount ?? -1),
      );
    }
    return filtered;
  }, [savedOffers, query, category, sort, locale]);

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setSort("recent");
  };

  const listHref = () => {
    const base = `${window.location.origin}${routePath({ name: "checklist" }, locale)}`;
    // Share in storage order (oldest first), so importing preserves the list order.
    const ids = [...savedOffers].reverse().map((offer) => offer.id);
    return ids.length > 0 ? `${base}?saved=${ids.join(",")}` : base;
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(listHref());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(t("checklistCopy"), listHref());
    }
  };

  const shareList = async () => {
    const url = listHref();
    if (navigator.share) {
      try {
        await navigator.share({ title: t("checklistTitle"), text: t("checklistShareText"), url });
        return;
      } catch (error) {
        if ((error as { name?: string }).name === "AbortError") return;
      }
    }
    await copyLink();
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">{t("checklistTitle")}</h1>
            {hasSaved && (
              <span className="text-sm tabular-nums text-muted-foreground">
                {savedOffers.length}
              </span>
            )}
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t("checklistSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock aria-hidden="true" className="h-3.5 w-3.5" />
            {t("checklistLocalOnly")}
          </span>
          {hasSaved && (
            <>
              <button
                type="button"
                onClick={shareList}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
                {copied ? t("checklistCopied") : t("checklistShare")}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearChecklist();
                  setImportedCount(0);
                  resetFilters();
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                {t("checklistClear")}
              </button>
            </>
          )}
        </div>
      </div>

      {importedCount > 0 && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-border bg-secondary/60 px-3 py-2.5 text-[13px]"
        >
          <Download aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
          <p className="flex-1 text-muted-foreground">
            {importedCount === 1
              ? t("checklistImportedOne")
              : t("checklistImported", { count: importedCount })}
          </p>
          <button
            type="button"
            onClick={() => setImportedCount(0)}
            aria-label={t("checklistDismiss")}
            className="-mr-1 -mt-1 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {hasSaved ? (
        <>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-y border-border py-3">
            {[
              { label: t("checklistStatSaved"), value: savedOffers.length },
              { label: t("checklistStatCategories"), value: categoryCount },
              { label: t("checklistStatFree"), value: freeCount },
            ].map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <dt className="text-[12px] text-muted-foreground">{stat.label}</dt>
                <dd className="text-sm font-medium tabular-nums text-foreground">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div className="max-w-xl">
              <p className="text-[12px] font-medium text-foreground">{t("checklistStated")}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {parts.length > 0 ? t("checklistDisclaimer") : t("checklistNoStated")}
              </p>
            </div>
            <p className="shrink-0 text-lg font-medium tabular-nums text-ink">
              {parts.length > 0 ? parts.join(" + ") : "—"}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("checklistSearchPlaceholder")}
                aria-label={t("checklistSearchPlaceholder")}
                className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 text-[13px] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/15"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <FilterMenu
                label={t("filterCategory")}
                value={category}
                options={categoryOptions}
                onChange={setCategory}
                active={category !== "all"}
              />
              <FilterMenu
                label={t("filterSort")}
                value={sort}
                options={sortOptions}
                onChange={setSort}
                active={sort !== "recent"}
              />
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-8 items-center rounded-md px-2 text-[12px] text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
                >
                  {t("clearFilters")}
                </button>
              )}
            </div>
          </div>
          <p aria-live="polite" className="mt-2 text-[11px] tabular-nums text-muted-foreground">
            {t("checklistShowing", { shown: visibleOffers.length, total: savedOffers.length })}
          </p>

          {visibleOffers.length > 0 ? (
            <div className="mt-2 divide-y divide-border border-t border-border">
              {visibleOffers.map((offer) => (
                <SavedOfferRow key={offer.id} benefit={offer} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center py-14 text-center">
              <Search aria-hidden="true" className="mb-3 h-5 w-5 text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">{t("noResults")}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t("noResultsHint")}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-md border border-border px-3 py-1.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("clearFilters")}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{t("checklistEmpty")}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("checklistEmptyHint")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={`${routePath({ name: "home" }, locale)}#offers`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                {t("checklistBrowse")}
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <a
                href={routePath({ name: "packs" }, locale)}
                className="inline-flex h-8 items-center rounded-md border border-border px-3 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("checklistPacks")}
              </a>
            </div>

            <ol className="mt-8 space-y-2 border-t border-border pt-4">
              {[t("checklistStep1"), t("checklistStep2"), t("checklistStep3")].map((step, index) => (
                <li key={step} className="flex gap-3 text-[12px] leading-relaxed text-muted-foreground">
                  <span className="font-mono tabular-nums text-muted-foreground/70">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <p className="text-[12px] font-medium text-foreground">{t("checklistEmptyStart")}</p>
            <div className="mt-2 divide-y divide-border border-y border-border">
              {packs.slice(0, 3).map((pack) => (
                <a
                  key={pack.id}
                  href={routePath({ name: "pack", id: pack.id }, locale)}
                  className="group flex items-center justify-between gap-3 py-2.5 transition-colors hover:text-foreground"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium text-foreground">
                      {locale === "de" ? pack.titleDe : pack.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                      {locale === "de" ? pack.audienceDe : pack.audience}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] tabular-nums text-muted-foreground">
                    {pack.offerIds.length}
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </a>
              ))}
            </div>
            <a
              href={routePath({ name: "packs" }, locale)}
              className="mt-3 inline-block text-[12px] text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {t("packsAll")}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
