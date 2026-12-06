import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Download,
  Lock,
  Search,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { benefits, categories, type Category } from "@/data/benefits";
import { packs } from "@/data/editorial";
import {
  addToChecklist,
  clearChecklist,
  useChecklist,
} from "@/lib/checklist";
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
import { Reveal } from "@/components/Reveal";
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
      categories.filter((entry) =>
        savedOffers.some((offer) => offer.category === entry.id),
      ),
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
        localizedBenefit(a, locale).name.localeCompare(
          localizedBenefit(b, locale).name,
          locale,
        ),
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
        await navigator.share({
          title: t("checklistTitle"),
          text: t("checklistShareText"),
          url,
        });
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
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("checklistEyebrow")}
          </p>
          <div className="mt-1 flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight">{t("checklistTitle")}</h1>
            {hasSaved && (
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-semibold text-white dark:bg-emerald-500">
                {savedOffers.length}
              </span>
            )}
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t("checklistSubtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Lock aria-hidden="true" className="h-3 w-3" />
            {t("checklistLocalOnly")}
          </span>
          {hasSaved && (
            <>
              <button
                type="button"
                onClick={shareList}
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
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
          className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-sm"
        >
          <Download aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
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
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { label: t("checklistStatSaved"), value: savedOffers.length },
              { label: t("checklistStatCategories"), value: categoryCount },
              { label: t("checklistStatFree"), value: freeCount },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t("checklistStated")}
              </p>
              <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-muted-foreground">
                {parts.length > 0 ? t("checklistDisclaimer") : t("checklistNoStated")}
              </p>
            </div>
            <p className="shrink-0 text-xl font-bold tabular-nums text-foreground">
              {parts.length > 0 ? parts.join(" + ") : "—"}
            </p>
          </div>

          <div className="mt-8 rounded-xl border border-border bg-card p-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
                  className="h-9 w-full rounded-md border border-input bg-secondary pl-9 pr-3 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
                />
              </div>
              <div className="flex flex-wrap gap-2">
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
                    className="inline-flex h-9 items-center rounded-md px-2 text-xs font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
                  >
                    {t("clearFilters")}
                  </button>
                )}
              </div>
            </div>
            <p aria-live="polite" className="mt-2 px-1 text-[11px] text-muted-foreground">
              {t("checklistShowing", { shown: visibleOffers.length, total: savedOffers.length })}
            </p>
          </div>

          {visibleOffers.length > 0 ? (
            <div className="mt-4 space-y-2">
              {visibleOffers.map((offer, index) => (
                <Reveal key={offer.id} delay={Math.min(index, 8) * 35} variant="up">
                  <SavedOfferRow benefit={offer} locale={locale} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
              <Search aria-hidden="true" className="mb-3 h-6 w-6 text-muted-foreground/40" />
              <p className="text-sm font-medium text-foreground">{t("noResults")}</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {t("noResultsHint")}
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("clearFilters")}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 sm:p-10">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <Bookmark aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight">{t("checklistEmpty")}</h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                {t("checklistEmptyHint")}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`${routePath({ name: "home" }, locale)}#offers`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {t("checklistBrowse")}
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
                <a
                  href={routePath({ name: "packs" }, locale)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {t("checklistPacks")}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                {t("checklistEmptyStart")}
              </p>
              <div className="mt-3 space-y-2">
                {packs.slice(0, 3).map((pack) => (
                  <a
                    key={pack.id}
                    href={routePath({ name: "pack", id: pack.id }, locale)}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-foreground">
                        {locale === "de" ? pack.titleDe : pack.title}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {locale === "de" ? pack.audienceDe : pack.audience}
                      </span>
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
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
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground underline underline-offset-2 hover:text-foreground"
              >
                {t("packsAll")}
              </a>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold tracking-tight">{t("checklistHowItWorks")}</h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {[t("checklistStep1"), t("checklistStep2"), t("checklistStep3")].map(
                (step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-muted-foreground">{step}</p>
                  </li>
                ),
              )}
            </ol>
          </div>
        </>
      )}
    </div>
  );
}
