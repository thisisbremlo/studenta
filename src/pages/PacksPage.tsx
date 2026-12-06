import { ArrowLeft, Check, Plus } from "lucide-react";
import { benefits, type Benefit } from "@/data/benefits";
import { packs } from "@/data/editorial";
import { addToChecklist, useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";
import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale } from "@/i18n/locale";
import { Reveal } from "@/components/Reveal";
import { OfferGrid } from "@/components/OfferGrid";

export function PacksPage({ location }: { location: AppLocation }) {
  const { locale, t } = useLocale();

  usePageMeta(location);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <Reveal>
        <h1 className="text-3xl font-extrabold tracking-tight">{t("packsTitle")}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t("packsSubtitle")}
        </p>
      </Reveal>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {packs.map((pack, index) => (
          <Reveal key={pack.id} delay={index * 60} variant="up">
            <a
              href={routePath({ name: "pack", id: pack.id }, locale)}
              className="group flex h-full flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:bg-accent"
            >
              <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t("packAudienceLabel")}: {locale === "de" ? pack.audienceDe : pack.audience}
              </span>
              <h2 className="mt-1.5 text-lg font-semibold text-foreground">
                {locale === "de" ? pack.titleDe : pack.title}
              </h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                {locale === "de" ? pack.descriptionDe : pack.description}
              </p>
              <span className="mt-4 text-xs font-medium text-muted-foreground">
                {t("packOfferCount", { count: pack.offerIds.length })}
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function PackPage({ location, packId }: { location: AppLocation; packId: string }) {
  const { locale, t } = useLocale();
  const mounted = useMounted();
  const liveSaved = useChecklist();
  const saved = mounted ? liveSaved : [];
  const pack = packs.find((entry) => entry.id === packId);

  const offers: Benefit[] = pack
    ? pack.offerIds
        .map((id) => benefits.find((benefit) => benefit.id === id))
        .filter((benefit): benefit is Benefit => Boolean(benefit))
    : [];

  const title = pack ? (locale === "de" ? pack.titleDe : pack.title) : t("packsTitle");
  const description = pack
    ? locale === "de"
      ? pack.descriptionDe
      : pack.description
    : t("packsSubtitle");

  usePageMeta(location);

  if (!pack) {
    return <PacksPage location={location} />;
  }

  const pending = pack.offerIds.filter((id) => !saved.includes(id));

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <a
        href={routePath({ name: "packs" }, locale)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
        {t("packBack")}
      </a>

      <Reveal className="mt-5">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {t("packAudienceLabel")}: {locale === "de" ? pack.audienceDe : pack.audience}
        </span>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <p className="text-xs text-muted-foreground">
            {t("packOfferCount", { count: offers.length })}
          </p>
          <button
            type="button"
            onClick={() => addToChecklist(pending)}
            disabled={pending.length === 0}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-default disabled:opacity-60 ${
              pending.length === 0
                ? "border border-border bg-secondary text-foreground"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {pending.length === 0 ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            {pending.length === 0 ? t("packAddedAll") : t("packAddAll")}
          </button>
        </div>
      </Reveal>

      <div className="mt-8">
        <OfferGrid offers={offers} locale={locale} />
      </div>
    </div>
  );
}
