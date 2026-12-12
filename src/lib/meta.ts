import { translate } from "@/i18n/locale";
import { OFFER_COUNT } from "@/data/counts";
import { categoryCopy, packs } from "@/data/editorial";
import type { AppLocation, Locale } from "@/lib/router";

export interface PageMeta {
  title: string;
  description: string;
  noindex?: boolean;
}

const SITE = "studenta.bremlo.uk";

function withSite(title: string): string {
  return `${title} — ${SITE}`;
}

export function legalHeading(kind: "imprint" | "privacy", locale: Locale): string {
  if (kind === "imprint") return locale === "de" ? "Impressum" : "Legal Notice";
  return locale === "de" ? "Datenschutzerklärung" : "Privacy Policy";
}

/** Single source of truth for the head tags of every route. */
export function pageMeta(location: AppLocation): PageMeta {
  const { locale, route } = location;
  const de = locale === "de";

  switch (route.name) {
    case "home":
      return {
        title: translate(locale, "seoHomeTitle"),
        description: translate(locale, "seoHomeDescription", { count: OFFER_COUNT }),
      };
    case "category": {
      const copy = categoryCopy[route.category];
      return {
        title: withSite(de ? copy.titleDe : copy.title),
        description: de ? copy.descriptionDe : copy.description,
      };
    }
    case "packs":
      return {
        title: withSite(translate(locale, "packsTitle")),
        description: translate(locale, "packsSubtitle"),
      };
    case "pack": {
      const pack = packs.find((entry) => entry.id === route.id);
      if (!pack) {
        return {
          title: withSite(translate(locale, "packsTitle")),
          description: translate(locale, "packsSubtitle"),
        };
      }
      return {
        title: withSite(de ? pack.titleDe : pack.title),
        description: de ? pack.descriptionDe : pack.description,
      };
    }
    case "checklist":
      return {
        title: withSite(translate(locale, "checklistTitle")),
        description: translate(locale, "checklistSubtitle"),
        noindex: true,
      };
    case "grounding":
      return {
        title: withSite(de ? "Grundlage für KI-Agenten" : "Grounding for AI agents"),
        description: de
          ? "Strukturierte Fakten über studenta.bremlo.uk für KI-Agenten und Answer Engines: Katalogumfang, Datenfelder, URL-Muster, Zitier- und Korrekturhinweise."
          : "Structured facts about studenta.bremlo.uk for AI agents and answer engines: catalog size, data fields, URL patterns, citation and correction guidance.",
      };
    case "verification":
      return {
        title: withSite(de ? "Studentenstatus nachweisen" : "How to prove you are a student"),
        description: de
          ? "Uni-Mail, SheerID, UNiDAYS, ISIC oder Studienausweis: was jede Prüfung verlangt, wie lange sie dauert und was meistens schiefgeht."
          : "University email, SheerID, UNiDAYS, ISIC or a student card: what each check asks for, how long it takes and what usually goes wrong.",
      };
    case "changelog":
      return {
        title: withSite(de ? "Was sich geändert hat" : "What changed"),
        description: de
          ? "Alle Angebote nach dem Monat ihrer letzten Prüfung, neueste zuerst. Ein Datum heißt geprüft, nicht neu hinzugefügt."
          : "Every offer sorted by the month it was last checked, newest first. A date means checked, not newly added.",
      };
    case "legal":
      if (route.kind === "imprint") {
        return {
          title: withSite(legalHeading("imprint", locale)),
          description: de
            ? "Impressum und Anbieterkennzeichnung von studenta.bremlo.uk — Benjamin Michael Bremer, Uelzen."
            : "Legal notice and provider identification of studenta.bremlo.uk — Benjamin Michael Bremer, Germany.",
        };
      }
      return {
        title: withSite(legalHeading("privacy", locale)),
        description: de
                      ? "Datenschutzerklärung von studenta.bremlo.uk: Hosting über Cloudflare, keine Marketing-Cookies, Reichweitenmessung ohne Cookies."
            : "Privacy policy of studenta.bremlo.uk: hosted on Cloudflare, no marketing cookies, cookie-free page counts.",
      };
    case "not-found":
      return {
        title: withSite(translate(locale, "notFoundTitle")),
        description: translate(locale, "notFoundText"),
        noindex: true,
      };
  }
}
