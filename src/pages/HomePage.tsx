import { useEffect, useMemo, useRef, useState } from "react";
import { Lunicon } from "@/components/Lunicon";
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
import { OfferList } from "@/components/OfferList";
import { OfferFavicon } from "@/components/OfferFavicon";
import { OfferRing, type RingCard } from "@/components/OfferRing";
import { categoryLabel, faviconFor, localizedBenefit } from "@/lib/offers";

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

  // The filter line wraps on wider screens, so the open card reads its height.
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(50);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const measure = () => setBarHeight(bar.offsetHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    measure();
    return () => observer.disconnect();
  }, []);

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
    { value: "all", label: t("categoryAll") },
    ...categories.map((category) => ({
      value: category.id,
      label: locale === "de" ? category.labelDe : category.label,
    })),
  ];

  const pricingOptions: FilterOption<Pricing | "all">[] = PRICING_VALUES.map((value) => ({
    value,
    label: t(PRICING_LABELS[value]),
  }));

  const regionOptions: FilterOption<RegionFilter>[] = REGION_VALUES.map((value) => ({
    value,
    label: t(REGION_LABELS[value]),
  }));

  const verificationOptions: FilterOption<VerificationFilter>[] = VERIFICATION_VALUES.map(
    (value) => ({
      value,
      label: t(VERIFICATION_LABELS[value]),
    }),
  );

  const sortOptions: FilterOption<SortKey>[] = SORT_VALUES.map((value) => ({
    value,
    label: t(SORT_LABELS[value]),
  }));

  const countLabel =
    filtered.length === 1 ? t("resultsCountOne") : t("resultsCount", { count: filtered.length });

  const packsPath = routePath({ name: "packs" }, locale);

  // The ring under the wordmark: the three ways in, then featured offers.
  const ringCards: RingCard[] = [
    {
      key: "entry-offers",
      href: "#offers",
      eyebrow: t("navOffers"),
      title: t("resultsCount", { count: benefits.length }),
      detail: t("categoriesCount", { count: categories.length }),
      meta: t("stripNote"),
    },
    {
      key: "entry-categories",
      href: "#categories",
      eyebrow: t("navCategories"),
      title: t("categoriesCount", { count: categories.length }),
      detail: t("navOffers"),
      meta: t("stripNote"),
    },
    {
      key: "entry-packs",
      href: packsPath,
      eyebrow: t("navPacks"),
      title: t("packsCount", { count: packs.length }),
      detail: t("packsAll"),
      meta: t("stripNote"),
    },
    ...benefits
      .filter((benefit) => benefit.featured)
      .map((benefit) => {
        const offer = localizedBenefit(benefit, locale);
        const favicon = faviconFor(benefit.url);
        return {
          key: benefit.id,
          href: benefit.url,
          external: true,
          icon: favicon ? (
            <OfferFavicon
              src={favicon}
              size={12}
              loading="lazy"
              className="h-3 w-3 shrink-0 rounded-[2px] opacity-70 grayscale"
            />
          ) : undefined,
          eyebrow: categoryLabel(benefit.category, locale),
          title: offer.name,
          detail: offer.value,
          meta: t("topPick"),
        };
      }),
    ...categories.map((category) => ({
      key: category.id,
      href: routePath({ name: "category", category: category.id }, locale),
      icon: <Lunicon name={category.icon} className="h-3.5 w-3.5 shrink-0" />,
      title: locale === "de" ? category.labelDe : category.label,
      detail: t("resultsCount", { count: CATEGORY_COUNTS.get(category.id) ?? 0 }),
      meta: "",
    })),
  ];

  return (
    <>
      <section className="px-5 pt-10 sm:pt-16">
        <h1 className="wordmark mx-auto max-w-6xl text-center text-[clamp(3.5rem,15vw,10.5rem)]">
          studenta
          <span className="sr-only">
            {" "}
            {locale === "de" ? "— geprüfte Studentenangebote" : "— checked student offers"}
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-[46ch] text-balance text-center text-[13px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-[14px]">
          {t("heroSubtitle")}
        </p>
      </section>

      {/* The three ways in and six offers, on a ring that turns with the scroll. */}
      <OfferRing cards={ringCards} />

      <div>
        {/* One line of controls, read as a sentence. */}
        <div
          ref={barRef}
          className="relative sticky top-14 z-40 mt-6 border-y hairline bg-background sm:mt-10"
        >
          <div className="no-scrollbar mx-auto flex max-w-6xl flex-nowrap items-center gap-x-2 overflow-x-auto px-5 py-1.5 sm:flex-wrap sm:overflow-visible">
            <FilterMenu
              variant="inline"
              label={t("filterCategory")}
              value={filters.category}
              options={categoryOptions}
              onChange={(value) => update({ category: value })}
              active={filters.category !== "all"}
            />
            <span className="shrink-0 text-[14px] text-muted-foreground">{t("barFrom")}</span>
            <FilterMenu
              variant="inline"
              label={t("filterRegion")}
              value={filters.region}
              options={regionOptions}
              onChange={(value) => update({ region: value })}
              active={filters.region !== "all"}
            />
            <span className="shrink-0 text-[14px] text-muted-foreground">{t("barBy")}</span>
            <FilterMenu
              variant="inline"
              label={t("filterSort")}
              value={filters.sort}
              options={sortOptions}
              onChange={(value) => update({ sort: value })}
              active={filters.sort !== "default"}
            />

            <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-border" />

            <span className="shrink-0 text-[14px] text-muted-foreground">{t("filterPricing")}</span>
            <FilterMenu
              variant="inline"
              label={t("filterPricing")}
              value={filters.pricing}
              options={pricingOptions}
              onChange={(value) => update({ pricing: value })}
              active={filters.pricing !== "all"}
            />
            <span className="shrink-0 text-[14px] text-muted-foreground">{t("filterVerification")}</span>
            <FilterMenu
              variant="inline"
              label={t("filterVerification")}
              value={filters.verification}
              options={verificationOptions}
              onChange={(value) => update({ verification: value })}
              active={filters.verification !== "all"}
            />
          </div>
          {/* On a phone the line stays one row: the fade and the chevron say it runs on. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex w-12 items-center justify-end bg-gradient-to-l from-background via-background/85 to-transparent pr-1 sm:hidden"
          >
            <Lunicon name="chevron-down" className="h-3.5 w-3.5 -rotate-90 text-muted-foreground" />
          </div>
        </div>

        <section id="offers" className="mx-auto max-w-6xl scroll-mt-28 px-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
            <p aria-live="polite" aria-atomic="true" className="text-[13px] tabular-nums text-muted-foreground">
              {countLabel}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {hasActiveFilters(filters) && (
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="inline-flex h-8 items-center rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  {t("clearFilters")}
                </button>
              )}
              <label className="relative hidden items-center md:flex">
                <Lunicon
                  name="search"
                  className="pointer-events-none absolute left-0 h-4 w-4 text-muted-foreground"
                />
                <input
                  type="search"
                  value={filters.q}
                  onChange={(event) => update({ q: event.target.value })}
                  placeholder={t("searchPlaceholder")}
                  aria-label={t("searchLabel")}
                  autoComplete="off"
                  className="h-9 w-44 border-b border-transparent bg-transparent pl-6 pr-1 text-[14px] outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/30 [&::-webkit-search-cancel-button]:hidden"
                />
              </label>
            </div>
          </div>

          <div className="pb-6 md:hidden">
            <label className="relative flex items-center">
              <Lunicon
                name="search"
                className="pointer-events-none absolute left-0 h-4 w-4 text-muted-foreground"
              />
              <input
                type="search"
                value={filters.q}
                onChange={(event) => update({ q: event.target.value })}
                placeholder={t("searchPlaceholder")}
                aria-label={t("searchLabel")}
                autoComplete="off"
                className="h-10 w-full border-b hairline bg-transparent pl-6 pr-1 text-[14px] outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/30 [&::-webkit-search-cancel-button]:hidden"
              />
            </label>
          </div>

          {/* The open card pins under the filter line, not under the header. */}
          <OfferList offers={filtered} locale={locale} pinTop={`${56 + barHeight}px`} />
        </section>
      </div>

      <section
        id="categories"
        className="mx-auto mt-16 max-w-6xl scroll-mt-28 border-t hairline px-5 py-12 sm:mt-24 sm:py-16"
      >
        <div className="grid gap-8 sm:grid-cols-[260px_1fr] sm:gap-12">
          <Reveal>
            <h2 className="text-[16px] font-semibold">{t("browseCategoriesTitle")}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {t("browseCategoriesSubtitle")}
            </p>
          </Reveal>
          <div className="grid gap-x-10 sm:grid-cols-2">
            {categories.map((category) => {
              const label = locale === "de" ? category.labelDe : category.label;
              return (
                <a
                  key={category.id}
                  href={routePath({ name: "category", category: category.id }, locale)}
                  className="group flex items-baseline justify-between gap-4 border-b hairline py-2.5 text-[14px] transition-colors hover:text-muted-foreground"
                >
                  <span className="min-w-0 truncate">{label}</span>
                  <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
                    {CATEGORY_COUNTS.get(category.id) ?? 0}
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl border-t hairline px-5 py-12 sm:py-16">
        <div className="grid gap-8 sm:grid-cols-[260px_1fr] sm:gap-12">
          <Reveal>
            <h2 className="text-[16px] font-semibold">{t("packsTitle")}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {t("packsSubtitle")}
            </p>
            <a
              href={packsPath}
              className="mt-3 inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-accent"
            >
              {t("packsAll")}
              <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
          <div className="grid gap-px overflow-hidden rounded-xl border hairline bg-border sm:grid-cols-3">
            {packs.slice(0, 3).map((pack) => (
              <a
                key={pack.id}
                href={routePath({ name: "pack", id: pack.id }, locale)}
                className="flex flex-col justify-between gap-6 bg-card p-5 transition-colors hover:bg-accent/50"
              >
                <div>
                  <h3 className="text-[14px] font-medium">
                    {locale === "de" ? pack.titleDe : pack.title}
                  </h3>
                  <p className="mt-1 line-clamp-3 text-[12px] leading-relaxed text-muted-foreground">
                    {locale === "de" ? pack.descriptionDe : pack.description}
                  </p>
                </div>
                <p className="text-[11px] tabular-nums text-muted-foreground">
                  {t("packOfferCount", { count: pack.offerIds.length })}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
