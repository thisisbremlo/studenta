import { describe, expect, it } from "vitest";
import { benefits } from "@/data/benefits";
import { offerMeta } from "@/data/offerMeta";
import { checkData } from "@/lib/dataHealth";

describe("checkData", () => {
  const health = checkData();

  it("has no errors in the current data", () => {
    expect(health.errors).toEqual([]);
  });

  it("reports the latest review month", () => {
    expect(health.latestReview).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it("gives every offer a review date", () => {
    const missing = benefits.filter((offer) => !offerMeta[offer.id]?.verifiedAt);
    expect(missing.map((offer) => offer.id)).toEqual([]);
    expect(health.warnings.some((warning) => warning.includes("without verifiedAt"))).toBe(false);
  });

  it("keeps metadata only for offers that exist", () => {
    const ids = new Set(benefits.map((offer) => offer.id));
    const orphans = Object.keys(offerMeta).filter((id) => !ids.has(id));
    expect(orphans).toEqual([]);
  });

  it("warns about old reviews when time moves on", () => {
    const later = new Date("2030-01-01");
    const future = checkData(later);
    expect(future.warnings.some((warning) => warning.includes("months old"))).toBe(true);
  });
});
