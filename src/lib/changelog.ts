import { benefits, type Benefit } from "@/data/benefits";
import { offerMeta } from "@/data/offerMeta";

export interface ReviewGroup {
  /** `YYYY-MM` of the review. */
  month: string;
  offers: Benefit[];
}

/** Offers grouped by the month they were last checked, newest month first. */
export function reviewGroups(): ReviewGroup[] {
  const byMonth = new Map<string, Benefit[]>();

  for (const benefit of benefits) {
    const month = offerMeta[benefit.id]?.verifiedAt;
    if (!month) continue;
    const list = byMonth.get(month);
    if (list) list.push(benefit);
    else byMonth.set(month, [benefit]);
  }

  return [...byMonth.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([month, offers]) => ({ month, offers }));
}

/** Entries whose copy exists but has no review month yet. */
export function offersWithoutReview(): Benefit[] {
  return benefits.filter((benefit) => !offerMeta[benefit.id]?.verifiedAt);
}
