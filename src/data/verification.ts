import type { Verification } from "@/data/offerMeta";

export interface VerificationMethod {
  id: Verification;
  /** Short name, shown as the heading. */
  title: { en: string; de: string };
  /** One or two sentences: what the check is. */
  what: { en: string; de: string };
  /** What the student has to have ready. */
  ready: { en: string[]; de: string[] };
  /** One honest catch. */
  tip: { en: string; de: string };
  /** Rough time the check takes. */
  duration: { en: string; de: string };
}

/**
 * Plain-language guide to the proof methods that appear in `offerMeta`.
 * Factual and generic: providers change their flows, so nothing here names a
 * step that only one provider uses.
 */
export const verificationMethods: VerificationMethod[] = [
  {
    id: "student-email",
    title: { en: "University email", de: "Uni-E-Mail" },
    what: {
      en: "You type an address that ends in your university's own domain, then click the link that arrives in that inbox. The provider only learns that the address belongs to an institution.",
      de: "Du gibst eine Adresse mit der Domain deiner Hochschule ein und klickst den Link, der in diesem Postfach ankommt. Der Anbieter erfährt nur, dass die Adresse zu einer Hochschule gehört.",
    },
    ready: {
      en: [
        "Your university address, not a private one",
        "Access to that inbox for a few minutes",
      ],
      de: [
        "Deine Hochschuladresse, keine private Adresse",
        "Zugriff auf dieses Postfach für ein paar Minuten",
      ],
    },
    tip: {
      en: "Some universities block forwarding, so open the mail in the university inbox itself.",
      de: "Manche Hochschulen blockieren Weiterleitungen. Öffne die Mail deshalb direkt im Uni-Postfach.",
    },
    duration: { en: "A few minutes", de: "Wenige Minuten" },
  },
  {
    id: "sheerid",
    title: { en: "SheerID", de: "SheerID" },
    what: {
      en: "SheerID is a verification service that many providers use. You upload a document or log in to your university portal, and the provider receives only a yes or no.",
      de: "SheerID ist ein Prüfdienst, den viele Anbieter nutzen. Du lädst ein Dokument hoch oder meldest dich im Portal deiner Hochschule an. Der Anbieter bekommt nur ein Ja oder Nein.",
    },
    ready: {
      en: [
        "Student card, enrolment certificate or university login",
        "Your name spelled exactly as on the document",
        "A photo or PDF that is readable, not blurred",
      ],
      de: [
        "Studienausweis, Immatrikulationsbescheinigung oder Uni-Login",
        "Dein Name genau wie auf dem Dokument",
        "Ein Foto oder PDF, das lesbar ist und nicht verwackelt",
      ],
    },
    tip: {
      en: "A first answer often comes in minutes, but SheerID may ask for a second document. Keep the first one ready.",
      de: "Die erste Antwort kommt oft in Minuten. SheerID kann aber ein zweites Dokument verlangen. Halte das erste bereit.",
    },
    duration: { en: "Minutes to one day", de: "Minuten bis ein Tag" },
  },
  {
    id: "unidays",
    title: { en: "UNiDAYS", de: "UNiDAYS" },
    what: {
      en: "UNiDAYS is a student platform with its own account. You prove your status once, and the offers you open through it are unlocked for that account.",
      de: "UNiDAYS ist eine Studenten-Plattform mit eigenem Konto. Du weist deinen Status einmal nach, danach sind die Angebote für dieses Konto frei.",
    },
    ready: {
      en: ["University email or a document", "An account on the UNiDAYS site or app"],
      de: ["Uni-Mail oder ein Dokument", "Ein Konto auf der UNiDAYS-Website oder in der App"],
    },
    tip: {
      en: "The account is the proof. A shared login breaks the terms and can lock the account.",
      de: "Das Konto ist der Nachweis. Ein geteilter Login verstößt gegen die Regeln und kann das Konto sperren.",
    },
    duration: { en: "Minutes", de: "Minuten" },
  },
  {
    id: "isic",
    title: { en: "ISIC card", de: "ISIC-Ausweis" },
    what: {
      en: "The International Student Identity Card is a separate card, plastic or digital, that proves student status outside your university. Some travel and culture offers ask for it.",
      de: "Der International Student Identity Card ist ein eigener Ausweis, aus Kunststoff oder digital. Er belegt den Studierendenstatus außerhalb deiner Hochschule. Manche Reise- und Kulturangebote verlangen ihn.",
    },
    ready: {
      en: ["Proof of enrolment", "A passport photo", "The card fee"],
      de: ["Studiennachweis", "Ein Passfoto", "Die Gebühr für den Ausweis"],
    },
    tip: {
      en: "Only order it if an offer you actually use asks for it. A university card is enough for most software.",
      de: "Bestelle ihn nur, wenn ein Angebot, das du wirklich nutzt, ihn verlangt. Für die meisten Programme reicht der Studienausweis.",
    },
    duration: { en: "Days to two weeks", de: "Tage bis zwei Wochen" },
  },
  {
    id: "student-id",
    title: { en: "Student card photo", de: "Foto des Studienausweises" },
    what: {
      en: "The provider asks for a photo of your student card or an enrolment certificate and checks it by hand. This is common for smaller shops and local offers.",
      de: "Der Anbieter verlangt ein Foto deines Studienausweises oder eine Immatrikulationsbescheinigung und prüft es von Hand. Das ist bei kleineren Shops und lokalen Angeboten üblich.",
    },
    ready: {
      en: ["Both sides of the card, if it has a date", "An enrolment certificate for the current semester"],
      de: ["Beide Seiten des Ausweises, wenn ein Datum darauf steht", "Eine Bescheinigung für das laufende Semester"],
    },
    tip: {
      en: "A card that expired last semester is often rejected. Check the date before you send.",
      de: "Ein Ausweis aus dem letzten Semester wird oft abgelehnt. Prüfe das Datum, bevor du ihn sendest.",
    },
    duration: { en: "Hours to a few days", de: "Stunden bis wenige Tage" },
  },
  {
    id: "institution",
    title: { en: "Partner university", de: "Partner-Hochschule" },
    what: {
      en: "The provider works with a fixed list of universities. Your own status does not help if your university is not on that list.",
      de: "Der Anbieter arbeitet mit einer festen Liste von Hochschulen. Dein Status hilft nicht, wenn deine Hochschule nicht auf der Liste steht.",
    },
    ready: {
      en: ["Nothing to upload — check the list of partner universities first"],
      de: ["Nichts zum Hochladen — prüfe zuerst die Liste der Partner-Hochschulen"],
    },
    tip: {
      en: "Ask your international office whether your university is a partner before you plan around the offer.",
      de: "Frage im International Office, ob deine Hochschule Partner ist, bevor du mit dem Angebot planst.",
    },
    duration: { en: "No check needed", de: "Keine Prüfung nötig" },
  },
  {
    id: "none",
    title: { en: "No student check", de: "Ohne Studenten-Nachweis" },
    what: {
      en: "Anyone can use the offer. It is listed because it is free or cheap for students too, not because it checks your status.",
      de: "Jede Person kann das Angebot nutzen. Es steht in der Liste, weil es auch für Studierende gratis oder günstig ist, nicht weil dein Status geprüft wird.",
    },
    ready: {
      en: ["Only an account with the provider"],
      de: ["Nur ein Konto beim Anbieter"],
    },
    tip: {
      en: "These offers usually stay free after graduation, so they are the safest ones to build on.",
      de: "Diese Angebote bleiben meistens auch nach dem Abschluss gratis. Auf sie kannst du am sichersten bauen.",
    },
    duration: { en: "Minutes", de: "Minuten" },
  },
];
