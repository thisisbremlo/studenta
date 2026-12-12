import { describe, expect, it } from "vitest";
import type { Benefit } from "@/data/benefits";
import {
  annualStatedValue,
  formatMoney,
  formatMonth,
  initialsOf,
} from "@/lib/offers";

/** A minimal offer, so a test only states the field it cares about. */
function offer(value: string, overrides: Partial<Benefit> = {}): Benefit {
  return {
    id: "test-offer",
    name: "Test Offer",
    category: "development",
    pricing: "paid",
    tagline: "Test tagline",
    description: "Test description",
    offer: "Test offer",
    url: "https://example.com/student",
    value,
    ...overrides,
  };
}

describe("annualStatedValue", () => {
  it("turns a monthly dollar figure into a year", () => {
    const result = annualStatedValue(offer("Save $17.99/month"));
    expect(result).not.toBeNull();
    expect(result!.currency).toBe("USD");
    expect(result!.per).toBe("month");
    expect(result!.amount).toBeCloseTo(215.88, 2);
  });

  it("keeps a one-off figure as it is", () => {
    const result = annualStatedValue(offer("Save $50"));
    expect(result!.per).toBe("once");
    expect(result!.amount).toBe(50);
  });

  it("reads a year figure as a year", () => {
    const result = annualStatedValue(offer("$249/year per IDE"));
    expect(result!.per).toBe("year");
    expect(result!.amount).toBe(249);
  });

  it("reads German decimals with the symbol in front", () => {
    const result = annualStatedValue(offer("€19,99/Monat"));
    expect(result!.currency).toBe("EUR");
    expect(result!.per).toBe("month");
    expect(result!.amount).toBeCloseTo(239.88, 2);
  });

  it("expands a k suffix", () => {
    const result = annualStatedValue(offer("$200k+ in partner offers"));
    expect(result!.amount).toBe(200000);
  });

  it("returns null when the copy holds no figure", () => {
    expect(annualStatedValue(offer("Free while enrolled"))).toBeNull();
    expect(annualStatedValue(offer("—"))).toBeNull();
  });

  it("returns null for a trailing currency symbol (German copy style)", () => {
    // The parser expects the symbol before the number; benefit.value is
    // English, so German wording never reaches it.
    expect(annualStatedValue(offer("6 €/Monat sparen"))).toBeNull();
  });
});

describe("formatMonth", () => {
  it("writes an English month", () => {
    expect(formatMonth("2026-12", "en")).toBe("Dec 2026");
  });

  it("writes a German month", () => {
    expect(formatMonth("2026-03", "de")).toBe("März 2026");
  });

  it("returns the raw value when it is not a month", () => {
    expect(formatMonth("not-a-month", "en")).toBe("not-a-month");
    expect(formatMonth("2026-13", "en")).toBe("2026-13");
  });
});

describe("formatMoney", () => {
  it("rounds to whole units in both locales", () => {
    const en = formatMoney(215.88, "USD", "en");
    const de = formatMoney(215.88, "EUR", "de");
    expect(en).toContain("216");
    expect(en).not.toContain(".");
    expect(de).toContain("216");
    expect(de).not.toContain(",");
  });
});

describe("initialsOf", () => {
  it("uses the first two words", () => {
    expect(initialsOf("GitHub Student Developer Pack")).toBe("GS");
  });

  it("handles one word and punctuation", () => {
    expect(initialsOf("Spotify")).toBe("S");
    expect(initialsOf("1Password (Families)")).toBe("1F");
  });
});
