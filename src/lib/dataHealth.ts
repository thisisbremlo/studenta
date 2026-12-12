import { benefits, categories } from "@/data/benefits";
import { OFFER_COUNT } from "@/data/counts";
import { packs } from "@/data/editorial";
import { offerMeta } from "@/data/offerMeta";
import { benefitTranslations } from "@/i18n/benefits.de";

export interface DataHealth {
  errors: string[];
  warnings: string[];
  /** Latest review month across all entries, `YYYY-MM`. */
  latestReview: string | null;
}

/** A review older than this is reported, not blocked. */
const REVIEW_MAX_AGE_MONTHS = 6;
const URL_RE = /^https?:\/\/[^\s"'<>]+$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function monthsSince(month: string, today: Date): number {
  const [year, value] = month.split("-").map(Number);
  return (today.getFullYear() - year) * 12 + (today.getMonth() + 1 - value);
}

/**
 * The checks the site's promise depends on. `scripts/prerender.mjs` fails the
 * build on every error and prints the warnings, so a broken entry cannot ship.
 */
export function checkData(today: Date = new Date()): DataHealth {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ids = new Set<string>();
  const reviews: string[] = [];
  const missingGerman: string[] = [];
  const missingReview: string[] = [];

  for (const benefit of benefits) {
    const where = benefit.id || "(offer without id)";

    if (!benefit.id) errors.push(`${where}: missing id`);
    if (ids.has(benefit.id)) errors.push(`${where}: duplicate id`);
    ids.add(benefit.id);

    for (const field of ["name", "tagline", "description", "offer", "value", "url"] as const) {
      if (!benefit[field] || !benefit[field].trim()) {
        errors.push(`${where}: empty ${field}`);
      }
    }

    if (benefit.url && !URL_RE.test(benefit.url)) {
      errors.push(`${where}: url is not absolute (${benefit.url})`);
    }
    if (!categories.some((category) => category.id === benefit.category)) {
      errors.push(`${where}: unknown category ${benefit.category}`);
    }
    if (!["free", "freemium", "paid"].includes(benefit.pricing)) {
      errors.push(`${where}: unknown pricing ${benefit.pricing}`);
    }

    const meta = offerMeta[benefit.id];
    if (meta?.verifiedAt) {
      if (!MONTH_RE.test(meta.verifiedAt)) {
        errors.push(`${where}: verifiedAt must be YYYY-MM (${meta.verifiedAt})`);
      } else {
        reviews.push(meta.verifiedAt);
        const age = monthsSince(meta.verifiedAt, today);
        if (age < 0) errors.push(`${where}: verifiedAt is in the future (${meta.verifiedAt})`);
        else if (age > REVIEW_MAX_AGE_MONTHS) {
          warnings.push(`${where}: last review is ${age} months old (${meta.verifiedAt})`);
        }
      }
    } else {
      missingReview.push(benefit.id);
    }

    // Brand names stay as they are, so only the copy has to be translated.
    const german = benefitTranslations.de?.[benefit.id];
    if (!german?.tagline || !german?.description) {
      missingGerman.push(benefit.id);
    }
  }

  for (const id of Object.keys(offerMeta)) {
    if (!ids.has(id)) errors.push(`${id}: metadata for an offer that does not exist`);
  }

  for (const category of categories) {
    if (!benefits.some((benefit) => benefit.category === category.id)) {
      warnings.push(`category ${category.id}: no offers`);
    }
  }

  for (const pack of packs) {
    if (pack.offerIds.length === 0) errors.push(`pack ${pack.id}: no offers`);
    for (const id of pack.offerIds) {
      if (!ids.has(id)) errors.push(`pack ${pack.id}: unknown offer ${id}`);
    }
    if (!pack.titleDe || !pack.descriptionDe) warnings.push(`pack ${pack.id}: missing German copy`);
  }

  if (missingReview.length > 0) {
    warnings.push(`${missingReview.length} offers without verifiedAt: ${missingReview.slice(0, 6).join(", ")}`);
  }
  if (missingGerman.length > 0) {
    warnings.push(
      `${missingGerman.length} offers with an incomplete German translation: ${missingGerman.slice(0, 6).join(", ")}`,
    );
  }

  // The metadata uses this number without loading the catalogue, so it has to
  // match the catalogue exactly.
  if (OFFER_COUNT !== benefits.length) {
    errors.push(`counts: OFFER_COUNT is ${OFFER_COUNT}, the catalogue has ${benefits.length} offers`);
  }

  reviews.sort();
  const latestReview = reviews.length > 0 ? reviews[reviews.length - 1]! : null;

  return { errors, warnings, latestReview };
}
