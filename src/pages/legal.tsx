import { ContactForm } from "@/components/ContactForm";
import { H, Li, P } from "@/components/Prose";
import { useLocale } from "@/i18n/locale";

const ADDRESS = {
  name: "Benjamin Michael Bremer",
  street: "Gartenstraße 58a",
  city: "29525 Uelzen",
  country: "Germany",
  email: "hi@bremlo.uk",
};

function AddressBlock({ label }: { label: string }) {
  const { locale } = useLocale();
  const de = locale === "de";
  return (
    <div className="mb-8 border-y hairline py-4">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <div className="mt-1.5 text-[14px] leading-[1.7] text-foreground">
        <p>{ADDRESS.name}</p>
        <p>{ADDRESS.street}</p>
        <p>
          {ADDRESS.city}, {de ? "Deutschland" : ADDRESS.country}
        </p>
        <p className="mt-2">
          {de ? "E-Mail:" : "Email:"}{" "}
          <a
            href={`mailto:${ADDRESS.email}`}
            className="underline underline-offset-4 transition-colors hover:text-muted-foreground"
          >
            {ADDRESS.email}
          </a>
        </p>
      </div>
    </div>
  );
}

export function ImprintContent() {
  const { locale } = useLocale();
  const de = locale === "de";
  return (
    <div className="max-w-2xl">
      <H>{de ? "Angaben gemäß § 5 DDG" : "Information According to § 5 DDG"}</H>
      <AddressBlock label={de ? "Anbieter" : "Website operator"} />
      <H>{de ? "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV" : "Responsible for Content According to § 18 Abs. 2 MStV"}</H>
      <p className="mb-4 text-[14px] leading-[1.7] text-muted-foreground">
        {ADDRESS.name}, {ADDRESS.street}, {ADDRESS.city},{" "}
        {de ? "Deutschland" : ADDRESS.country}
      </p>

      <H>{de ? "Zweck der Website" : "Website Purpose"}</H>
      <P>
        {de
          ? "studenta.bremlo.uk ist eine kostenlose Informationsplattform, die Studenten-Vorteile, Rabatte und Gratis-Angebote verschiedener Anbieter übersichtlich zusammenstellt und auf die jeweiligen Anbieter verlinkt."
          : "studenta.bremlo.uk is a free informational platform that curates student benefits, discounts, and free offers from various providers and links to the respective providers."}
      </P>

      <H>{de ? "Keine Vertragsbeziehung mit Anbietern" : "No Contractual Relationship with Providers"}</H>
      <P>
        {de
          ? "Diese Website verkauft keine Produkte und vermittelt keine Verträge. Alle Angebote, Preise und Konditionen werden ausschließlich von den verlinkten Drittanbietern bereitgestellt. Für Kauf, Verifizierung, Anspruchsberechtigung und Vertragsabwicklung ist ausschließlich der jeweilige Anbieter verantwortlich."
          : "This website does not sell products or broker contracts. All offers, prices, and conditions are provided solely by the linked third-party providers. Purchases, verification, eligibility, and contract handling are the sole responsibility of the respective provider."}
      </P>

      <H>{de ? "Haftung für Inhalte" : "Liability for Content"}</H>
      <P>
        {de
          ? "Als Diensteanbieter bin ich für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Ich bin jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt."
          : "As a service provider, I am responsible for my own content on these pages in accordance with applicable laws. However, I am not obligated to monitor transmitted or stored third-party information or to investigate circumstances that indicate unlawful activity. Obligations to remove or block the use of information under general laws remain unaffected."}
      </P>
      <P>
        {de
          ? "Die Angebotsdaten auf dieser Website (Preise, Rabatte, Konditionen) werden mit Sorgfalt zusammengestellt, können sich jedoch jederzeit ohne Vorankündigung ändern. Es wird keine Gewähr für Aktualität, Richtigkeit und Vollständigkeit der angezeigten Informationen übernommen. Bitte überprüfe alle Angaben direkt auf der Website des jeweiligen Anbieters."
          : "The offer data on this website (prices, discounts, conditions) is compiled with care but can change at any time without notice. No guarantee is given for the accuracy, completeness, or timeliness of the displayed information. Please verify all information directly on the respective provider's website."}
      </P>

      <H>{de ? "Haftung für Links" : "Liability for Links"}</H>
      <P>
        {de
          ? "Diese Website enthält Links zu externen Websites Dritter (u. a. Anbieter-Websites, Tool-Websites und externe Plattformen). Auf den Inhalt dieser externen Websites habe ich keinen Einfluss und kann dafür keine Haftung übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich."
          : "This website contains links to external third-party websites (including provider websites, tool websites, and external platforms). I have no influence over the content of these external websites and cannot accept liability for them. The respective provider or operator of linked websites is always responsible for their own content."}
      </P>

      <H>{de ? "Urheberrecht" : "Copyright"}</H>
      <P>
        {de
          ? "Die durch den Betreiber erstellten Inhalte, das Design und die Werke dieser Website unterliegen dem deutschen Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Fremdinhalte (z. B. Logos und Markenzeichen der gelisteten Anbieter) gehören den jeweiligen Rechteinhabern und werden nur zur Kennzeichnung der Angebote verwendet."
          : "The content, design, and works created by the operator of this website are subject to German copyright law. Duplication, editing, distribution, and any kind of use outside the limits of copyright law require the written consent of the respective author or creator. Third-party content (e.g., logos and trademarks of the listed providers) belongs to the respective rights holders and is used solely to identify the offers."}
      </P>

      <H>{de ? "Verbraucherstreitbeilegung" : "Consumer Dispute Resolution"}</H>
      <P>
        {de
          ? "Der Betreiber der Website ist nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
          : "The website operator is neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board."}
      </P>

      <H id="contact">{de ? "Kontakt" : "Contact"}</H>
      <P>
        {de
          ? "Für Fragen zu dieser Website, zu einzelnen Angeboten oder zu rechtlichen Angelegenheiten nutze das Formular. Deine Nachricht wird an den Betreiber übermittelt und per E-Mail zugestellt. Wenn du lieber direkt schreibst, nutze die E-Mail-Adresse oben."
          : "For questions about this website, an individual offer, or legal matters, use the form. Your message is submitted to the operator and delivered by email. If you prefer, write directly using the email address above."}
      </P>
      <ContactForm id="contact-form" sourcePath={de ? "/impressum" : "/legal-notice"} />
      <P className="text-muted-foreground/70">{de ? "Stand: Dezember 2026" : "Last updated: December 2026"}</P>
    </div>
  );
}

