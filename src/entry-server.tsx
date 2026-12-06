import { renderToString } from "react-dom/server";
import App from "@/App";
import { LocaleProvider } from "@/i18n/locale";
import { LocationContext, parseLocation, routePath, type AppLocation } from "@/lib/router";
import { pageMeta } from "@/lib/meta";
import { categories } from "@/data/benefits";
import { packs } from "@/data/editorial";

export { pageMeta, routePath };

/** Every URL that should get its own prerendered HTML file. */
export function prerenderLocations(): AppLocation[] {
  const paired = ["", "/packs", "/checklist", "/grounding"].flatMap((path) => [
    path || "/",
    `/de${path}`,
  ]);
  const paths = [
    ...paired,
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

export function render(location: AppLocation): string {
  return renderToString(
    <LocationContext.Provider value={location}>
      <LocaleProvider locale={location.locale}>
        <App location={location} />
      </LocaleProvider>
    </LocationContext.Provider>,
  );
}
