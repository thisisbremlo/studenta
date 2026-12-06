import { categories, type Benefit, type Category, type Pricing } from "@/data/benefits";
import { offerMeta, type Region, type Verification } from "@/data/offerMeta";
import { localizedBenefit, annualStatedValue } from "@/lib/offers";
import type { Locale } from "@/lib/router";

export type RegionFilter = "all" | Region;
export type VerificationFilter = "all" | Verification;
export type SortKey = "default" | "savings" | "name";

export interface FilterState {
  q: string;
  category: Category | "all";
  pricing: Pricing | "all";
  region: RegionFilter;
  verification: VerificationFilter;
  sort: SortKey;
}

export const DEFAULT_FILTERS: FilterState = {
  q: "",
  category: "all",
  pricing: "all",
  region: "all",
  verification: "all",
  sort: "default",
};

export const REGION_VALUES: readonly RegionFilter[] = ["all", "DE", "EU", "US", "global"];
export const VERIFICATION_VALUES: readonly VerificationFilter[] = [
  "all",
  "student-email",
  "sheerid",
  "unidays",
  "isic",
  "student-id",
  "institution",
  "none",
];
export const PRICING_VALUES: readonly (Pricing | "all")[] = ["all", "free", "freemium", "paid"];
export const SORT_VALUES: readonly SortKey[] = ["default", "savings", "name"];

const CATEGORY_BY_ID = new Map(categories.map((category) => [category.id, category]));
const CATEGORY_VALUES: readonly (Category | "all")[] = ["all", ...categories.map((c) => c.id)];

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

export function filtersFromSearch(search: string): FilterState {
  const params = new URLSearchParams(search);
  return {
    q: (params.get("q") ?? "").slice(0, 80),
    category: pick(params.get("cat"), CATEGORY_VALUES, "all"),
    pricing: pick(params.get("pricing"), PRICING_VALUES, "all"),
    region: pick(params.get("region"), REGION_VALUES, "all"),
    verification: pick(params.get("verify"), VERIFICATION_VALUES, "all"),
    sort: pick(params.get("sort"), SORT_VALUES, "default"),
  };
}

export function filtersToSearch(filters: FilterState): string {
  const params = new URLSearchParams();
  const q = filters.q.trim();
  if (q) params.set("q", q);
  if (filters.category !== "all") params.set("cat", filters.category);
  if (filters.pricing !== "all") params.set("pricing", filters.pricing);
  if (filters.region !== "all") params.set("region", filters.region);
  if (filters.verification !== "all") params.set("verify", filters.verification);
  if (filters.sort !== "default") params.set("sort", filters.sort);
  const search = params.toString();
  return search ? `?${search}` : "";
}

export function hasActiveFilters(filters: FilterState): boolean {
  return filtersToSearch(filters) !== "";
}

function matchesRegion(benefit: Benefit, region: RegionFilter): boolean {
  if (region === "all") return true;
  const regions = offerMeta[benefit.id]?.regions ?? ["global"];
  switch (region) {
    case "DE":
      return regions.includes("DE") || regions.includes("global");
    case "EU":
      return regions.includes("EU") || regions.includes("DE") || regions.includes("global");
    case "US":
      return regions.includes("US") || regions.includes("global");
    case "global":
      return regions.includes("global");
  }
}

export function applyFilters(list: Benefit[], filters: FilterState, locale: Locale): Benefit[] {
  const query = filters.q.trim().toLowerCase();

  const filtered = list.filter((benefit) => {
    if (filters.category !== "all" && benefit.category !== filters.category) return false;
    if (filters.pricing !== "all" && benefit.pricing !== filters.pricing) return false;
    if (!matchesRegion(benefit, filters.region)) return false;

    if (filters.verification !== "all") {
      const methods = offerMeta[benefit.id]?.verification ?? [];
      if (!methods.includes(filters.verification)) return false;
    }

    if (!query) return true;

    const localized = localizedBenefit(benefit, locale);
    const category = CATEGORY_BY_ID.get(benefit.category);
    const haystack = [
      localized.name,
      localized.description,
      localized.offer,
      localized.tagline,
      benefit.value,
      localized.category,
      category?.label ?? "",
      category?.labelDe ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(query);
  });

  if (filters.sort === "savings") {
    filtered.sort((a, b) => {
      const diff = (annualStatedValue(b)?.amount ?? 0) - (annualStatedValue(a)?.amount ?? 0);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name, locale);
    });
  } else if (filters.sort === "name") {
    filtered.sort((a, b) => a.name.localeCompare(b.name, locale));
  }

  return filtered;
}
