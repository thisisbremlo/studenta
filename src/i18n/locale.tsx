import { createContext, useContext, type ReactNode } from "react";
import { navigate, routePath, useLocation, type Locale } from "@/lib/router";

export type { Locale } from "@/lib/router";

const strings = {
  en: {
    skipToContent: "Skip to content",
    homeLink: "studenta.bremlo.uk — Home",
    navPrimary: "Primary",
    navOffers: "Offers",
    navCategories: "Categories",
    navPacks: "Study packs",
    navChecklist: "My list",
    heroTitle1: "Student offers,",
    heroTitle2: "checked one by one.",
    heroSubtitle:
      "What each one gives you, how your student status is checked, and what it is worth.",
    ringDragHint: "Drag the cards to turn them",
    searchPlaceholder: "Search offers",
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
    categoriesCount: "{count} categories",
    packsCount: "{count} study packs",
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
    checklistSubtitle: "Saved offers with their stated yearly value, stored only on this device.",
    checklistLocalOnly: "On this device only",
    checklistShare: "Share list",
    checklistShareText: "My saved student benefits on studenta.bremlo.uk",
    checklistSearchPlaceholder: "Search your list",
    checklistSortRecent: "Recently saved",
    checklistSortValue: "Highest value",
    checklistRemove: "Remove from list",
    checklistImported: "{count} offers imported from a shared list.",
    checklistImportedOne: "1 offer imported from a shared list.",
    checklistDismiss: "Dismiss",
    checklistShowing: "Showing {shown} of {total} offers",
    checklistEmptyStart: "Start with a pack",
    checklistEmpty: "Nothing saved yet",
    checklistEmptyHint:
      "Use the bookmark on any offer. It shows up here with its stated value.",
    checklistClear: "Clear list",
    checklistCopy: "Copy link",
    checklistCopied: "Link copied",
    checklistValuesNote:
      "Values are the providers' own figures. Check the current terms before you sign up.",
    checklistSave: "Add to my list",
    checklistSaved: "Saved",
    checklistBrowse: "Browse offers",
    cardLastChecked: "Checked: {date}",
    cardReport: "Report outdated info",
    reportFormTitle: "Report outdated info",
    reportFormIntro:
      "Tell me what changed for {offer}. The offer name and link are already in the message, so just add what is wrong.",
    dialogClose: "Close",
    cardBundleGithub: "GitHub Student Pack",
    barFrom: "from",
    barBy: "by",
    visitSite: "Visit website",
    offerDetails: "Offer details",
    factPrice: "Price",
    factProof: "Student check",
    factRegion: "Region",
    factChecked: "Checked",
    stripNote: "Open the list",
    footerNavBrowse: "Browse",
    footerNavInfo: "Studenta",
    footerNavProjects: "Other projects",
    footerNavLegal: "Legal",
    footerContact: "Contact",
    footerAllOffers: "All offers",
    footerPacks: "Study packs",
    footerChecklist: "My list",
    footerCategories: "Categories",
    footerVerification: "Student status",
    footerChangelog: "What changed",
    footerAi: "For AI agents",
    footerNote: "Offers subject to change. Verify on the provider's website.",
    notFoundTitle: "Page not found",
    notFoundText: "This address does not exist. The list has all current offers.",
    footerTagline:
      "Free and discounted student benefits — searchable and filterable, in English and German.",
    footerCopyright: "© {year} Benjamin Michael Bremer. All rights reserved.",
    toastSaved: "Saved to My list",
    toastSavedMany: "{count} offers added to My list",
    toastRemoved: "Removed from My list",
    toastCleared: "List cleared",
    toastUndo: "Undo",
    toastViewList: "View list",
    toastDismiss: "Dismiss",
    themeDark: "Dark mode",
    languageLabel: "Language",
    seoHomeTitle: "studenta.bremlo.uk — Free & Discounted Student Benefits",
    seoHomeDescription:
      "{count} curated student benefits: free and discounted software, streaming, banking, mobility, fitness and more. Filter by region, student check and stated value, in English and German.",
  },
  de: {
    skipToContent: "Zum Inhalt springen",
    homeLink: "studenta.bremlo.uk — Startseite",
    navPrimary: "Hauptnavigation",
    navOffers: "Angebote",
    navCategories: "Kategorien",
    navPacks: "Studien-Pakete",
    navChecklist: "Meine Liste",
    heroTitle1: "Studentenangebote,",
    heroTitle2: "einzeln nachgeprüft.",
    heroSubtitle:
      "Was du bekommst, wie dein Studienstatus geprüft wird und was es wert ist.",
    ringDragHint: "Ziehe die Karten, um sie zu drehen",
    searchPlaceholder: "Angebote suchen",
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
    categoriesCount: "{count} Kategorien",
    packsCount: "{count} Studien-Pakete",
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
    checklistSubtitle: "Gespeicherte Angebote mit angegebenem Jahreswert, nur auf diesem Gerät.",
    checklistLocalOnly: "Nur auf diesem Gerät",
    checklistShare: "Liste teilen",
    checklistShareText: "Meine gespeicherten Studenten-Vorteile auf studenta.bremlo.uk",
    checklistSearchPlaceholder: "Liste durchsuchen",
    checklistSortRecent: "Zuletzt gespeichert",
    checklistSortValue: "Höchster Wert",
    checklistRemove: "Aus der Liste entfernen",
    checklistImported: "{count} Angebote aus einer geteilten Liste übernommen.",
    checklistImportedOne: "1 Angebot aus einer geteilten Liste übernommen.",
    checklistDismiss: "Schließen",
    checklistShowing: "{shown} von {total} Angeboten",
    checklistEmptyStart: "Mit einem Paket starten",
    checklistEmpty: "Noch nichts gespeichert",
    checklistEmptyHint:
      "Tippe bei einem Angebot auf das Lesezeichen. Es erscheint hier mit seinem angegebenen Wert.",
    checklistClear: "Liste leeren",
    checklistCopy: "Link kopieren",
    checklistCopied: "Link kopiert",
    checklistValuesNote:
      "Die Werte stammen von den Anbietern. Prüfe die aktuellen Konditionen vor dem Abschluss.",
    checklistSave: "Zu meiner Liste",
    checklistSaved: "Gespeichert",
    checklistBrowse: "Angebote durchsuchen",
    cardLastChecked: "Geprüft: {date}",
    cardReport: "Veraltete Angabe melden",
    reportFormTitle: "Veraltete Angabe melden",
    reportFormIntro:
      "Sag mir, was sich bei {offer} geändert hat. Name und Link stehen bereits in der Nachricht — ergänze einfach, was nicht mehr stimmt.",
    dialogClose: "Schließen",
    cardBundleGithub: "GitHub Student Pack",
    barFrom: "aus",
    barBy: "nach",
    visitSite: "Website besuchen",
    offerDetails: "Angebotsdetails",
    factPrice: "Preis",
    factProof: "Nachweis",
    factRegion: "Region",
    factChecked: "Geprüft",
    stripNote: "Zur Liste",
    footerNavBrowse: "Entdecken",
    footerNavInfo: "Studenta",
    footerNavProjects: "Andere Projekte",
    footerNavLegal: "Rechtliches",
    footerContact: "Kontakt",
    footerAllOffers: "Alle Angebote",
    footerPacks: "Studien-Pakete",
    footerChecklist: "Meine Liste",
    footerCategories: "Kategorien",
    footerVerification: "Studentenstatus",
    footerChangelog: "Was sich geändert hat",
    footerAi: "Für KI-Agenten",
    footerNote: "Angebote können sich ändern. Bitte auf der Anbieter-Website prüfen.",
    notFoundTitle: "Seite nicht gefunden",
    notFoundText: "Diese Adresse gibt es nicht. In der Liste stehen alle aktuellen Angebote.",
    footerTagline:
      "Gratis- und Rabattangebote für Studierende — durchsuchbar und filterbar, auf Deutsch und Englisch.",
    footerCopyright: "© {year} Benjamin Michael Bremer. Alle Rechte vorbehalten.",
    toastSaved: "Zu „Meine Liste“ hinzugefügt",
    toastSavedMany: "{count} Angebote zu „Meine Liste“ hinzugefügt",
    toastRemoved: "Aus „Meine Liste“ entfernt",
    toastCleared: "Liste geleert",
    toastUndo: "Rückgängig",
    toastViewList: "Liste ansehen",
    toastDismiss: "Schließen",
    themeDark: "Dunkles Design",
    languageLabel: "Sprache",
    seoHomeTitle: "studenta.bremlo.uk — Gratis & vergünstigte Studenten-Vorteile",
    seoHomeDescription:
      "{count} geprüfte Studenten-Angebote: Software, Streaming, Banking, Mobilität, Fitness und mehr. Filter nach Region, Nachweis und angegebenem Wert, auf Deutsch und Englisch.",
  },
} as const;

export type StringKey = keyof (typeof strings)["en"];

export function translate(
  locale: Locale,
  key: StringKey,
  vars?: Record<string, string | number>,
): string {
  let text: string = strings[locale][key] ?? strings.en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/** Stored language choice; the first-visit script in index.html reads the same key. */
const LOCALE_KEY = "studenta:locale";

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const location = useLocation();

  const setLocale = (next: Locale) => {
    if (next === locale) return;
    // An explicit choice beats the browser language on the next visit.
    // Keep this key in sync with the first-visit script in index.html.
    try {
      window.localStorage.setItem(LOCALE_KEY, next);
    } catch {
      // Private mode: the choice still applies to this page view.
    }
    const target = routePath(location.route, next);
    navigate(`${target}${location.search}`);
  };

  const t = (key: StringKey, vars?: Record<string, string | number>) =>
    translate(locale, key, vars);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
