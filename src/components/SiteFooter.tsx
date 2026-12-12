import { Lunicon } from "@/components/Lunicon";
import { useLocale, type Locale } from "@/i18n/locale";
import { routePath } from "@/lib/router";
import { useTheme } from "@/lib/theme";

/** Other sites by the same author, shown in the footer. */
const PROJECTS: {
  href: string;
  label: string;
  icon: string;
  /** Light glyphs read on the dark footer; dark ones need a flip. */
  invertOnDark?: boolean;
}[] = [
  { href: "https://bremlo.uk", label: "bremlo.uk", icon: "/offers/bremlo.ico", invertOnDark: true },
  { href: "https://savault.de", label: "savault.de", icon: "/offers/savault.ico" },
  {
    href: "https://tweetfolio.fyi",
    label: "tweetfolio.fyi",
    icon: "/offers/tweetfolio.ico",
    invertOnDark: true,
  },
];

export function SiteFooter() {
  const { locale, setLocale, t } = useLocale();
  const year = new Date().getFullYear();
  const homePath = routePath({ name: "home" }, locale);
  const { dark, toggle } = useTheme();

  return (
    <footer className="mt-auto border-t border-border dark:bg-[#141110]">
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
                href={routePath({ name: "verification" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerVerification")}
              </a>
              <a
                href={routePath({ name: "changelog" }, locale)}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("footerChangelog")}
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
              {PROJECTS.map((project) => (
                <a
                  key={project.href}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <img
                    src={project.icon}
                    alt=""
                    loading="lazy"
                    className={`h-3.5 w-3.5 rounded opacity-70 grayscale dark:opacity-80 ${
                      project.invertOnDark ? "dark:invert" : ""
                    }`}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                  {project.label}
                </a>
              ))}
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
            <Lunicon name="arrow-up" className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5">
            <div
              className="flex items-center rounded-md bg-secondary p-0.5"
              role="group"
              aria-label={t("languageLabel")}
            >
              {(["en", "de"] as Locale[]).map((entry) => {
                const name = entry === "de" ? "Deutsch" : "English";
                return (
                  <button
                    key={entry}
                    type="button"
                    onClick={() => setLocale(entry)}
                    aria-pressed={locale === entry}
                    aria-label={name}
                    title={name}
                    className={`inline-flex h-7 items-center justify-center rounded px-2 text-[11px] font-medium uppercase transition-colors ${
                      locale === entry
                        ? "bg-card text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {entry}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggle}
              aria-label={t("themeDark")}
              aria-pressed={dark}
              title={t("themeDark")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Lunicon name="sun" className="hidden h-4 w-4 dark:block" />
              <Lunicon name="moon" className="block h-4 w-4 dark:hidden" />
            </button>
          </div>

          <div className="flex flex-col gap-1 text-[11px] text-muted-foreground sm:items-end">
            <p>{t("footerCopyright", { year })}</p>
            <p>{t("footerNote")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
