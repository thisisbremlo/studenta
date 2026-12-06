import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownUp,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { benefits, categories, type Category, type Pricing } from "@/data/benefits";
import { packs } from "@/data/editorial";
import {
  DEFAULT_FILTERS,
  applyFilters,
  filtersFromSearch,
  filtersToSearch,
  hasActiveFilters,
  type FilterState,
  type RegionFilter,
  type SortKey,
  type VerificationFilter,
} from "@/lib/filters";
import { replaceUrl, routePath, withSearch, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale, type StringKey } from "@/i18n/locale";
import { categoryIcon } from "@/lib/icons";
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

  usePageMeta(location, { title: t("seoHomeTitle"), description: t("seoHomeDescription") });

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
    const href = withSearch(routePath({ name: "home" }, locale), search);
    const timer = window.setTimeout(() => {
      lastSearch.current = search;
      replaceUrl(href);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [filters, locale]);

  const filtered = useMemo(() => applyFilters(benefits, filters, locale), [filters, locale]);

  const update = (patch: Partial<FilterState>) => setFilters((current) => ({ ...current, ...patch }));

  const categoryOptions: FilterOption<Category | "all">[] = [
    { value: "all", label: t("categoryAll"), icon: <Tag aria-hidden="true" className="h-3 w-3" /> },
    ...categories.map((category) => {
      const Icon = categoryIcon(category.icon);
      return {
        value: category.id,
        label: locale === "de" ? category.labelDe : category.label,
        icon: <Icon aria-hidden="true" className="h-3 w-3" />,
      };
    }),
  ];

  const pricingOptions: FilterOption<Pricing | "all">[] = (
    ["all", "free", "freemium", "paid"] as const
  ).map((value) => ({ value, label: t(PRICING_LABELS[value]) }));

  const regionOptions: FilterOption<RegionFilter>[] = (
    ["all", "DE", "EU", "US", "global"] as const
  ).map((value) => ({ value, label: t(REGION_LABELS[value]) }));

  const verificationOptions: FilterOption<VerificationFilter>[] = (
    ["all", "student-email", "sheerid", "unidays", "isic", "student-id", "institution", "none"] as const
  ).map((value) => ({ value, label: t(VERIFICATION_LABELS[value]) }));

  const sortOptions: FilterOption<SortKey>[] = (["default", "savings", "name"] as const).map(
    (value) => ({ value, label: t(SORT_LABELS[value]) }),
  );

  const countLabel =
    filtered.length === 1 ? t("resultsCountOne") : t("resultsCount", { count: filtered.length });

  return (
    <>
      <section className="mx-auto max-w-5xl px-6 pt-16 pb-10 text-center">
        <Reveal delay={80}>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t("heroTitle1")}
            <br />
            <span className="text-muted-foreground">{t("heroTitle2")}</span>
          </h1>
        </Reveal>
        <Reveal delay={160}>
          <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">
            {t("heroSubtitle")}
          </p>
        </Reveal>

        <Reveal delay={240} className="mx-auto mt-6 w-full max-w-md">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={filters.q}
              onChange={(event) => update({ q: event.target.value })}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchLabel")}
              autoComplete="off"
              className="w-full rounded-md border border-input bg-secondary py-2.5 pl-10 pr-10 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
            {filters.q && (
              <button
                type="button"
                onClick={() => update({ q: "" })}
                aria-label={t("clearFilters")}
                className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </Reveal>

        <Reveal
          delay={280}
          className="mx-auto mt-3 flex flex-wrap items-center justify-center gap-2"
        >
          <FilterMenu
            label={t("filterCategory")}
            value={filters.category}
            options={categoryOptions}
            onChange={(value) => update({ category: value })}
            icon={<Tag aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            active={filters.category !== "all"}
          />
          <FilterMenu
            label={t("filterPricing")}
            value={filters.pricing}
            options={pricingOptions}
            onChange={(value) => update({ pricing: value })}
            icon={<Filter aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            active={filters.pricing !== "all"}
          />
          <FilterMenu
            label={t("filterRegion")}
            value={filters.region}
            options={regionOptions}
            onChange={(value) => update({ region: value })}
            icon={<MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            active={filters.region !== "all"}
          />
          <FilterMenu
            label={t("filterVerification")}
            value={filters.verification}
            options={verificationOptions}
            onChange={(value) => update({ verification: value })}
            icon={<ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            active={filters.verification !== "all"}
          />
          <FilterMenu
            label={t("filterSort")}
            value={filters.sort}
            options={sortOptions}
            onChange={(value) => update({ sort: value })}
            icon={<ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />}
            active={filters.sort !== "default"}
            align="right"
          />
        </Reveal>

        <div className="mx-auto mt-4 flex min-h-6 items-center justify-center gap-3 text-xs text-muted-foreground">
          <p aria-live="polite" aria-atomic="true">
            {countLabel}
          </p>
          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="rounded text-xs font-medium underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {t("clearFilters")}
            </button>
          )}
        </div>

        <Reveal
          delay={320}
          className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border text-left sm:grid-cols-5"
        >
          {[
            { label: t("statOffers"), value: String(benefits.length) },
            { label: t("statCategories"), value: String(categories.length) },
            { label: t("statFree"), value: String(benefits.filter((b) => b.pricing === "free").length) },
            { label: t("statTopPicks"), value: String(benefits.filter((b) => b.featured).length) },
          ].map((stat) => (
            <div key={stat.label} className="bg-card px-4 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {stat.label}
              </div>
              <div className="mt-0.5 text-sm font-bold text-foreground">{stat.value}</div>
            </div>
          ))}
          <a
            href="#offers"
            aria-label={t("statBrowse")}
            className="col-span-2 flex items-center justify-center bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:col-span-1"
          >
            <ArrowDown aria-hidden="true" className="h-4 w-4 animate-bounce" />
          </a>
        </Reveal>
      </section>

      <section id="offers" className="mx-auto max-w-5xl scroll-mt-6 px-6 py-8">
        <OfferGrid offers={filtered} locale={locale} />
      </section>

      <section
        id="categories"
        className="mx-auto max-w-5xl scroll-mt-6 border-t border-border px-6 py-12"
      >
        <Reveal>
          <h2 className="text-xl font-bold tracking-tight">{t("browseCategoriesTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("browseCategoriesSubtitle")}</p>
        </Reveal>
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = categoryIcon(category.icon);
            const label = locale === "de" ? category.labelDe : category.label;
            return (
              <a
                key={category.id}
                href={routePath({ name: "category", category: category.id }, locale)}
                className="group flex items-center justify-between gap-3 rounded-md border border-border bg-card px-3 py-2.5 text-sm transition-colors hover:bg-accent"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate text-foreground">{label}</span>
                </span>
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                  {CATEGORY_COUNTS.get(category.id) ?? 0}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-5xl border-t border-border px-6 py-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight">{t("packsTitle")}</h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">{t("packsSubtitle")}</p>
            </div>
            <a
              href={routePath({ name: "packs" }, locale)}
              className="text-sm font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {t("packsAll")}
            </a>
          </div>
        </Reveal>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {packs.slice(0, 3).map((pack) => (
            <a
              key={pack.id}
              href={routePath({ name: "pack", id: pack.id }, locale)}
              className="group rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
            >
              <h3 className="text-sm font-semibold text-foreground">
                {locale === "de" ? pack.titleDe : pack.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {locale === "de" ? pack.descriptionDe : pack.description}
              </p>
              <p className="mt-3 text-[11px] font-medium text-muted-foreground">
                {t("packOfferCount", { count: pack.offerIds.length })}
              </p>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
