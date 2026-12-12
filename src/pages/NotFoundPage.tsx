import { routePath, type AppLocation } from "@/lib/router";
import { usePageMeta } from "@/lib/seo";
import { useLocale } from "@/i18n/locale";

/** Shown for every address that is not part of the site. */
export function NotFoundPage({ location }: { location: AppLocation }) {
  const { locale, t } = useLocale();

  usePageMeta(location);

  const button =
    "inline-flex h-9 items-center rounded-md px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:py-28">
      <p className="text-[12px] tabular-nums text-muted-foreground">404</p>
      <h1 className="page-title mt-2">{t("notFoundTitle")}</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
        {t("notFoundText")}
      </p>

      <div className="mt-7 flex flex-wrap items-center gap-2">
        <a
          href={routePath({ name: "home" }, locale)}
          className={`${button} bg-primary text-primary-foreground hover:opacity-90`}
        >
          {t("footerAllOffers")}
        </a>
        <a
          href={routePath({ name: "packs" }, locale)}
          className={`${button} border border-border text-foreground hover:bg-accent`}
        >
          {t("navPacks")}
        </a>
        <a
          href={`${routePath({ name: "home" }, locale)}#categories`}
          className={`${button} text-muted-foreground hover:text-foreground`}
        >
          {t("navCategories")}
        </a>
      </div>
    </div>
  );
}
