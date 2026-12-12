import { useEffect, useMemo, useRef, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import { benefits, categories, type Category } from "@/data/benefits";
import { packs } from "@/data/editorial";
import { addToChecklist, clearChecklist, useChecklist } from "@/lib/checklist";
import { annualStatedValue, categoryLabel, localizedBenefit } from "@/lib/offers";
import { replaceUrl, routePath, type AppLocation, type Locale } from "@/lib/router";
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

  // A sort never hides a row, so only a query or a category counts as narrowing.
  const narrowed = query.trim().length > 0 || category !== "all";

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

  const countLabel =
    savedOffers.length === 1
      ? t("resultsCountOne")
      : t("resultsCount", { count: savedOffers.length });

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b hairline pb-4">
        <div>
          <h1 className="page-title">{t("checklistTitle")}</h1>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            {hasSaved ? `${countLabel} · ${t("checklistLocalOnly")}` : t("checklistLocalOnly")}
          </p>
        </div>

        {hasSaved && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={shareList}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
            >
              <Lunicon name="share" className="h-3.5 w-3.5" />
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
              <Lunicon name="trash" className="h-3.5 w-3.5" />
              {t("checklistClear")}
            </button>
          </div>
        )}
      </header>

      {importedCount > 0 && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 text-[12px] text-muted-foreground"
        >
          <Lunicon name="download" className="h-3.5 w-3.5 shrink-0" />
          <p className="flex-1">
            {importedCount === 1
              ? t("checklistImportedOne")
              : t("checklistImported", { count: importedCount })}
          </p>
          <button
            type="button"
            onClick={() => setImportedCount(0)}
            aria-label={t("checklistDismiss")}
            className="-my-1 inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-foreground"
          >
            <Lunicon name="x" className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {hasSaved ? (
        <>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:max-w-xs sm:flex-1">
              <Lunicon
                name="search"
                className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("checklistSearchPlaceholder")}
                aria-label={t("checklistSearchPlaceholder")}
                className="h-9 w-full border-b border-transparent bg-transparent pl-6 pr-2 text-[14px] outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/30 [&::-webkit-search-cancel-button]:hidden"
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
              {narrowed && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-8 items-center rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {t("clearFilters")}
                </button>
              )}
            </div>
          </div>

          {narrowed && savedOffers.length > 1 && (
            <p aria-live="polite" className="mt-2 text-[11px] tabular-nums text-muted-foreground">
              {t("checklistShowing", {
                shown: visibleOffers.length,
                total: savedOffers.length,
              })}
            </p>
          )}

          {visibleOffers.length > 0 ? (
            <>
              <div className="mt-4 divide-y divide-border border-t hairline">
                {visibleOffers.map((offer) => (
                  <SavedOfferRow key={offer.id} benefit={offer} locale={locale} />
                ))}
              </div>
              <p className="mt-4 max-w-xl text-[11px] leading-relaxed text-muted-foreground">
                {t("checklistValuesNote")}
              </p>
            </>
          ) : (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-foreground">{t("noResults")}</p>
              <p className="mt-1 text-[13px] text-muted-foreground">{t("noResultsHint")}</p>
            </div>
          )}
        </>
      ) : (
        <ChecklistEmptyState locale={locale} />
      )}
    </div>
  );
}

/** Empty state: one plain explanation, one action, and three packs to start from. */
function ChecklistEmptyState({ locale }: { locale: Locale }) {
  const { t } = useLocale();

  return (
    <>
      <div className="mt-12 max-w-md">
        <h2 className="text-base font-medium text-foreground">{t("checklistEmpty")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("checklistEmptyHint")}
        </p>
        <a
          href={`${routePath({ name: "home" }, locale)}#offers`}
          className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-[12px] font-medium text-primary-foreground transition-colors hover:opacity-90"
        >
          {t("checklistBrowse")}
          <Lunicon name="arrow-right" className="h-3.5 w-3.5" />
        </a>
      </div>

      <section className="mt-12 max-w-xl border-t hairline pt-4">
        <h2 className="text-[12px] text-muted-foreground">{t("checklistEmptyStart")}</h2>
        <ul className="mt-1 divide-y divide-border">
          {packs.slice(0, 3).map((pack) => (
            <li key={pack.id}>
              <a
                href={routePath({ name: "pack", id: pack.id }, locale)}
                className="group flex items-baseline justify-between gap-4 py-2.5"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] text-foreground underline-offset-2 group-hover:underline">
                    {locale === "de" ? pack.titleDe : pack.title}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-[11px] leading-relaxed text-muted-foreground sm:line-clamp-1">
                    {locale === "de" ? pack.audienceDe : pack.audience}
                  </span>
                </span>
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {t("packOfferCount", { count: pack.offerIds.length })}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href={routePath({ name: "packs" }, locale)}
          className="mt-3 inline-flex h-8 items-center rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          {t("packsAll")}
        </a>
      </section>
    </>
  );
}