export function PrivacyContent() {
  const { locale } = useLocale();
  const de = locale === "de";
  return (
    <div className="max-w-2xl">
      <H>{de ? "Datenschutz auf einen Blick" : "Data Protection at a Glance"}</H>
      <P>
        {de
          ? "Die folgenden Informationen geben einen Überblick darüber, welche personenbezogenen Daten verarbeitet werden, wenn du diese Website besuchst. Diese Datenschutzerklärung gilt für studenta.bremlo.uk, eine Studenten-Vorteils-Plattform von Benjamin Michael Bremer."
          : "The following information provides an overview of how personal data is processed when visiting this website. This privacy policy applies to studenta.bremlo.uk, a student benefits platform by Benjamin Michael Bremer."}
      </P>
      <P>
        {de
          ? "Personenbezogene Daten sind alle Informationen, die sich auf eine identifizierte oder identifizierbare Person beziehen, z. B. Name, E-Mail-Adresse, IP-Adresse oder Geräteinformationen."
          : "Personal data means any information relating to an identified or identifiable person, such as name, email address, IP address, or device information."}
      </P>

      <H>{de ? "Verantwortliche Stelle" : "Controller"}</H>
      <AddressBlock label={de ? "Verantwortlich" : "Controller"} />

      <H>{de ? "Hosting und Auslieferung über Cloudflare" : "Hosting and Website Delivery via Cloudflare"}</H>
      <P>
        {de
          ? "Diese Website wird über die Cloudflare-Plattform ausgeliefert. Beim Besuch der Website werden technisch notwendige Verbindungsdaten wie IP-Adresse, Anfrage-Metadaten, Browser-Informationen, Zugriffszeit und angeforderte Ressourcen verarbeitet, um die Website sicher und zuverlässig auszuliefern, ihre Stabilität sicherzustellen und Missbrauch zu verhindern."
          : "This website is hosted and delivered through the Cloudflare platform. When visiting the website, technically necessary connection data such as IP addresses, request metadata, browser information, access times, and requested resources are processed to deliver the website securely and reliably, ensure stability, and prevent abuse."}
      </P>
      <P>
        {de
          ? "Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren und effizienten Betrieb der Website)."
          : "Legal basis: Art. 6(1)(f) GDPR (legitimate interest in the secure and efficient operation of the website)."}
      </P>
      <P>
        {de ? "Anbieter: Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA." : "Provider: Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA."}{" "}
        <a href="https://www.cloudflare.com/legal/privacy-policy/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground">
          cloudflare.com/legal/privacy-policy
        </a>
      </P>
      <P>
        {de
          ? "Soweit Daten in die USA übertragen werden, erfolgt dies auf Grundlage der EU-Standardvertragsklauseln (Art. 46 DSGVO) sowie zusätzlicher Schutzmaßnahmen von Cloudflare."
          : "Where data is transferred to the United States, the transfer is based on the EU Standard Contractual Clauses (Art. 46 GDPR) and additional safeguards implemented by Cloudflare."}
      </P>

      <H>{de ? "Schriften und Anbieter-Logos" : "Fonts and Provider Logos"}</H>
      <P>
        {de
          ? "Die Schriftart Inter und die Anbieter-Logos werden direkt von dieser Website ausgeliefert. Es werden keine Schriften von Google Fonts oder einem anderen externen Schrift-Dienst geladen und keine Verbindung zu DuckDuckGo oder einem anderen Logo-Dienst hergestellt."
          : "The Inter typeface and the provider logos are served directly from this website. No fonts are loaded from Google Fonts or another third-party font service, and no connection is made to DuckDuckGo or any other logo service."}
      </P>

      <H>{de ? "Externe Links zu Anbieter-Websites" : "External Links to Provider Websites"}</H>
      <P>
        {de
          ? "Die Angebotskarten verlinken auf externe Websites der jeweiligen Anbieter (z. B. Spotify, GitHub, Adobe). Sobald du eine dieser Websites besuchst, gelten die dortigen Datenschutzbestimmungen des jeweiligen Anbieters. Ich habe keinen Einfluss auf deren Datenverarbeitung."
          : "The offer cards link to the external websites of the respective providers (e.g., Spotify, GitHub, Adobe). As soon as you visit one of these websites, that provider's privacy policy applies. I have no control over their data processing practices."}
      </P>

      <H>{de ? "Kontaktformular und E-Mail" : "Contact Form and Email"}</H>
      <P>
        {de
          ? "Für Anfragen steht auf dieser Website ein Kontaktformular zur Verfügung. Beim Absenden werden die von dir eingegebenen Angaben (Name, E-Mail-Adresse, Betreff und Nachricht) sowie die aufgerufene Seite, deine Sprache und der Zeitpunkt der Absendung an den Formular-Dienst unter grabby.savault.de übertragen und von dort per E-Mail an mich weitergeleitet. Diese Angaben verarbeite ich ausschließlich zur Bearbeitung deiner Anfrage. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO für Anfragen, die auf einen Vertrag oder vorvertragliche Maßnahmen gerichtet sind, im Übrigen Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung von Anfragen). Eine Weitergabe an Dritte über den genannten Formular-Dienst und meinen E-Mail-Anbieter hinaus findet nicht statt."
          : "This website provides a contact form for inquiries. When you submit it, the details you enter (name, email address, subject and message) plus the page you wrote from, your language and the submission time are transmitted to the form service at grabby.savault.de and forwarded from there to me by email. I use these details solely to handle your inquiry. The legal basis is Art. 6(1)(b) GDPR for inquiries aimed at a contract or pre-contractual measures, and otherwise Art. 6(1)(f) GDPR (legitimate interest in answering inquiries). No data is shared beyond that form service and my email provider."}
      </P>
      <P>
        {de
          ? "Zum Schutz vor Spam prüft das Formular ein verstecktes Feld sowie die Zeit zwischen Aufruf und Absenden. Diese Prüfung läuft ausschließlich in deinem Browser; es wird kein CAPTCHA eines Drittanbieters geladen und kein Cookie gesetzt. Alternativ kannst du jederzeit direkt an hi@bremlo.uk schreiben."
          : "To block spam, the form checks a hidden field and the time between page load and submission. This check runs entirely in your browser; no third-party CAPTCHA is loaded and no cookie is set. You can always write to hi@bremlo.uk directly instead."}
      </P>
      <ContactForm id="contact-form" sourcePath={de ? "/datenschutz" : "/privacy-policy"} />

      <H>{de ? "Cookies und Local Storage" : "Cookies and Local Storage"}</H>
      <P>
        {de
          ? "Diese Website verwendet keine Marketing- oder Tracking-Cookies. Local Storage wird ausschließlich genutzt, um dein Design-Thema (hell/dunkel) und deine gespeicherte Angebotsliste lokal auf deinem Gerät zu halten. Deine Sprache steckt in der URL (z. B. /de/...). Das ist technisch notwendig für die von dir angeforderte Funktionalität und erfordert keine Einwilligung."
          : "This website does not use marketing or tracking cookies. Local storage is used only to keep your theme preference (light/dark) and your saved offer list on your device. Your language is part of the URL (e.g. /de/...). This is technically necessary for the functionality you request and requires no consent."}
      </P>

      <H>{de ? "Reichweitenmessung ohne Cookies" : "Cookie-free Page Counts"}</H>
      <P>
        {de
          ? "Für die Reichweitenmessung ist Cloudflare Web Analytics vorbereitet. Der Messcode wird nur geladen, wenn beim Bau der Website ein Mess-Token gesetzt ist; ohne Token findet keine Messung statt. Wenn die Messung aktiv ist, zählt der Dienst Seitenaufrufe ohne Cookies und ohne Fingerprinting, bildet keine Profile, verfolgt dich nicht über andere Websites und führt keine Besucher über Sitzungen hinweg zusammen. Erfasst werden nur aggregierte Angaben wie aufgerufene Seite, Herkunftsland, Geräteklasse und Verweisquelle. Einzelne Besucher lassen sich daraus nicht erkennen. Es werden keine Marketing- oder Werbe-Cookies gesetzt und keine Daten an Werbenetzwerke weitergegeben."
          : "For page counts, Cloudflare Web Analytics is prepared. The measurement code loads only when a measurement token is set at build time; without a token nothing is measured. When measurement is active, the service counts page views without cookies or fingerprinting, builds no profiles, does not follow you across other websites and does not join visitors across sessions. It records only aggregate values such as the page viewed, country, device class and referrer. Individual visitors cannot be identified from it. No marketing or advertising cookies are set and no data is shared with ad networks."}
      </P>
      <P>
        {de
          ? "Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer anonymen Messung der Nutzung, um Inhalte zu verbessern). Anbieter: Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA. Soweit Daten in die USA übertragen werden, stützt sich die Übertragung auf die EU-Standardvertragsklauseln."
          : "Legal basis: Art. 6(1)(f) GDPR (legitimate interest in anonymous usage measurement to improve the content). Provider: Cloudflare, Inc., 101 Townsend St., San Francisco, CA 94107, USA. Where data is transferred to the United States, the transfer relies on the EU Standard Contractual Clauses."}
      </P>

      <H>{de ? "Datenweitergabe" : "Data Sharing"}</H>
      <P>
        {de
          ? "Personenbezogene Daten werden nicht verkauft. Eine Weitergabe erfolgt nur an den oben genannten technischen Dienstleister (Hosting), soweit für den Betrieb der Website notwendig. Kontaktanfragen werden über den Formular-Dienst unter grabby.savault.de übertragen und anschließend über den E-Mail-Anbieter des Betreibers zugestellt."
          : "Personal data is not sold. It is only shared with the technical service provider named above (hosting) where necessary to operate the website. Contact inquiries are transmitted through the form service at grabby.savault.de and then delivered via the operator's email provider."}
      </P>

      <H>{de ? "Speicherdauer" : "Storage Duration"}</H>
      <P>
        {de
          ? "Technische Server- und Sicherheits-Logs werden von Cloudflare nur temporär gespeichert. Deine lokalen Einstellungen (Thema, gespeicherte Angebote) verbleiben in deinem Browser, bis du sie selbst löschst. Kontaktanfragen werden gelöscht, sobald sie abschließend bearbeitet sind und keine gesetzlichen Aufbewahrungspflichten entgegenstehen."
          : "Technical server and security logs are stored by Cloudflare only temporarily. Your local settings (theme, saved offers) remain in your browser until you clear them yourself. Contact inquiries are deleted once they have been fully handled and no statutory retention obligations apply."}
      </P>

      <H>{de ? "Deine Rechte" : "Your Rights"}</H>
      <P>{de ? "Du hast das Recht auf:" : "You have the right to:"}</P>
      <ul className="mb-3">
        <Li>{de ? "Auskunft über deine gespeicherten personenbezogenen Daten (Art. 15 DSGVO)" : "access the personal data stored about you (Art. 15 GDPR)"}</Li>
        <Li>{de ? "Berichtigung unrichtiger Daten (Art. 16 DSGVO)" : "correction of inaccurate data (Art. 16 GDPR)"}</Li>
        <Li>{de ? "Löschung deiner Daten (Art. 17 DSGVO)" : "erasure of your data (Art. 17 GDPR)"}</Li>
        <Li>{de ? "Einschränkung der Verarbeitung (Art. 18 DSGVO)" : "restriction of processing (Art. 18 GDPR)"}</Li>
        <Li>{de ? "Datenübertragbarkeit (Art. 20 DSGVO)" : "data portability (Art. 20 GDPR)"}</Li>
        <Li>{de ? "Widerspruch gegen die Verarbeitung auf Grundlage berechtigter Interessen (Art. 21 DSGVO)" : "object to processing based on legitimate interests (Art. 21 GDPR)"}</Li>
      </ul>
      <P>
        {de ? "Um deine Rechte auszuüben, kontaktiere mich bitte unter" : "To exercise your rights, please contact me at"}{" "}
        <a href={`mailto:${ADDRESS.email}`} className="underline underline-offset-2 hover:text-foreground">
          {ADDRESS.email}
        </a>{" "}
        {de ? "oder über das" : "or use the"}{" "}
        <a href="#contact-form" className="underline underline-offset-2 hover:text-foreground">
          {de ? "Kontaktformular" : "contact form"}
        </a>
        .
      </P>

      <H>{de ? "Beschwerderecht bei einer Aufsichtsbehörde" : "Right to Lodge a Complaint"}</H>
      <P>
        {de
          ? "Du hast das Recht, dich bei einer zuständigen Datenschutz-Aufsichtsbehörde zu beschweren, z. B. bei der Landesbeauftragten für den Datenschutz Niedersachsen (Aufsichtsbehörde für den Standort des Betreibers)."
          : "You have the right to lodge a complaint with a competent data protection supervisory authority, e.g., the State Commissioner for Data Protection of Lower Saxony (supervisory authority for the operator's location)."}
      </P>

      <H>{de ? "SSL/TLS-Verschlüsselung" : "SSL/TLS Encryption"}</H>
      <P>
        {de
          ? "Diese Website nutzt SSL/TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennst du am „https://“ in der Adresszeile deines Browsers."
          : "This website uses SSL/TLS encryption. You can recognize an encrypted connection by the “https://” in your browser's address bar."}
      </P>
      <P className="text-muted-foreground/70">{de ? "Stand: Dezember 2026" : "Last updated: December 2026"}</P>
    </div>
  );
}
