import type { Category } from "./benefits";

export interface CategoryCopy {
  title: string;
  titleDe: string;
  description: string;
  descriptionDe: string;
  tips: string[];
  tipsDe: string[];
}

/**
 * Landing-page copy for each category. Deliberately factual: no prices or
 * eligibility claims beyond what the offer data itself states.
 */
export const categoryCopy: Record<Category, CategoryCopy> = {
  development: {
    title: "Student development tools",
    titleDe: "Entwickler-Tools für Studierende",
    description:
      "IDEs, editors, API tools and CI services that offer free or discounted plans to students. Many run through GitHub Education or a yearly academic licence that has to be renewed.",
    descriptionDe:
      "IDEs, Editoren, API-Tools und CI-Dienste mit kostenlosen oder vergünstigten Tarifen für Studierende. Viele laufen über GitHub Education oder eine akademische Jahreslizenz, die verlängert werden muss.",
    tips: [
      "Check whether the licence renews yearly or runs until graduation.",
      "Compare the student plan with the free tier before you commit.",
      "Keep your GitHub Education verification current for bundled offers.",
    ],
    tipsDe: [
      "Prüfe, ob die Lizenz jährlich verlängert werden muss oder bis zum Abschluss gilt.",
      "Vergleiche den Studententarif mit dem kostenlosen Tarif, bevor du dich festlegst.",
      "Halte deine GitHub-Education-Verifizierung aktuell für gebündelte Angebote.",
    ],
  },
  ai: {
    title: "AI tools for students",
    titleDe: "KI-Tools für Studierende",
    description:
      "Assistants, research helpers and study tools with free tiers or temporary student promotions. Availability and pricing differ by country and change more often than most offers on this site.",
    descriptionDe:
      "Assistenten, Recherchehilfen und Lern-Tools mit kostenlosen Tarifen oder zeitlich begrenzten Studentenaktionen. Verfügbarkeit und Preise unterscheiden sich je nach Land und ändern sich häufiger als bei den meisten anderen Angeboten.",
    tips: [
      "Re-check the current student terms before counting on a discount.",
      "Free tiers usually have message or usage limits per month.",
      "Do not paste confidential thesis or patient data into chat tools.",
    ],
    tipsDe: [
      "Prüfe die aktuellen Studentenkonditionen, bevor du fest mit einem Rabatt rechnest.",
      "Kostenlose Tarife haben meist monatliche Nutzungs- oder Nachrichtenlimits.",
      "Gib keine vertraulichen Thesis- oder Patientendaten in Chat-Tools ein.",
    ],
  },
  security: {
    title: "Security tools for students",
    titleDe: "Security-Tools für Studierende",
    description:
      "Password managers, practice labs and application security services with student or education plans. Lab platforms often sell subscriptions, while password managers usually offer a free year.",
    descriptionDe:
      "Passwortmanager, Übungslabore und Application-Security-Dienste mit Studenten- oder Education-Tarifen. Lab-Plattformen verkaufen meist Abos, während Passwortmanager häufig ein kostenloses Jahr anbieten.",
    tips: [
      "Use a password manager before you reuse any student login.",
      "Academic licences usually exclude commercial client work.",
      "Check whether a lab subscription auto-renews after the student period.",
    ],
    tipsDe: [
      "Nutze einen Passwortmanager, bevor du Studenten-Logins wiederverwendest.",
      "Akademische Lizenzen gelten meist nicht für kommerzielle Kundenarbeit.",
      "Prüfe, ob sich ein Labor-Abo nach der Studentenzeit automatisch verlängert.",
    ],
  },
  productivity: {
    title: "Productivity apps for studying",
    titleDe: "Produktivitäts-Apps fürs Studium",
    description:
      "Note-taking, reference management, writing and planning tools with education plans. Most require an institutional email address and renew on a fixed cycle.",
    descriptionDe:
      "Notizen, Literaturverwaltung, Schreib- und Planungstools mit Education-Tarifen. Die meisten verlangen eine Hochschul-E-Mail-Adresse und verlängern sich in einem festen Rhythmus.",
    tips: [
      "Check storage and export options before you move your notes in.",
      "Reference managers should support the citation style your chair requires.",
      "Education plans often end when you stop enrolling, so keep backups.",
    ],
    tipsDe: [
      "Prüfe Speicherplatz und Exportoptionen, bevor du deine Notizen überträgst.",
      "Literaturverwaltung sollte den Zitierstil deines Lehrstuhls unterstützen.",
      "Education-Tarife enden oft mit der Einschreibung, also sichere Backups.",
    ],
  },
  design: {
    title: "Design software for students",
    titleDe: "Design-Software für Studierende",
    description:
      "Creative suites, 3D tools, prototyping apps and asset libraries with free or reduced education licences. Terms range from a single free year to a licence that lasts while you study.",
    descriptionDe:
      "Kreativ-Suiten, 3D-Tools, Prototyping-Apps und Asset-Bibliotheken mit kostenlosen oder reduzierten Education-Lizenzen. Die Laufzeiten reichen von einem kostenlosen Jahr bis zu einer Lizenz für die gesamte Studienzeit.",
    tips: [
      "Check whether education licences allow paid freelance projects.",
      "Compare cloud storage limits across suites before exporting.",
      "Keep project files in open formats so you can switch tools later.",
    ],
    tipsDe: [
      "Prüfe, ob Education-Lizenzen bezahlte Freelance-Projekte erlauben.",
      "Vergleiche die Cloud-Speicherlimits der Suiten, bevor du exportierst.",
      "Halte Projektdateien in offenen Formaten, um später das Tool wechseln zu können.",
    ],
  },
  entertainment: {
    title: "Student streaming and entertainment deals",
    titleDe: "Streaming- und Entertainment-Angebote für Studierende",
    description:
      "Music, video and audiobook subscriptions with student pricing or bundled extras. Some providers have no student discount at all and are listed here so you can see that clearly.",
    descriptionDe:
      "Musik-, Video- und Hörbuch-Abos mit Studentenpreisen oder gebündelten Extras. Manche Anbieter haben gar keinen Studentenrabatt und stehen hier, damit du das klar erkennst.",
    tips: [
      "Verification usually runs through SheerID, UNiDAYS or your student email.",
      "Most student rates are limited to a fixed number of years.",
      "Check the catalogue for your country before subscribing.",
    ],
    tipsDe: [
      "Die Verifizierung läuft meist über SheerID, UNiDAYS oder deine Studien-E-Mail.",
      "Die meisten Studentenpreise gelten nur für eine begrenzte Zahl an Jahren.",
      "Prüfe den Katalog für dein Land, bevor du abonnierst.",
    ],
  },
  cloud: {
    title: "Cloud credits and hosting for students",
    titleDe: "Cloud-Guthaben und Hosting für Studierende",
    description:
      "Hosting, databases, monitoring and developer platforms with student credits or free tiers. Credits are usually time-limited and expire whether you use them or not.",
    descriptionDe:
      "Hosting, Datenbanken, Monitoring und Entwicklerplattformen mit Studenten-Guthaben oder kostenlosen Tarifen. Guthaben sind meist zeitlich begrenzt und verfallen unabhängig davon, ob du sie nutzt.",
    tips: [
      "Set a budget alert before you create your first paid resource.",
      "Check which services the student tier excludes.",
      "Write down expiry dates for credits you plan to rely on.",
    ],
    tipsDe: [
      "Richte eine Budget-Warnung ein, bevor du die erste kostenpflichtige Ressource anlegst.",
      "Prüfe, welche Dienste der Studententarif nicht enthält.",
      "Notiere Ablaufdaten für Guthaben, auf die du dich verlassen willst.",
    ],
  },
  learning: {
    title: "Learning platforms and study apps",
    titleDe: "Lernplattformen und Study-Apps",
    description:
      "Course platforms, flashcard apps, libraries and exam prep services, mostly with free access to core content. Certificates, offline features and premium libraries are often the paid part.",
    descriptionDe:
      "Kursplattformen, Karteikarten-Apps, Bibliotheken und Prüfungsvorbereitung, meist mit kostenlosem Zugang zu den Kerninhalten. Zertifikate, Offline-Funktionen und Premium-Bibliotheken kosten häufig extra.",
    tips: [
      "Check your university library before paying for journal access.",
      "Auditing a course is often free while the certificate is not.",
      "Look at the renewal price, not only the discounted first period.",
    ],
    tipsDe: [
      "Prüfe die Hochschulbibliothek, bevor du für Zeitschriftenzugang zahlst.",
      "Kurse lassen sich oft kostenlos auditieren, während das Zertifikat kostet.",
      "Achte auf den Verlängerungspreis, nicht nur auf den ersten Rabattzeitraum.",
    ],
  },
  shopping: {
    title: "Student shopping discounts",
    titleDe: "Shopping-Rabatte für Studierende",
    description:
      "Fashion, furniture, electronics and department stores with student codes or education pricing. Codes usually come through UNiDAYS or Student Beans and often exclude sale items.",
    descriptionDe:
      "Mode, Möbel, Elektronik und Kaufhäuser mit Studenten-Codes oder Bildungspreisen. Die Codes laufen meist über UNiDAYS oder Student Beans und gelten oft nicht für reduzierte Artikel.",
    tips: [
      "Read the exclusions: many codes do not stack with sale prices.",
      "Verify the code in the country store you are actually ordering from.",
      "Check the return policy before using a one-time discount.",
    ],
    tipsDe: [
      "Lies die Ausschlüsse: Viele Codes gelten nicht zusätzlich zu Sale-Preisen.",
      "Prüfe den Code in dem Länder-Shop, in dem du wirklich bestellst.",
      "Prüfe das Rückgaberecht, bevor du einen einmaligen Rabatt nutzt.",
    ],
  },
  travel: {
    title: "Student travel discounts",
    titleDe: "Reise-Rabatte für Studierende",
    description:
      "Train, flight, hotel and hostel offers for students, some priced through an ISIC card. Savings vary by route and date, so compare against regular saver fares.",
    descriptionDe:
      "Zug-, Flug-, Hotel- und Hostel-Angebote für Studierende, teils über eine ISIC-Karte. Die Ersparnis hängt von Strecke und Datum ab, also vergleiche mit regulären Sparpreisen.",
    tips: [
      "Compare the student fare with a regular saver fare first.",
      "Some fares require an ISIC card, not just your student ID.",
      "Check baggage and cancellation rules before booking.",
    ],
    tipsDe: [
      "Vergleiche den Studententarif zuerst mit einem regulären Sparpreis.",
      "Manche Tarife verlangen eine ISIC-Karte, nicht nur deinen Studierendenausweis.",
      "Prüfe Gepäck- und Stornoregeln, bevor du buchst.",
    ],
  },
  food: {
    title: "Student food delivery deals",
    titleDe: "Essens-Rabatte für Studierende",
    description:
      "Delivery platforms and restaurant chains with student codes, usually as one-time order discounts. Availability depends on the city and the partner list.",
    descriptionDe:
      "Lieferplattformen und Restaurantketten mit Studenten-Codes, meist als einmalige Bestellrabatte. Die Verfügbarkeit hängt von Stadt und Partnerliste ab.",
    tips: [
      "Check the minimum order value before counting on the discount.",
      "One-time codes are usually tied to a new or verified account.",
      "Compare delivery and service fees across platforms.",
    ],
    tipsDe: [
      "Prüfe den Mindestbestellwert, bevor du mit dem Rabatt rechnest.",
      "Einmal-Codes sind meist an ein neues oder verifiziertes Konto gebunden.",
      "Vergleiche Liefer- und Servicegebühren zwischen den Plattformen.",
    ],
  },
  finance: {
    title: "Student bank accounts in Germany",
    titleDe: "Studentenkonten in Deutschland",
    description:
      "Current accounts and credit cards with free or reduced fees for enrolled students. The free period usually ends at a fixed age or semester, after which standard fees apply.",
    descriptionDe:
      "Girokonten und Kreditkarten mit kostenlosen oder reduzierten Gebühren für eingeschriebene Studierende. Die kostenlose Phase endet meist mit einem festen Alter oder Semester, danach gelten Standardgebühren.",
    tips: [
      "Ask when the free student phase ends and what it costs afterwards.",
      "Bring your enrolment certificate and ID to the branch appointment.",
      "Compare card and cash withdrawal fees, not just the monthly fee.",
    ],
    tipsDe: [
      "Frage, wann die kostenlose Studentenphase endet und was danach kostet.",
      "Bring zur Filialeröffnung Studienbescheinigung und Ausweis mit.",
      "Vergleiche Karten- und Abhebegebühren, nicht nur die Monatsgebühr.",
    ],
  },
  mobility: {
    title: "Student mobility and transport",
    titleDe: "Mobilität und Verkehr für Studierende",
    description:
      "Rail cards, car sharing, rental cars and student identity cards with reduced rates. A semester ticket from your university is often cheaper than a separate rail discount card.",
    descriptionDe:
      "BahnCards, Carsharing, Mietwagen und Studierendenausweise mit reduzierten Tarifen. Ein Semesterticket deiner Hochschule ist oft günstiger als eine separate Bahn-Rabattkarte.",
    tips: [
      "Compare a BahnCard with your semester ticket coverage first.",
      "Rental companies often have minimum age rules for student rates.",
      "Keep proof of enrolment with you when travelling on a discount.",
    ],
    tipsDe: [
      "Vergleiche eine BahnCard zuerst mit der Abdeckung deines Semestertickets.",
      "Mietwagenfirmen haben für Studententarife oft Mindestaltersregeln.",
      "Führe unterwegs einen Studiennachweis mit, wenn du mit Rabatt reist.",
    ],
  },
  insurance: {
    title: "Student insurance in Germany",
    titleDe: "Versicherungen für Studierende",
    description:
      "Statutory health insurance options and personal liability cover for students in Germany. Family coverage and the student rate depend on age, enrolment and prior income.",
    descriptionDe:
      "Gesetzliche Krankenversicherung und private Haftpflicht für Studierende in Deutschland. Familienversicherung und Studententarif hängen von Alter, Einschreibung und bisherigem Einkommen ab.",
    tips: [
      "Check family coverage first: it is free until age 25 in many cases.",
      "Have your enrolment certificate ready when you apply.",
      "Compare the deductible, not only the monthly premium.",
    ],
    tipsDe: [
      "Prüfe zuerst die Familienversicherung: Sie ist oft bis 25 kostenlos.",
      "Halte deine Studienbescheinigung beim Antrag bereit.",
      "Vergleiche die Selbstbeteiligung, nicht nur den Monatsbeitrag.",
    ],
  },
  fitness: {
    title: "Student gym and fitness offers",
    titleDe: "Fitness-Angebote für Studierende",
    description:
      "University sports programmes, gym chains and fitness apps with student rates. Campus sport is usually the cheapest option, while gym discounts often run through UNiDAYS.",
    descriptionDe:
      "Hochschulsport, Fitnessketten und Fitness-Apps mit Studententarifen. Der Hochschulsport ist meist die günstigste Option, während Fitnessstudio-Rabatte oft über UNiDAYS laufen.",
    tips: [
      "Check the Hochschulsport programme before signing a gym contract.",
      "Look at the contract term and cancellation period.",
      "Some student rates require verification every semester.",
    ],
    tipsDe: [
      "Prüfe das Hochschulsport-Programm, bevor du einen Studiovertrag unterschreibst.",
      "Achte auf Vertragslaufzeit und Kündigungsfrist.",
      "Manche Studententarife müssen jedes Semester neu verifiziert werden.",
    ],
  },
  culture: {
    title: "Student culture and museum tickets",
    titleDe: "Kultur- und Museumstickets für Studierende",
    description:
      "Museums, theatres, cinemas and concert halls with student or last-minute tickets. Most accept a student ID at the door, though some require booking in advance.",
    descriptionDe:
      "Museen, Theater, Kinos und Konzerthäuser mit Studenten- oder Last-Minute-Tickets. Die meisten akzeptieren den Studierendenausweis an der Kasse, manche verlangen eine Vorabreservierung.",
    tips: [
      "Carry your student ID and enrolment proof to the venue.",
      "Ask about standby or last-minute tickets at theatres and concerts.",
      "Check opening days: many museums close on Mondays.",
    ],
    tipsDe: [
      "Nimm Studierendenausweis und Immatrikulationsnachweis mit.",
      "Frage bei Theatern und Konzerten nach Rest- oder Last-Minute-Karten.",
      "Prüfe die Öffnungstage: Viele Museen haben montags geschlossen.",
    ],
  },
  hardware: {
    title: "Student hardware discounts",
    titleDe: "Hardware-Rabatte für Studierende",
    description:
      "Laptops, tablets, accessories and extended warranties sold at education prices. Discounts are usually smaller than software offers and vary by model and promo season.",
    descriptionDe:
      "Laptops, Tablets, Zubehör und Garantieverlängerungen zu Bildungspreisen. Die Rabatte sind meist kleiner als bei Software und hängen von Modell und Aktionszeitraum ab.",
    tips: [
      "Compare education pricing with refurbished or sale prices.",
      "Check whether the warranty discount is worth it for your model.",
      "Buy through the official education store to keep the warranty valid.",
    ],
    tipsDe: [
      "Vergleiche Bildungspreise mit generalüberholten oder reduzierten Geräten.",
      "Prüfe, ob sich der Garantie-Rabatt für dein Modell lohnt.",
      "Kaufe im offiziellen Bildungsshop, damit die Garantie gültig bleibt.",
    ],
  },
};

