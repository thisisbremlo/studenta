import { useLocale } from "@/i18n/locale";
import { ImprintContent, PrivacyContent } from "@/pages/legal";
import { usePageMeta } from "@/lib/seo";
import type { AppLocation } from "@/lib/router";

export function LegalPage({
  kind,
  location,
}: {
  kind: "imprint" | "privacy";
  location: AppLocation;
}) {
  const de = useLocale().locale === "de";

  const titles = {
    imprint: de ? "Impressum" : "Legal Notice",
    privacy: de ? "Datenschutzerklärung" : "Privacy Policy",
  };

  usePageMeta(location, {
    title: `${titles[kind]} — studenta.bremlo.uk`,
    description:
      kind === "imprint"
        ? de
          ? "Impressum und Anbieterkennzeichnung von studenta.bremlo.uk — Benjamin Michael Bremer, Uelzen."
          : "Legal notice and provider identification of studenta.bremlo.uk — Benjamin Michael Bremer, Germany."
        : de
          ? "Datenschutzerklärung von studenta.bremlo.uk: Hosting über Cloudflare, keine Cookies, keine Analyse-Tools."
          : "Privacy policy of studenta.bremlo.uk: hosted on Cloudflare, no cookies, no analytics.",
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">{titles[kind]}</h1>
      {kind === "imprint" ? <ImprintContent /> : <PrivacyContent />}
    </div>
  );
}
