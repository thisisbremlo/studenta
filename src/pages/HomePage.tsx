import { useEffect, useMemo, useRef, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
import type { LuniconName } from "@/components/lunicons/paths";
import { benefits, categories, type Category, type Pricing } from "@/data/benefits";
import { packs } from "@/data/editorial";
import {
  DEFAULT_FILTERS,
  PRICING_VALUES,
  REGION_VALUES,
  SORT_VALUES,
  VERIFICATION_VALUES,
  applyFilters,
  filtersFromSearch,
  filtersToSearch,
  hasActiveFilters,
  type FilterState,
  type RegionFilter,
  type SortKey,
  type VerificationFilter,
} from "@/lib/filters";
import { replaceUrl, routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale, type StringKey } from "@/i18n/locale";
import { Reveal } from "@/components/Reveal";
import { FilterMenu, type FilterOption } from "@/components/FilterMenu";
import { OfferGrid } from "@/components/OfferGrid";

const CATEGORY_COUNTS = new Map(
  categories.map((category) => [
    category.id,
    benefits.filter((benefit) => benefit.category === category.id).length,
  ]),
);

const VERIFICATION_LABELS: Record<VerificationFilter, StringKey> = {
  all: "verificationAll",
  "student-email": "verificationStudentEmail",
  sheerid: "verificationSheerid",
  unidays: "verificationUnidays",
  isic: "verificationIsic",
  "student-id": "verificationStudentId",
  institution: "verificationInstitution",
  none: "verificationNone",
};

const REGION_LABELS: Record<RegionFilter, StringKey> = {
  all: "regionAll",
  DE: "regionDE",
  EU: "regionEU",
  US: "regionUS",
  global: "regionGlobal",
};

const PRICING_LABELS: Record<Pricing | "all", StringKey> = {
  all: "pricingAll",
  free: "pricingFree",
  freemium: "pricingFreemium",
  paid: "pricingPaid",
};

const SORT_LABELS: Record<SortKey, StringKey> = {
  default: "sortDefault",
  savings: "sortSavings",
  name: "sortName",
};

export function HomePage({ location }: { location: AppLocation }) {
  const { locale, t } = useLocale();
  const [filters, setFilters] = useState<FilterState>(() => filtersFromSearch(location.search));
  const lastSearch = useRef(location.search);

  usePageMeta(location);

  // Adopt external URL changes (back/forward, pasted links) without looping.
  useEffect(() => {
    if (location.search !== lastSearch.current) {
      lastSearch.current = location.search;
      setFilters(filtersFromSearch(location.search));
    }
  }, [location.search]);

  // Mirror the filters into the address bar so the view is shareable.
  useEffect(() => {
    const search = filtersToSearch(filters);
    const base = routePath({ name: "home" }, locale);
    const href = search ? `${base}${search}` : base;
    const timer = window.setTimeout(() => {
      lastSearch.current = search;
      // Keep a section anchor, so links like /#categories survive a reload.
      replaceUrl(`${href}${window.location.hash}`);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters, locale]);

  // Sections render after the first paint, so jump to an anchor on a cold load.
  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!id) return;
    document.getElementById(id)?.scrollIntoView();
  }, []);

  const filtered = useMemo(() => applyFilters(benefits, filters, locale), [filters, locale]);

  const update = (patch: Partial<FilterState>) => setFilters((current) => ({ ...current, ...patch }));

  const categoryOptions: FilterOption<Category | "all">[] = [
    { value: "all", label: t("categoryAll"), icon: <Lunicon name="tag" className="h-3.5 w-3.5" /> },
    ...categories.map((category) => {
      return {
        value: category.id,
        label: locale === "de" ? category.labelDe : category.label,
        icon: <Lunicon name={category.icon} className="h-3.5 w-3.5" />,
      };
    }),
  ];

  const pricingOptions: FilterOption<Pricing | "all">[] = PRICING_VALUES.map((value) => ({
    value,
    label: t(PRICING_LABELS[value]),
  }));

  const regionOptions: FilterOption<RegionFilter>[] = REGION_VALUES.map((value) => ({
    value,
    label: t(REGION_LABELS[value]),
  }));

  const verificationOptions: FilterOption<VerificationFilter>[] = VERIFICATION_VALUES.map((value) => ({
    value,
    label: t(VERIFICATION_LABELS[value]),
  }));

  const sortOptions: FilterOption<SortKey>[] = SORT_VALUES.map((value) => ({
    value,
    label: t(SORT_LABELS[value]),
  }));

  const countLabel =
    filtered.length === 1 ? t("resultsCountOne") : t("resultsCount", { count: filtered.length });

  // Three ways into the catalogue, above the search.
  const entryCards: { href: string; icon: LuniconName; title: string; detail: string }[] = [
    {
      href: "#offers",
      icon: "tag",
      title: t("navOffers"),
      detail: t("resultsCount", { count: benefits.length }),
    },
    {
      href: "#categories",
      icon: "layout-grid",
      title: t("navCategories"),
      detail: t("categoriesCount", { count: categories.length }),
    },
    {
      href: routePath({ name: "packs" }, locale),
      icon: "graduation-cap",
      title: t("navPacks"),
      detail: t("packsCount", { count: packs.length }),
    },
  ];

  return (
    <>
      <section className="mx-auto max-w-5xl px-6 pt-12 sm:pt-20">
        <Reveal className="max-w-2xl">
          <h1 className="text-[34px] font-semibold leading-[1.03] tracking-[-0.04em] sm:text-[52px] lg:text-[60px]">
            {t("heroTitle1")} <span className="text-muted-foreground">{t("heroTitle2")}</span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-[1.58] text-muted-foreground sm:text-base">
            {t("heroSubtitle")}
          </p>
        </Reveal>

        <Reveal delay={60} className="mt-7 grid gap-3 sm:grid-cols-3">
          {entryCards.map((card) => (
            <a
              key={card.href}
              href={card.href}
              className="card-shadow group relative flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:block"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-ink">
                <Lunicon name={card.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1 sm:mt-6 sm:block">
                <span className="block text-[15px] font-medium text-foreground">
                  {card.title}
                </span>
                <span className="mt-0.5 block text-[12px] text-muted-foreground">
                  {card.detail}
                </span>
              </span>
              <Lunicon
                name="arrow-right"
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground sm:absolute sm:right-4 sm:top-4"
              />
            </a>
          ))}
        </Reveal>

        <Reveal delay={120} className="mt-4 max-w-xl">
          <div className="relative">
            <Lunicon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={filters.q}
              onChange={(event) => update({ q: event.target.value })}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchLabel")}
              autoComplete="off"
              className="h-12 w-full rounded-full border border-input bg-card pl-11 pr-11 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => update({ q: "" })}
                aria-label={t("clearFilters")}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <Lunicon name="x" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1">
            <FilterMenu
              label={t("filterCategory")}
              value={filters.category}
              options={categoryOptions}
              onChange={(value) => update({ category: value })}
              active={filters.category !== "all"}
            />
            <FilterMenu
              label={t("filterPricing")}
              value={filters.pricing}
              options={pricingOptions}
              onChange={(value) => update({ pricing: value })}
              active={filters.pricing !== "all"}
            />
            <FilterMenu
              label={t("filterRegion")}
              value={filters.region}
              options={regionOptions}
              onChange={(value) => update({ region: value })}
              active={filters.region !== "all"}
            />
            <FilterMenu
              label={t("filterVerification")}
              value={filters.verification}
              options={verificationOptions}
              onChange={(value) => update({ verification: value })}
              active={filters.verification !== "all"}
            />
          </div>
        </Reveal>
      </section>

      <section id="offers" className="mx-auto max-w-5xl scroll-mt-14 px-6 pb-8 sm:scroll-mt-[4.5rem]">
        <Reveal className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border pb-2 text-xs text-muted-foreground">
          <p aria-live="polite" aria-atomic="true" className="tabular-nums">
            {countLabel}
          </p>
          <div className="flex items-center gap-3">
            {hasActiveFilters(filters) && (
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="rounded text-xs underline underline-offset-2 transition-colors hover:text-foreground"
              >
                {t("clearFilters")}
              </button>
            )}
            <FilterMenu
              label={t("filterSort")}
              value={filters.sort}
              options={sortOptions}
              onChange={(value) => update({ sort: value })}
              active={filters.sort !== "default"}
              align="right"
            />
          </div>
        </Reveal>

        <div className="mt-4">
          <OfferGrid offers={filtered} locale={locale} />
        </div>
      </section>

      <section
        id="categories"
        className="mx-auto max-w-5xl scroll-mt-14 border-t border-border px-6 py-12 sm:scroll-mt-[4.5rem] sm:py-16"
      >
        <Reveal>
          <h2 className="text-lg font-semibold tracking-tight">{t("browseCategoriesTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("browseCategoriesSubtitle")}</p>
        </Reveal>
        <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const label = locale === "de" ? category.labelDe : category.label;
            return (
              <a
                key={category.id}
                href={routePath({ name: "category", category: category.id }, locale)}
                className="flex items-center gap-2.5 border-b border-border py-2.5 text-[13px] transition-colors hover:text-foreground"
              >
                <Lunicon name={category.icon} className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-foreground">{label}</span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                  {CATEGORY_COUNTS.get(category.id) ?? 0}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-5xl border-t border-border px-6 py-10">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">{t("packsTitle")}</h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">{t("packsSubtitle")}</p>
            </div>
            <a
              href={routePath({ name: "packs" }, locale)}
              className="text-[13px] text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {t("packsAll")}
            </a>
          </div>
        </Reveal>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {packs.slice(0, 3).map((pack) => (
            <a
              key={pack.id}
              href={routePath({ name: "pack", id: pack.id }, locale)}
              className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/15 hover:bg-accent/40"
            >
              <h3 className="text-[14px] font-medium text-foreground">
                {locale === "de" ? pack.titleDe : pack.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                {locale === "de" ? pack.descriptionDe : pack.description}
              </p>
              <p className="mt-3 text-[11px] tabular-nums text-muted-foreground">
                {t("packOfferCount", { count: pack.offerIds.length })}
              </p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
