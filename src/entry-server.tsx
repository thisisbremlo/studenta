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
import { loadPage, PAGE_SOURCES } from "@/pages/load";

export { pageMeta, routePath, checkData, SITE_ORIGIN, SITE_UPDATED, PAGE_SOURCES };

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
    // Served with a 404 status by the host; noindex, so it stays out of the sitemap.
    "/404",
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

export async function render(location: AppLocation): Promise<string> {
  const page = await loadPage(location);
  return renderToString(
    <LocationContext.Provider value={location}>
      <LocaleProvider locale={location.locale}>
        <App page={page} />
      </LocaleProvider>
    </LocationContext.Provider>,
  );
}
