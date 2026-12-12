import { useLocale } from "@/i18n/locale";
import { ImprintContent, PrivacyContent } from "@/pages/legal";
import { usePageMeta } from "@/lib/seo";
import { legalHeading } from "@/lib/meta";
import type { AppLocation } from "@/lib/router";

export function LegalPage({
  kind,
  location,
}: {
  kind: "imprint" | "privacy";
  location: AppLocation;
}) {
  const { locale } = useLocale();
  const heading = legalHeading(kind, locale);

  usePageMeta(location);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="page-title mb-8">{heading}</h1>
      {kind === "imprint" ? <ImprintContent /> : <PrivacyContent />}
    </div>
  );
}
