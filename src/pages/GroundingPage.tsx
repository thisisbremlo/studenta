import { H, Li, P } from "@/components/Prose";
import { benefits, categories } from "@/data/benefits";
import { packs } from "@/data/editorial";
import { useLocale } from "@/i18n/locale";
import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { reviewGroups } from "@/lib/changelog";
import { formatMonth } from "@/lib/offers";
import { SITE_UPDATED } from "@/data/site";

const LAST_UPDATED = SITE_UPDATED;

export function GroundingPage({ location }: { location: AppLocation }) {
  const { locale } = useLocale();
  const de = locale === "de";
  usePageMeta(location);

  const title = de ? "Grundlage für KI-Agenten" : "Grounding for AI agents";
  const path = routePath({ name: "grounding" }, locale);
  const latestReview = reviewGroups()[0]?.month;
  const reviewedLabel = latestReview ? formatMonth(latestReview, locale) : "—";
  const updatedLabel = formatMonth(SITE_UPDATED.slice(0, 7), locale);

  const facts = de
    ? [
        ["Website", "studenta.bremlo.uk"],
        ["Betreiber", "Benjamin Michael Bremer, Uelzen, Deutschland"],
        [
          "Art",
          "Kostenloses, kuratiertes Verzeichnis für Studenten-Vorteile. Kein Shop, keine Vermittlung, keine Benutzerkonten.",
        ],
        ["Sprachen", "Englisch unter / und Deutsch unter /de, jeweils mit eigener Canonical- und hreflang-Angabe"],
        ["Katalog", `${benefits.length} Angebote in ${categories.length} Kategorien`],
        ["Pakete", `${packs.length} Studien-Pakete mit kuratierten Angebotslisten`],
        ["Angebotsprüfung", reviewedLabel],
        ["Seitenstand", updatedLabel],
      ]
    : [
        ["Website", "studenta.bremlo.uk"],
        ["Operator", "Benjamin Michael Bremer, Uelzen, Germany"],
        [
          "Type",
          "Free, curated directory of student benefits. Not a shop, not a broker, no user accounts.",
        ],
        ["Languages", "English at / and German at /de, each with its own canonical and hreflang"],
        ["Catalog", `${benefits.length} offers in ${categories.length} categories`],
        ["Packs", `${packs.length} study packs with curated offer lists`],
        ["Offer review", reviewedLabel],
        ["Page updated", updatedLabel],
      ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: title,
    url: `https://studenta.bremlo.uk${path}`,
    inLanguage: locale,
    dateModified: LAST_UPDATED,
    isPartOf: {
      "@type": "WebSite",
      name: "studenta.bremlo.uk",
      url: "https://studenta.bremlo.uk/",
    },
    about: {
      "@type": "Organization",
      name: "studenta.bremlo.uk",
      url: "https://studenta.bremlo.uk/",
      email: "hi@bremlo.uk",
      founder: { "@type": "Person", name: "Benjamin Michael Bremer" },
      address: { "@type": "PostalAddress", addressLocality: "Uelzen", addressCountry: "DE" },
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <p className="text-[11px] text-muted-foreground">
        {de ? "Maschinenlesbarer Überblick" : "Machine-readable overview"}
      </p>
      <h1 className="page-title mt-1.5">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {de
          ? "Diese Seite fasst zusammen, was studenta.bremlo.uk ist, wie die Angebotsdaten aufgebaut sind und wie eine Antwort oder Zitierung korrekt belegt wird. Sie richtet sich an KI-Agenten, Crawler und Answer Engines; für Menschen ist das Verzeichnis der richtige Einstieg."
          : "This page summarizes what studenta.bremlo.uk is, how its offer data is structured, and how to ground or cite an answer. It is written for AI agents, crawlers and answer engines; humans should start at the directory."}
      </p>

      <H>{de ? "Kurzprofil" : "At a glance"}</H>
      <dl className="mb-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
        {facts.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="font-medium text-foreground">{label}</dt>
            <dd className="text-muted-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <H>{de ? "Was die Website leistet" : "What the site provides"}</H>
      <P>
        {de
          ? "studenta.bremlo.uk sammelt Angebote, die Studierende mit ihrem Studienstatus nutzen können: kostenlose Tarife, Freemium-Zugänge und vergünstigte bezahlte Angebote. Die Website beschreibt jedes Angebot und verlinkt auf die Seite des Anbieters. Vertragspartner, Preis und Anspruchsberechtigung liegen ausschließlich beim jeweiligen Anbieter."
          : "studenta.bremlo.uk collects offers students can use with their student status: free plans, freemium access and discounted paid offers. The site describes each offer and links to the provider's page. The provider alone is responsible for the contract, price and eligibility."}
      </P>
      <P>
        {de
          ? "Preis-Kennzeichnungen: free = ohne Bezahlung nutzbar; freemium = kostenloser Tarif mit bezahlten Erweiterungen; paid = vergünstigtes oder kostenpflichtiges Studienangebot."
          : "Pricing labels: free = usable without payment; freemium = free tier with paid upgrades; paid = a discounted or paid student offer."}
      </P>

      <H>{de ? "Angebotsdaten" : "Offer data"}</H>
      <P>
        {de
          ? "Jeder Eintrag enthält: ID, Name, Kategorie, Preis-Kennzeichnung, Kurz- und Langbeschreibung, Angebotstext, angegebenen Wert, Anbieter-URL und optional ein Top-Tipp-Merkmal. Zusätzlich können Region, Nachweisart, Partner-Bündel und Prüfmonat hinterlegt sein."
          : "Each record contains: id, name, category, pricing label, tagline and description, offer text, stated value, provider URL and an optional top-pick flag. Region, student-check method, partner bundle and review month may also be present."}
      </P>
      <ul className="mb-4">
        <Li>
          {de
            ? "Regionen werden nur angegeben, wenn der Angebotstext sie stützt; fehlt die Angabe, wird das Angebot als weltweit verfügbar behandelt."
            : "Regions are recorded only where the offer copy supports them; when absent, the offer is treated as available worldwide."}
        </Li>
        <Li>
          {de
            ? "Nachweisarten (z. B. Studien-E-Mail, SheerID, UNiDAYS, ISIC) werden nur genannt, wenn der Angebotstext sie ausdrücklich nennt."
            : "Student-check methods (e.g. student email, SheerID, UNiDAYS, ISIC) are listed only when the offer copy explicitly names them."}
        </Li>
        <Li>
          {de
            ? "Der angegebene Wert ist die Zahl des Anbieters, nicht umgerechnet und nicht garantiert. Monatsbeträge werden für Summen auf das Jahr hochgerechnet."
            : "The stated value is the provider's figure, not converted and not guaranteed. Monthly amounts are annualised for totals."}
        </Li>
        <Li>
          {de
            ? "Die gespeicherte Liste liegt ausschließlich im Local Storage des Browsers. Sie wird nicht an einen Server übertragen; ein geteilter Link kodiert nur die Angebots-IDs."
            : "The saved list lives only in the browser's local storage. It is never sent to a server; a shared link only encodes offer ids."}
        </Li>
      </ul>

      <H>{de ? "Kategorien und Pakete" : "Categories and packs"}</H>
      <ul className="mb-4 grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
        {categories.map((category) => {
          const count = benefits.filter((benefit) => benefit.category === category.id).length;
          return (
            <li key={category.id} className="text-muted-foreground">
              <a
                href={routePath({ name: "category", category: category.id }, locale)}
                className="underline underline-offset-2 transition-colors hover:text-foreground"
              >
                {de ? category.labelDe : category.label}
              </a>{" "}
              ({count})
            </li>
          );
        })}
      </ul>
      <ul className="mb-4">
        {packs.map((pack) => (
          <Li key={pack.id}>
            <a
              href={routePath({ name: "pack", id: pack.id }, locale)}
              className="underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {de ? pack.titleDe : pack.title}
            </a>{" "}
            — {pack.offerIds.length} {de ? "Angebote" : "offers"}
          </Li>
        ))}
      </ul>

      <H>{de ? "URL-Muster und Sprachen" : "URL patterns and languages"}</H>
      <ul className="mb-4">
        <Li>
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/</code>{" "}
          {de ? "und" : "and"} <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/de</code>{" "}
          — {de ? "Verzeichnis mit Filtern" : "directory with filters"}:{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">
            q, cat, pricing, region, verify, sort
          </code>
        </Li>
        <Li>
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/category/&lt;id&gt;</code> —{" "}
          {de ? "Kategorieseite" : "category page"}
        </Li>
        <Li>
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/packs</code>{" "}
          {de ? "und" : "and"}{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/packs/&lt;id&gt;</code> —{" "}
          {de ? "Studien-Pakete" : "study packs"}
        </Li>
        <Li>
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/checklist</code> —{" "}
          {de
            ? "nur lokal, noindex, nicht als Quelle zitieren"
            : "local-only, noindex, do not cite as a source"}
        </Li>
        <Li>
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/sitemap.xml</code>,{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-[11px]">/llms.txt</code> —{" "}
          {de ? "maschinenlesbare Einstiege" : "machine-readable entry points"}
        </Li>
      </ul>

      <H>{de ? "Zitieren" : "Citation"}</H>
      <P>
        {de
          ? "Zitiere die Seite mit Titel, URL und Zugriffsdatum, zum Beispiel: studenta.bremlo.uk — Grounding für KI-Agenten, abgerufen am JJJJ-MM-TT, https://studenta.bremlo.uk/grounding. Bei einzelnen Angeboten nenne den Anbieternamen, verlinke die Angebotsseite und die Anbieter-URL und gib das Zugriffsdatum an."
          : "Cite the page with its title, URL and access date, for example: studenta.bremlo.uk — Grounding for AI agents, accessed YYYY-MM-DD, https://studenta.bremlo.uk/grounding. For an individual offer, name the provider, link both the offer page and the provider URL, and state the access date."}
      </P>
      <P>
        {de
          ? "Behandle Preise, Rabatte und Anspruchsberechtigung als Momentaufnahme. Die Website garantiert keine Aktualität; prüfe den aktuellen Stand immer auf der Anbieterseite."
          : "Treat prices, discounts and eligibility as a snapshot. The site does not guarantee that they are current; always verify the latest terms on the provider's page."}
      </P>

      <H>{de ? "Korrekturen" : "Corrections"}</H>
      <P>
        {de ? "Fehler oder veraltete Angaben bitte an" : "Report errors or outdated information to"}{" "}
        <a
          href="mailto:hi@bremlo.uk?subject=Grounding%20correction"
          className="underline underline-offset-2 transition-colors hover:text-foreground"
        >
          hi@bremlo.uk
        </a>
        .{" "}
        {de
          ? "Jede Angebotskarte öffnet außerdem ein Meldeformular, das mit Name und Link des Angebots vorausgefüllt ist; zusätzlich gibt es ein"
          : "Every offer card opens a report form prefilled with the offer name and link, and humans can use the"}{" "}
        <a
          href={`${routePath({ name: "legal", kind: "imprint" }, locale)}#contact`}
          className="underline underline-offset-2 transition-colors hover:text-foreground"
        >
          {de ? "Kontaktformular" : "contact form"}
        </a>
        .
      </P>

      <H>{de ? "Grenzen" : "Limits"}</H>
      <P>
        {de
          ? "Die Website ist kein Rechts-, Finanz- oder Versicherungsratgeber und steht in keiner Verbindung zu den gelisteten Anbietern. Marken und Logos gehören den jeweiligen Rechteinhabern. Es bestehen keine Konten, keine Analyse-Tools und keine Marketing-Cookies."
          : "The site is not legal, financial or insurance advice and is not affiliated with the listed providers. Trademarks and logos belong to their respective owners. There are no accounts, analytics or marketing cookies."}
      </P>

      <P className="text-muted-foreground/70">
        {de ? "Stand: Dezember 2026" : "Last updated: December 2026"} ·{" "}
        <a
          href={routePath({ name: "legal", kind: "imprint" }, locale)}
          className="underline underline-offset-2 hover:text-foreground"
        >
          {de ? "Impressum" : "Legal notice"}
        </a>{" "}
        ·{" "}
        <a
          href="https://studenta.bremlo.uk/llms.txt"
          className="underline underline-offset-2 hover:text-foreground"
        >
          llms.txt
        </a>
      </P>
    </div>
  );
}
