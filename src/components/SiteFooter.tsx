import { useLocale } from "@/i18n/locale";
import { routePath } from "@/lib/router";
import { ArrowUp } from "lucide-react";

export function SiteFooter() {
  const { locale, t } = useLocale();
  const year = new Date().getFullYear();
  const homePath = routePath({ name: "home" }, locale);

  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <a href={homePath} className="inline-flex items-center gap-2 text-[13px] font-medium">
              <img src="/logo.svg" alt="" className="h-5 w-5" />
              studenta.bremlo.uk
            </a>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              {t("footerTagline")}
            </p>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
            <nav aria-label={t("footerNavBrowse")} className="flex flex-col gap-1.5 text-[13px]">
              <span className="mb-1 text-[12px] font-medium text-foreground">
                {t("footerNavBrowse")}
              </span>
              <a href={homePath} className="text-muted-foreground transition-colors hover:text-foreground">
                {t("footerAllOffers")}
              </a>
              <a
                href={`${homePath}#categories`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerCategories")}
              </a>
              <a
                href={routePath({ name: "packs" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerPacks")}
              </a>
              <a
                href={routePath({ name: "checklist" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerChecklist")}
              </a>
              <a
                href={routePath({ name: "grounding" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerAi")}
              </a>
            </nav>

            <nav aria-label={t("footerNavProjects")} className="flex flex-col gap-1.5 text-[13px]">
              <span className="mb-1 text-[12px] font-medium text-foreground">
                {t("footerNavProjects")}
              </span>
              <a
                href="https://bremlo.uk"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <img
                  src="/offers/bremlo.ico"
                  alt=""
                  loading="lazy"
                  className="h-3.5 w-3.5 rounded grayscale opacity-70"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                bremlo.uk
              </a>
              <a
                href="https://savault.de"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
              >
                <img
                  src="/offers/savault.ico"
                  alt=""
                  loading="lazy"
                  className="h-3.5 w-3.5 rounded grayscale opacity-70"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                savault.de
              </a>
            </nav>

            <nav aria-label={t("footerNavLegal")} className="flex flex-col gap-1.5 text-[13px]">
              <span className="mb-1 text-[12px] font-medium text-foreground">
                {t("footerNavLegal")}
              </span>
              <a
                href={routePath({ name: "legal", kind: "imprint" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {locale === "de" ? "Impressum" : "Legal Notice"}
              </a>
              <a
                href={routePath({ name: "legal", kind: "privacy" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {locale === "de" ? "Datenschutz" : "Privacy Policy"}
              </a>
              <a
                href={`${routePath({ name: "legal", kind: "imprint" }, locale)}#contact`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerContact")}
              </a>
            </nav>
          </div>

          <a
            href="#top"
            aria-label={locale === "de" ? "Nach oben" : "Back to top"}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:flex"
          >
            <ArrowUp aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-1 border-t border-border pt-4 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footerCopyright", { year })}</p>
          <p>{t("footerNote")}</p>
        </div>
      </div>
    </footer>
  );
}
