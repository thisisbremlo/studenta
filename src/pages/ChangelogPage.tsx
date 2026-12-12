import { reviewGroups, offersWithoutReview } from "@/lib/changelog";
import { categoryLabel, formatMonth, localizedBenefit } from "@/lib/offers";
import { useLocale } from "@/i18n/locale";
import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { SITE_UPDATED } from "@/data/site";

export function ChangelogPage({ location }: { location: AppLocation }) {
  const { locale } = useLocale();
  const de = locale === "de";
  usePageMeta(location);

  const groups = reviewGroups();
  const unchecked = offersWithoutReview();
  const [year, month, day] = SITE_UPDATED.split("-");

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <p className="text-[12px] text-muted-foreground">
        {de ? "Register" : "Record"}
      </p>
      <h1 className="page-title mt-1.5">
        {de ? "Was sich geändert hat" : "What changed"}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {de
          ? "Jedes Angebot trägt das Datum, an dem ich es zuletzt geprüft habe. Diese Seite sortiert alle Einträge nach diesem Monat. Ein Monat heißt „geprüft in“, nicht „neu hinzugefügt“. Seite zuletzt geändert: "
          : "Every offer carries the month I last checked it. This page sorts all entries by that month. A month means “checked in”, not “newly added”. Page last changed: "}
        <span className="tabular-nums">
          {day}.{month}.{year}
        </span>
        .
      </p>

      {groups.map((group) => (
        <section key={group.month} className="mt-10 border-t hairline pt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[16px] font-medium tracking-[-0.01em]">
              {formatMonth(group.month, locale)}
            </h2>
            <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
              {de
                ? `${group.offers.length} Angebote`
                : `${group.offers.length} offers`}
            </span>
          </div>

          <ul className="mt-4 grid gap-x-10 gap-y-1.5 text-[13.5px] sm:grid-cols-2 lg:grid-cols-3">
            {group.offers.map((offer) => (
              <li key={offer.id} className="flex items-baseline justify-between gap-3">
                <a
                  href={offer.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="truncate text-foreground underline-offset-2 transition-colors hover:underline"
                >
                  {localizedBenefit(offer, locale).name}
                </a>
                <span className="shrink-0 text-[12px] text-muted-foreground">
                  {categoryLabel(offer.category, locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {unchecked.length > 0 && (
        <section className="mt-10 border-t hairline pt-6">
          <h2 className="text-[16px] font-medium tracking-[-0.01em]">
            {de ? "Ohne Prüfdatum" : "Without a review date"}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
            {de
              ? `${unchecked.length} Einträge warten noch auf eine Prüfung. Sie bleiben online, tragen aber kein Datum.`
              : `${unchecked.length} entries are still waiting for a review. They stay online but carry no date.`}
          </p>
        </section>
      )}

      <p className="mt-12 border-t hairline pt-4 text-[12px] leading-relaxed text-muted-foreground">
        {de ? "Den Weg zurück ins Verzeichnis: " : "Back to the directory: "}{" "}
        <a
          href={routePath({ name: "home" }, locale)}
          className="underline underline-offset-2 transition-colors hover:text-foreground"
        >
          {de ? "alle Angebote" : "all offers"}
        </a>
        {" · "}
        <a
          href={routePath({ name: "verification" }, locale)}
          className="underline underline-offset-2 transition-colors hover:text-foreground"
        >
          {de ? "Studentenstatus nachweisen" : "Prove your student status"}
        </a>
      </p>
    </div>
  );
}
