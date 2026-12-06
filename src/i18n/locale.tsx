import { createContext, useContext, useEffect, type ReactNode } from "react";
import { navigate, routePath, useLocation, type Locale } from "@/lib/router";

export type { Locale } from "@/lib/router";

const strings = {
  en: {
    skipToContent: "Skip to content",
    navPrimary: "Primary",
    navOffers: "Offers",
    navCategories: "Categories",
    navPacks: "Study packs",
    navChecklist: "My list",
    heroTitle1: "Student benefits,",
    heroTitle2: "all in one place.",
    heroSubtitle: "Free and discounted tools you can claim with your student email.",
    searchPlaceholder: "Search offers...",
    searchLabel: "Search offers",
    filterCategory: "Category",
    filterPricing: "Pricing",
    filterRegion: "Region",
    filterVerification: "Student check",
    filterSort: "Sort",
    categoryAll: "All categories",
    pricingAll: "All pricing",
    pricingFree: "Free",
    pricingFreemium: "Freemium",
    pricingPaid: "Paid",
    regionAll: "All regions",
    regionDE: "Germany",
    regionEU: "Europe",
    regionUS: "United States",
    regionGlobal: "Worldwide",
    verificationAll: "All checks",
    verificationStudentEmail: "Student email",
    verificationSheerid: "SheerID",
    verificationUnidays: "UNiDAYS",
    verificationIsic: "ISIC",
    verificationStudentId: "Student ID",
    verificationInstitution: "University issued",
    verificationNone: "No check",
    sortDefault: "Recommended",
    sortSavings: "Largest stated value",
    sortName: "A–Z",
    resultsCount: "{count} offers",
    resultsCountOne: "1 offer",
    noResults: "No offers found",
    noResultsHint: "Try a different search or filter.",
    clearFilters: "Reset filters",
    statOffers: "Offers",
    statCategories: "Categories",
    statFree: "Free",
    statTopPicks: "Top Picks",
    statBrowse: "Browse offers",
    topPick: "Top Pick",
    browseCategoriesTitle: "Browse by category",
    browseCategoriesSubtitle: "Seventeen categories of checked offers, from development to culture.",
    packsTitle: "Study packs",
    packsSubtitle: "Hand-picked offer lists for your field, from first semester to lab week.",
    packsAll: "All packs",
    packOfferCount: "{count} offers",
    packAddAll: "Add all to my list",
    packAddedAll: "All saved",
    packBack: "All packs",
    packAudienceLabel: "For",
    categoryBack: "All offers",
    categoryTips: "What to know",
    categoryOtherTitle: "Other categories",
    checklistTitle: "My list",
    checklistSubtitle: "Saved offers with their stated yearly value — stored only on this device.",
    checklistEmpty: "Nothing saved yet",
    checklistEmptyHint: "Use the bookmark on any offer card to add it here.",
    checklistClear: "Clear list",
    checklistCopy: "Copy link",
    checklistCopied: "Link copied",
    checklistStated: "Stated value",
    checklistNoStated: "No stated yearly value for these offers.",
    checklistDisclaimer:
      "Sum of the amounts the providers state, in their own currency. Monthly figures are annualised; amounts are not converted and not guaranteed.",
    checklistSave: "Add to my list",
    checklistSaved: "Saved",
    checklistBrowse: "Browse offers",
    checklistPacks: "View study packs",
    cardDetails: "How to claim",
    cardLastChecked: "Checked: {date}",
    cardReport: "Report outdated info",
    cardBundleGithub: "GitHub Student Pack",
    claimStepOpen: "Open the provider page and choose the student option.",
    claimStepStudentEmail: "Sign up with your university email address.",
    claimStepSheerid: "Verify your status through SheerID.",
    claimStepUnidays: "Verify your status through UNiDAYS.",
    claimStepIsic: "Your ISIC card is the proof of status.",
    claimStepStudentId: "Show your student ID on site.",
    claimStepInstitution: "Access is issued through your university.",
    claimStepNone: "No student check needed — just sign up.",
    claimStepUnknown: "Check the provider page for how status is verified.",
    claimStepConfirm: "Confirm the current price and terms on the provider page.",
    footerNavBrowse: "Browse",
    footerNavProjects: "Projects",
    footerNavLegal: "Legal",
    footerAllOffers: "All offers",
    footerPacks: "Study packs",
    footerChecklist: "My list",
    footerCategories: "Categories",
    footerNote: "Offers subject to change. Verify on the provider's website.",
    footerTagline:
      "Free and discounted student benefits — searchable and filterable, in English and German.",
    footerCopyright: "© {year} Benjamin Michael Bremer. All rights reserved.",
    toggleTheme: "Toggle theme",
    languageLabel: "Language",
    seoHomeTitle: "studenta.bremlo.uk — Free & Discounted Student Benefits",
    seoHomeDescription:
      "181 curated student benefits: free and discounted software, streaming, banking, mobility, fitness and more. Filter by region, student check and stated value, in English and German.",
  },
  de: {
    skipToContent: "Zum Inhalt springen",
    navPrimary: "Hauptnavigation",
    navOffers: "Angebote",
    navCategories: "Kategorien",
    navPacks: "Studien-Pakete",
    navChecklist: "Meine Liste",
    heroTitle1: "Studenten-Vorteile,",
    heroTitle2: "alle an einem Ort.",
    heroSubtitle: "Gratis- und Rabatt-Tools, die du mit deiner Studien-E-Mail bekommst.",
    searchPlaceholder: "Angebote suchen...",
    searchLabel: "Angebote durchsuchen",
    filterCategory: "Kategorie",
    filterPricing: "Preis",
    filterRegion: "Region",
    filterVerification: "Nachweis",
    filterSort: "Sortierung",
    categoryAll: "Alle Kategorien",
    pricingAll: "Alle Preise",
    pricingFree: "Kostenlos",
    pricingFreemium: "Freemium",
    pricingPaid: "Kostenpflichtig",
    regionAll: "Alle Regionen",
    regionDE: "Deutschland",
    regionEU: "Europa",
    regionUS: "USA",
    regionGlobal: "Weltweit",
    verificationAll: "Alle Nachweise",
    verificationStudentEmail: "Studien-E-Mail",
    verificationSheerid: "SheerID",
    verificationUnidays: "UNiDAYS",
    verificationIsic: "ISIC",
    verificationStudentId: "Studierendenausweis",
    verificationInstitution: "Über die Hochschule",
    verificationNone: "Ohne Nachweis",
    sortDefault: "Empfohlen",
    sortSavings: "Höchster angegebener Wert",
    sortName: "A–Z",
    resultsCount: "{count} Angebote",
    resultsCountOne: "1 Angebot",
    noResults: "Keine Angebote gefunden",
    noResultsHint: "Versuche eine andere Suche oder einen anderen Filter.",
    clearFilters: "Filter zurücksetzen",
    statOffers: "Angebote",
    statCategories: "Kategorien",
    statFree: "Kostenlos",
    statTopPicks: "Top-Tipps",
    statBrowse: "Angebote ansehen",
    topPick: "Top-Tipp",
    browseCategoriesTitle: "Nach Kategorie stöbern",
    browseCategoriesSubtitle: "Siebzehn Kategorien geprüfter Angebote, von Entwicklung bis Kultur.",
    packsTitle: "Studien-Pakete",
    packsSubtitle: "Handverlesene Angebotslisten für dein Fach, vom ersten Semester bis zur Laborwoche.",
    packsAll: "Alle Pakete",
    packOfferCount: "{count} Angebote",
    packAddAll: "Alle zu meiner Liste",
    packAddedAll: "Alle gespeichert",
    packBack: "Alle Pakete",
    packAudienceLabel: "Für",
    categoryBack: "Alle Angebote",
    categoryTips: "Worauf du achten solltest",
    categoryOtherTitle: "Weitere Kategorien",
    checklistTitle: "Meine Liste",
    checklistSubtitle: "Gespeicherte Angebote mit angegebenem Jahreswert — nur auf diesem Gerät.",
    checklistEmpty: "Noch nichts gespeichert",
    checklistEmptyHint: "Nutze das Lesezeichen auf einer Angebotskarte, um sie hier abzulegen.",
    checklistClear: "Liste leeren",
    checklistCopy: "Link kopieren",
    checklistCopied: "Link kopiert",
    checklistStated: "Angegebener Wert",
    checklistNoStated: "Für diese Angebote ist kein Jahreswert angegeben.",
    checklistDisclaimer:
      "Summe der von den Anbietern genannten Beträge in ihrer jeweiligen Währung. Monatsbeträge sind auf das Jahr hochgerechnet; nicht umgerechnet und nicht garantiert.",
    checklistSave: "Zu meiner Liste",
    checklistSaved: "Gespeichert",
    checklistBrowse: "Angebote durchsuchen",
    checklistPacks: "Studien-Pakete ansehen",
    cardDetails: "So bekommst du es",
    cardLastChecked: "Geprüft: {date}",
    cardReport: "Veraltete Angabe melden",
    cardBundleGithub: "GitHub Student Pack",
    claimStepOpen: "Öffne die Anbieterseite und wähle die Studien-Option.",
    claimStepStudentEmail: "Registriere dich mit deiner Hochschul-E-Mail-Adresse.",
    claimStepSheerid: "Bestätige deinen Status über SheerID.",
    claimStepUnidays: "Bestätige deinen Status über UNiDAYS.",
    claimStepIsic: "Deine ISIC-Karte ist der Nachweis.",
    claimStepStudentId: "Zeig deinen Studierendenausweis vor Ort.",
    claimStepInstitution: "Der Zugang läuft über deine Hochschule.",
    claimStepNone: "Kein Studierendennachweis nötig — einfach registrieren.",
    claimStepUnknown: "Prüfe auf der Anbieterseite, wie der Status nachgewiesen wird.",
    claimStepConfirm: "Prüfe Preis und Bedingungen vor dem Abschluss auf der Anbieterseite.",
    footerNavBrowse: "Entdecken",
    footerNavProjects: "Projekte",
    footerNavLegal: "Rechtliches",
    footerAllOffers: "Alle Angebote",
    footerPacks: "Studien-Pakete",
    footerChecklist: "Meine Liste",
    footerCategories: "Kategorien",
    footerNote: "Angebote können sich ändern. Bitte auf der Anbieter-Website prüfen.",
    footerTagline:
      "Gratis- und Rabattangebote für Studierende — durchsuchbar und filterbar, auf Deutsch und Englisch.",
    footerCopyright: "© {year} Benjamin Michael Bremer. Alle Rechte vorbehalten.",
    toggleTheme: "Design wechseln",
    languageLabel: "Sprache",
    seoHomeTitle: "studenta.bremlo.uk — Gratis & vergünstigte Studenten-Vorteile",
    seoHomeDescription:
      "181 geprüfte Studenten-Angebote: Software, Streaming, Banking, Mobilität, Fitness und mehr. Filter nach Region, Nachweis und angegebenem Wert, auf Deutsch und Englisch.",
  },
} as const;

export type StringKey = keyof (typeof strings)["en"];

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const location = useLocation();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (next: Locale) => {
    if (next === locale) return;
    const target = routePath(location.route, next);
    navigate(`${target}${location.search}`);
  };

  const t = (key: StringKey, vars?: Record<string, string | number>) => {
    let text: string = strings[locale][key] ?? strings.en[key];
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.split(`{${name}}`).join(String(value));
      }
    }
    return text;
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