export interface Pack {
  id: string;
  title: string;
  titleDe: string;
  description: string;
  descriptionDe: string;
  audience: string;
  audienceDe: string;
  offerIds: string[];
}

/**
 * Curated starting points by field of study. Every id must exist in
 * `benefits.ts`; the checklist page uses these to add a whole pack at once.
 */
export const packs: Pack[] = [
  {
    id: "engineering",
    title: "Engineering and computer science starter pack",
    titleDe: "Starterpaket für Ingenieurwesen und Informatik",
    description:
      "IDEs, CAD licences, cloud credits and CI minutes for building and shipping coursework projects. Start with the licence bundles, then add hosting and testing.",
    descriptionDe:
      "IDEs, CAD-Lizenzen, Cloud-Guthaben und CI-Minuten für Studien- und Bauprojekte. Starte mit den Lizenzpaketen und ergänze dann Hosting und Testing.",
    audience: "For computer science, electrical and mechanical engineering students.",
    audienceDe: "Für Studierende der Informatik, Elektrotechnik und des Maschinenbaus.",
    offerIds: [
      "github",
      "jetbrains",
      "copilot",
      "autodesk",
      "figma",
      "notion",
      "microsoft365",
      "azure",
      "digitalocean",
      "browserstack",
      "travisci",
      "blender",
    ],
  },
  {
    id: "medicine",
    title: "Medicine and health sciences starter pack",
    titleDe: "Starterpaket für Medizin und Gesundheitswissenschaften",
    description:
      "Flashcards, reference management, anatomy-ready 3D tools and literature access for exam phases and the first papers. Pair spaced repetition with a citation manager early.",
    descriptionDe:
      "Karteikarten, Literaturverwaltung, 3D-Tools und Literaturzugang für Prüfungsphasen und die ersten Arbeiten. Kombiniere Spaced Repetition früh mit einer Literaturverwaltung.",
    audience: "For medicine, dentistry, pharmacy and health science students.",
    audienceDe: "Für Studierende der Medizin, Zahnmedizin, Pharmazie und Gesundheitswissenschaften.",
    offerIds: [
      "studysmarter",
      "anki",
      "quizlet",
      "zotero",
      "mendeley",
      "citavi",
      "notion",
      "microsoft365",
      "khanacademy",
      "coursera",
      "edx",
      "jstor",
      "notebooklm",
      "socratic",
    ],
  },
  {
    id: "law",
    title: "Law student starter pack",
    titleDe: "Starterpaket für Jura-Studierende",
    description:
      "Literature databases, citation tools, writing aids and case-prep apps for long reading semesters. Check whether your institute already licenses a database before paying.",
    descriptionDe:
      "Literaturdatenbanken, Zitierwerkzeuge, Schreibhilfen und Lern-Apps für lange Lesesemester. Prüfe vor dem Kauf, ob dein Institut eine Datenbank bereits lizenziert.",
    audience: "For law students preparing for exams and seminar papers.",
    audienceDe: "Für Jura-Studierende in der Prüfungsvorbereitung und bei Seminararbeiten.",
    offerIds: [
      "jstor",
      "zotero",
      "citavi",
      "mendeley",
      "notion",
      "microsoft365",
      "grammarly",
      "studysmarter",
      "quizlet",
      "anki",
      "coursera",
      "edx",
    ],
  },
  {
    id: "business",
    title: "Business and economics starter pack",
    titleDe: "Starterpaket für Wirtschaftswissenschaften",
    description:
      "Spreadsheets, whiteboards, project tools and news access for group work, case studies and pitch decks. Set up shared workspaces before the first group project starts.",
    descriptionDe:
      "Tabellen, Whiteboards, Projekt-Tools und Nachrichtenzugang für Gruppenarbeit, Fallstudien und Pitches. Richte gemeinsame Workspaces ein, bevor das erste Gruppenprojekt startet.",
    audience: "For business, economics and management students.",
    audienceDe: "Für Studierende der BWL, VWL und des Managements.",
    offerIds: [
      "microsoft365",
      "notion",
      "airtable",
      "clickup",
      "loom",
      "miro",
      "grammarly",
      "coursera",
      "edx",
      "nytimes",
      "blinkist",
      "simpleanalytics",
    ],
  },
  {
    id: "design",
    title: "Design and creative media starter pack",
    titleDe: "Starterpaket für Design und Medien",
    description:
      "Creative suites, prototyping, 3D and icon libraries for coursework and portfolio pieces. Confirm the licence allows client work before you take on paid projects.",
    descriptionDe:
      "Kreativ-Suiten, Prototyping, 3D und Icon-Bibliotheken für Studienarbeiten und Portfolio. Prüfe, ob die Lizenz Kundenarbeit erlaubt, bevor du bezahlte Projekte annimmst.",
    audience: "For design, media, architecture and game development students.",
    audienceDe: "Für Studierende von Design, Medien, Architektur und Game Development.",
    offerIds: [
      "figma",
      "adobe",
      "canva",
      "blender",
      "autodesk",
      "unity",
      "sketch",
      "iconscout",
      "icons8",
      "visme",
      "bootstrapstudio",
      "themeisle",
      "polypane",
    ],
  },
  {
    id: "first-semester-germany",
    title: "First semester in Germany starter pack",
    titleDe: "Starterpaket für das erste Semester in Deutschland",
    description:
      "Bank account, health insurance, rail card and the everyday discounts that make the first semester cheaper. Work through the bureaucratic items first, then the fun ones.",
    descriptionDe:
      "Konto, Krankenversicherung, BahnCard und die Alltagsrabatte, die das erste Semester günstiger machen. Erledige zuerst die bürokratischen Punkte, dann die schönen.",
    audience: "For international and first-semester students starting in Germany.",
    audienceDe: "Für internationale und neue Studierende, die in Deutschland starten.",
    offerIds: [
      "dkb",
      "ing",
      "comdirect",
      "sparkasse",
      "kv-u25",
      "kv-25-30",
      "haftpflicht",
      "bahncard",
      "isic",
      "lieferando",
      "hochschulsport",
      "smb",
      "appleedu",
      "studysmarter",
    ],
  },
];
