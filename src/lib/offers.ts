import { categories, type Benefit } from "@/data/benefits";
import { benefitTranslations, type BenefitTranslation } from "@/i18n/benefits.de";
import { offerFavicons } from "@/data/favicons";
import type { Locale } from "@/lib/router";

type LocalizedBenefit = Benefit & BenefitTranslation;

export function localizedBenefit(benefit: Benefit, locale: Locale): LocalizedBenefit {
  const translation = benefitTranslations[locale]?.[benefit.id];
  return { ...benefit, ...translation };
}

export function categoryLabel(categoryId: Benefit["category"], locale: Locale): string {
  const category = categories.find((entry) => entry.id === categoryId);
  return category ? (locale === "de" ? category.labelDe : category.label) : categoryId;
}

export function faviconFor(url: string): string | null {
  try {
    return offerFavicons[new URL(url).hostname] ?? null;
  } catch {
    return null;
  }
}

export function initialsOf(name: string): string {
  return name
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

interface StatedValue {
  amount: number;
  currency: "EUR" | "USD";
  per: "month" | "year" | "once";
}

/** Turn the provider's stated figure ("Save $17.99/month") into a number. */
function parseStatedValue(value: string): StatedValue | null {
  const match = /([€$])\s?(\d[\d.,]*)\s*(k)?/i.exec(value);
  if (!match) return null;

  const amount = parseAmount(match[2]);
  if (amount === null) return null;

  const per: StatedValue["per"] = /\/\s*(month|mo)\b|monat/i.test(value)
    ? "month"
    : /\/\s*(year|yr)\b|jahr/i.test(value)
      ? "year"
      : "once";

  return {
    amount: match[3] ? amount * 1000 : amount,
    currency: match[1] === "€" ? "EUR" : "USD",
    per,
  };
}

function parseAmount(raw: string): number | null {
  let text = raw.trim().replace(/[^\d.,]/g, "");
  if (!text) return null;

  const lastDot = text.lastIndexOf(".");
  const lastComma = text.lastIndexOf(",");

  if (lastDot >= 0 && lastComma >= 0) {
    const decimalSeparator = lastDot > lastComma ? "." : ",";
    text = text.replace(decimalSeparator === "." ? /,/g : /\./g, "");
    text = text.replace(decimalSeparator, ".");
  } else if (lastComma >= 0) {
    text = isDecimalSeparator(text, lastComma) ? text.replace(",", ".") : text.replace(/,/g, "");
  } else if (lastDot >= 0) {
    text = isDecimalSeparator(text, lastDot) ? text : text.replace(/\./g, "");
  }

  const parsed = Number.parseFloat(text);
  return Number.isFinite(parsed) ? parsed : null;
}

function isDecimalSeparator(text: string, index: number): boolean {
  const decimals = text.length - index - 1;
  return decimals > 0 && decimals <= 2;
}

/** Yearly figure for sorting and the saved-list total, in the stated currency. */
export function annualStatedValue(benefit: Benefit): StatedValue | null {
  const value = parseStatedValue(benefit.value);
  if (!value) return null;
  return {
    ...value,
    amount: value.per === "month" ? value.amount * 12 : value.amount,
  };
}

export function formatMoney(amount: number, currency: "EUR" | "USD", locale: Locale): string {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function sumStatedValues(offers: Benefit[]): { EUR: number; USD: number } {
  const totals = { EUR: 0, USD: 0 };
  for (const offer of offers) {
    const value = annualStatedValue(offer);
    if (value) totals[value.currency] += value.amount;
  }
  return totals;
}

const MONTHS: Record<Locale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  de: ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."],
};

/** Deterministic month label — identical on the server and in the browser. */
export function formatMonth(value: string, locale: Locale): string {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month || month < 1 || month > 12) return value;
  return `${MONTHS[locale][month - 1]} ${year}`;
}

export function reportHref(benefit: Benefit, locale: Locale): string {
  const subject = locale === "de" ? `Angebot prüfen: ${benefit.name}` : `Offer check: ${benefit.name}`;
  const body =
    locale === "de"
      ? `Hallo,\n\nbei diesem Angebot stimmt etwas nicht:\n\n${benefit.name}\n${benefit.url}\n\nWas hat sich geändert?\n`
      : `Hi,\n\nsomething is off with this offer:\n\n${benefit.name}\n${benefit.url}\n\nWhat changed?\n`;
  return `mailto:hi@bremlo.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
