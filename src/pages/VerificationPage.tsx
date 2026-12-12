import { H, Li, P } from "@/components/Prose";
import { benefits } from "@/data/benefits";
import { offerMeta } from "@/data/offerMeta";
import { verificationMethods } from "@/data/verification";
import { useLocale } from "@/i18n/locale";
import { reviewGroups } from "@/lib/changelog";
import { formatMonth, localizedBenefit } from "@/lib/offers";
import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";

export function VerificationPage({ location }: { location: AppLocation }) {
  const { locale } = useLocale();
  const de = locale === "de";
  usePageMeta(location);

  const homePath = routePath({ name: "home" }, locale);
  const latestReview = reviewGroups()[0]?.month;
  const withoutCheck = benefits.filter(
    (benefit) => (offerMeta[benefit.id]?.verification ?? []).length === 0,
  ).length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <p className="text-[12px] text-muted-foreground">
        {de ? "Studienstatus" : "Student status"}
      </p>
      <h1 className="page-title mt-1.5">
        {de ? "Studentenstatus nachweisen" : "How to prove you are a student"}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {de
          ? "Anbieter prüfen deinen Status auf wenige Arten. Hier steht, was jede Prüfung von dir will, wie lange sie dauert und was meistens schiefgeht. Wo ein Nachweis erfasst ist, nennt ihn die Angebotskarte."
          : "Providers ask for proof in a handful of ways. Here is what each check wants from you, how long it takes, and what usually goes wrong. Where a check is recorded, the offer card names it."}
      </p>
      <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted-foreground">
        {de
          ? `Für ${withoutCheck} der ${benefits.length} Angebote ist kein Nachweis erfasst. Dort steht nichts auf der Karte; prüfe die Bedingungen direkt beim Anbieter.`
          : `For ${withoutCheck} of ${benefits.length} offers no check is recorded. The card says nothing there; check the terms with the provider.`}
      </p>

      {verificationMethods.map((method) => {
        const offers = benefits.filter((benefit) =>
          (offerMeta[benefit.id]?.verification ?? []).includes(method.id),
        );
        const examples = offers.slice(0, 4).map((offer) => localizedBenefit(offer, locale).name);

        return (
          <section key={method.id} className="mt-10 max-w-3xl border-t hairline pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-[16px] font-medium tracking-[-0.01em]">
                {method.title[locale]}
              </h2>
              <span className="shrink-0 text-[12px] text-muted-foreground">
                {method.duration[locale]}
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {method.what[locale]}
            </p>

            <p className="mt-4 text-[12px] font-medium text-foreground">
              {de ? "Das brauchst du" : "Have ready"}
            </p>
            <ul className="mt-1">
              {method.ready[locale].map((item) => (
                <Li key={item}>{item}</Li>
              ))}
            </ul>

            <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">
                {de ? "Zu beachten: " : "Watch out: "}
              </span>
              {method.tip[locale]}
            </p>

            {offers.length > 0 && (
              <p className="mt-3 text-[12px] leading-relaxed text-muted-foreground">
                <span className="tabular-nums">
                  {de
                    ? `${offers.length} Angebote nutzen diesen Nachweis`
                    : `${offers.length} offers use this check`}
                </span>
                {examples.length > 0 && <> — {examples.join(", ")}</>}
                {" · "}
                <a
                  href={`${homePath}?verify=${method.id}`}
                  className="underline underline-offset-2 transition-colors hover:text-foreground"
                >
                  {de ? "Alle anzeigen" : "Show all"}
                </a>
              </p>
            )}
          </section>
        );
      })}

      <div className="mt-12 max-w-3xl border-t hairline pt-6">
      <H>{de ? "Welcher Nachweis ist der richtige?" : "Which check should you use?"}</H>
      <P>
        {de
          ? "Nimm den Nachweis, den das Angebot verlangt. Für Software ist das fast immer die Uni-Mail oder SheerID. Für Reisen und Kultur lohnt sich der ISIC-Ausweis nur, wenn du ihn wirklich brauchst. Angebote ohne Prüfung bleiben meist auch nach dem Abschluss gratis."
          : "Use the check the offer asks for. For software it is almost always the university email or SheerID. For travel and culture, the ISIC card is worth it only if you actually use it. Offers without a check usually stay free after graduation."}
      </P>
      <P className="text-[12px] text-muted-foreground/80">
        {de
          ? "Die Zuordnung stammt aus den geprüften Angebotsdaten"
          : "The mapping comes from the checked offer data"}
        {latestReview ? ` (${formatMonth(latestReview, locale)})` : ""}
        {de
          ? ". Anbieter können ihren Ablauf jederzeit ändern. Maßgeblich ist immer die Seite des Anbieters."
          : ". Providers can change their flow at any time. The provider's own page is always decisive."}
      </P>
      </div>
    </div>
  );
}
