import { describe, expect, it } from "vitest";
import { benefits } from "@/data/benefits";
import { offerMeta } from "@/data/offerMeta";
import {
  DEFAULT_FILTERS,
  applyFilters,
  filtersFromSearch,
  filtersToSearch,
  hasActiveFilters,
  type FilterState,
} from "@/lib/filters";

describe("filtersFromSearch", () => {
  it("reads every parameter", () => {
    const filters = filtersFromSearch(
      "?q=jetbrains&cat=development&pricing=free&region=DE&verify=student-email&sort=name",
    );
    expect(filters).toEqual({
      q: "jetbrains",
      category: "development",
      pricing: "free",
      region: "DE",
      verification: "student-email",
      sort: "name",
    });
  });

  it("falls back to the default on an unknown value", () => {
    const filters = filtersFromSearch(
      "?cat=nope&pricing=cheap&region=XX&verify=magic&sort=random",
    );
    expect(filters.category).toBe("all");
    expect(filters.pricing).toBe("all");
    expect(filters.region).toBe("all");
    expect(filters.verification).toBe("all");
    expect(filters.sort).toBe("default");
  });

  it("clamps the query to 80 characters", () => {
    const filters = filtersFromSearch(`?q=${"x".repeat(120)}`);
    expect(filters.q).toHaveLength(80);
  });

  it("returns the defaults for an empty search", () => {
    expect(filtersFromSearch("")).toEqual(DEFAULT_FILTERS);
  });
});

describe("filtersToSearch", () => {
  it("round-trips a full state", () => {
    const state: FilterState = {
      q: "jetbrains",
      category: "development",
      pricing: "free",
      region: "DE",
      verification: "student-email",
      sort: "savings",
    };
    expect(filtersFromSearch(filtersToSearch(state))).toEqual(state);
  });

  it("writes nothing for the defaults", () => {
    expect(filtersToSearch(DEFAULT_FILTERS)).toBe("");
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
  });

  it("drops a query that is only spaces", () => {
    expect(filtersToSearch({ ...DEFAULT_FILTERS, q: "   " })).toBe("");
  });

  it("reports an active filter", () => {
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, q: "github" })).toBe(true);
  });
});

describe("applyFilters", () => {
  it("finds an offer by its name", () => {
    const result = applyFilters(benefits, { ...DEFAULT_FILTERS, q: "GitHub" }, "en");
    expect(result.some((offer) => offer.id === "github")).toBe(true);
  });

  it("finds an offer by its host name", () => {
    const result = applyFilters(benefits, { ...DEFAULT_FILTERS, q: "jetbrains.com" }, "en");
    expect(result.some((offer) => offer.id === "jetbrains")).toBe(true);
  });

  it("ignores accents in the query", () => {
    const plain = applyFilters(benefits, { ...DEFAULT_FILTERS, q: "munchen" }, "en");
    const accented = applyFilters(benefits, { ...DEFAULT_FILTERS, q: "münchen" }, "en");
    expect(accented.map((offer) => offer.id)).toEqual(plain.map((offer) => offer.id));
  });

  it("keeps only DE and global offers for the DE region", () => {
    const result = applyFilters(benefits, { ...DEFAULT_FILTERS, region: "DE" }, "en");
    expect(result.length).toBeGreaterThan(0);
    for (const offer of result) {
      const regions = offerMeta[offer.id]?.regions ?? ["global"];
      expect(regions.includes("DE") || regions.includes("global")).toBe(true);
    }
  });

  it("filters by verification method", () => {
    const result = applyFilters(
      benefits,
      { ...DEFAULT_FILTERS, verification: "unidays" },
      "en",
    );
    expect(result.length).toBeGreaterThan(0);
    for (const offer of result) {
      expect(offerMeta[offer.id]?.verification ?? []).toContain("unidays");
    }
  });

  it("sorts by name without losing offers", () => {
    const sorted = applyFilters(benefits, { ...DEFAULT_FILTERS, sort: "name" }, "en");
    expect(sorted).toHaveLength(benefits.length);
    for (let index = 0; index < sorted.length - 1; index += 1) {
      expect(
        sorted[index]!.name.localeCompare(sorted[index + 1]!.name, "en"),
      ).toBeLessThanOrEqual(0);
    }
  });

  it("returns nothing for a query that matches no offer", () => {
    const result = applyFilters(
      benefits,
      { ...DEFAULT_FILTERS, q: "zzzzqqq" },
      "en",
    );
    expect(result).toHaveLength(0);
  });
});
