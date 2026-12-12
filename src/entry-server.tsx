import { renderToString } from "react-dom/server";
import App from "@/App";
import { LocaleProvider } from "@/i18n/locale";
import { LocationContext, parseLocation, routePath, type AppLocation } from "@/lib/router";
import { pageMeta } from "@/lib/meta";
import { benefits, categories } from "@/data/benefits";
import { packs } from "@/data/editorial";
import { offerMeta } from "@/data/offerMeta";
import { benefitTranslations } from "@/i18n/benefits.de";
import { checkData } from "@/lib/dataHealth";
import { SITE_ORIGIN, SITE_UPDATED } from "@/data/site";

export { pageMeta, routePath, checkData, SITE_ORIGIN, SITE_UPDATED };

/** Every URL that should get its own prerendered HTML file. */
export function prerenderLocations(): AppLocation[] {
  const paired = ["", "/packs", "/checklist", "/grounding"].flatMap((path) => [
    path || "/",
    `/de${path}`,
  ]);
  const paths = [
    ...paired,
    // The German pages of these two routes have their own slugs, so no /de/<english> file.
    "/verification",
    "/de/nachweis",
    "/changelog",
    "/de/neuigkeiten",
    "/legal-notice",
    "/privacy-policy",
    "/impressum",
    "/datenschutz",
  ];

  for (const pack of packs) paths.push(`/packs/${pack.id}`, `/de/packs/${pack.id}`);
  for (const category of categories) {
    paths.push(`/category/${category.id}`, `/de/category/${category.id}`);
  }

  return paths.map((path) => parseLocation(path, ""));
}

/** The raw data the static files (`sitemap.xml`, `offers.json`, `llms.txt`) are built from. */
export function siteData() {
  return {
    origin: SITE_ORIGIN,
    updated: SITE_UPDATED,
    benefits,
    categories,
    packs,
    offerMeta,
    translations: benefitTranslations,
  };
}

export function render(location: AppLocation): string {
  return renderToString(
    <LocationContext.Provider value={location}>
      <LocaleProvider locale={location.locale}>
        <App location={location} />
      </LocaleProvider>
    </LocationContext.Provider>,
  );
}
