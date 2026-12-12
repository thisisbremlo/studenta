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
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <p className="text-[12px] text-muted-foreground">
        {locale === "de" ? "Rechtliches" : "Legal"}
      </p>
      <h1 className="page-title mt-1.5">{heading}</h1>
      <div className="mt-8 max-w-[68ch]">
        {kind === "imprint" ? <ImprintContent /> : <PrivacyContent />}
      </div>
    </div>
  );
}
