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

  const columnTitle = "text-[12px] text-muted-foreground";
  const item = "text-[13px] text-foreground transition-colors hover:text-muted-foreground";

  return (
    <footer className="mt-auto border-t hairline">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-[260px]">
            <a href={homePath} className="inline-flex items-baseline gap-1.5">
              <img src="/logo.svg" alt="" className="h-4 w-4 translate-y-0.5 dark:invert" />
              <span className="wordmark text-[16px] tracking-[-0.03em]">studenta</span>
            </a>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              {t("footerTagline")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <nav aria-label={t("footerNavBrowse")} className="flex flex-col gap-1.5">
              <span className={columnTitle}>{t("footerNavBrowse")}</span>
              <a href={homePath} className={item}>
                {t("footerAllOffers")}
              </a>
              <a href={`${homePath}#categories`} className={item}>
                {t("footerCategories")}
              </a>
              <a href={routePath({ name: "packs" }, locale)} className={item}>
                {t("footerPacks")}
              </a>
              <a href={routePath({ name: "checklist" }, locale)} className={item}>
                {t("footerChecklist")}
              </a>
            </nav>

            <nav aria-label={t("footerNavProjects")} className="flex flex-col gap-1.5">
              <span className={columnTitle}>{t("footerNavProjects")}</span>
              <a href={routePath({ name: "verification" }, locale)} className={item}>
                {t("footerVerification")}
              </a>
              <a href={routePath({ name: "changelog" }, locale)} className={item}>
                {t("footerChangelog")}
              </a>
              <a href={routePath({ name: "grounding" }, locale)} className={item}>
                {t("footerAi")}
              </a>
              {PROJECTS.slice(0, 3).map((project) => (
                <a
                  key={project.href}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${item} inline-flex items-center gap-2`}
                >
                  <img
                    src={project.icon}
                    alt=""
                    loading="lazy"
                    className={`h-3 w-3 rounded-full opacity-60 grayscale ${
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

            <nav aria-label={t("footerNavLegal")} className="flex flex-col gap-1.5">
              <span className={columnTitle}>{t("footerNavLegal")}</span>
              <a href={routePath({ name: "legal", kind: "imprint" }, locale)} className={item}>
                {locale === "de" ? "Impressum" : "Legal Notice"}
              </a>
              <a href={routePath({ name: "legal", kind: "privacy" }, locale)} className={item}>
                {locale === "de" ? "Datenschutz" : "Privacy Policy"}
              </a>
              <a
                href={`${routePath({ name: "legal", kind: "imprint" }, locale)}#contact`}
                className={item}
              >
                {t("footerContact")}
              </a>
            </nav>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-[12px]" role="group" aria-label={t("languageLabel")}>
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
                    className={`h-7 rounded-sm px-1.5 uppercase transition-colors ${
                      locale === entry
                        ? "text-foreground"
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
              className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Lunicon name="sun" className="hidden h-4 w-4 dark:block" />
              <Lunicon name="moon" className="block h-4 w-4 dark:hidden" />
            </button>

            <a
              href="#top"
              aria-label={locale === "de" ? "Nach oben" : "Back to top"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <Lunicon name="arrow-up" className="h-4 w-4" />
            </a>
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
