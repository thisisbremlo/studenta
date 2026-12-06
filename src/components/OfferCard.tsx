import { useRef, useState } from "react";
import { ArrowUpRight, Bookmark, BookmarkCheck, Sparkles, Tag } from "lucide-react";
import type { Benefit } from "@/data/benefits";
import { offerMeta, type Verification } from "@/data/offerMeta";
import type { Locale } from "@/lib/router";
import { useLocale, type StringKey } from "@/i18n/locale";
import {
  categoryLabel,
  faviconFor,
  formatMonth,
  initialsOf,
  localizedBenefit,
} from "@/lib/offers";
import { ContactDialog } from "@/components/ContactDialog";
import { toggleChecklist, useChecklist } from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

const VERIFICATION_LABEL: Record<Verification, StringKey> = {
  "student-email": "verificationStudentEmail",
  sheerid: "verificationSheerid",
  unidays: "verificationUnidays",
  isic: "verificationIsic",
  "student-id": "verificationStudentId",
  institution: "verificationInstitution",
  none: "verificationNone",
};

const CLAIM_STEP: Record<Verification, StringKey> = {
  "student-email": "claimStepStudentEmail",
  sheerid: "claimStepSheerid",
  unidays: "claimStepUnidays",
  isic: "claimStepIsic",
  "student-id": "claimStepStudentId",
  institution: "claimStepInstitution",
  none: "claimStepNone",
};

export function OfferCard({ benefit, locale }: { benefit: Benefit; locale: Locale }) {
  const { t } = useLocale();
  const [iconFailed, setIconFailed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const reportButtonRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();
  const savedList = useChecklist();
  const saved = mounted && savedList.includes(benefit.id);

  const localized = localizedBenefit(benefit, locale);
  const meta = offerMeta[benefit.id];
  const favicon = faviconFor(benefit.url);
  const regions = (meta?.regions ?? []).filter((region) => region !== "global");
  const methods = meta?.verification ?? [];
  const bundle = meta?.bundle;
  const checked = meta?.verifiedAt;
  const verificationStep = CLAIM_STEP[methods[0] ?? "none"] ?? "claimStepUnknown";

  const closeReport = () => {
    setReportOpen(false);
    reportButtonRef.current?.focus();
  };

  return (
    <article className="group relative flex h-full flex-col rounded-lg border border-border bg-card p-5 transition-all duration-200 focus-within:border-foreground/20 hover:border-foreground/20 hover:bg-accent">
      <a
        href={benefit.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${localized.name} — ${localized.offer}`}
        className="absolute inset-0 z-10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="sr-only">{localized.name}</span>
      </a>

      {benefit.featured && (
        <span className="absolute -top-2 left-5 z-20 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
          <Sparkles aria-hidden="true" className="h-2.5 w-2.5" /> {t("topPick")}
        </span>
      )}

      <div className="relative mb-3 flex items-start justify-between gap-2">
        <span className="text-xs font-medium capitalize text-muted-foreground">
          {categoryLabel(benefit.category, locale)}
        </span>
        <div className="flex items-center gap-1">
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:text-foreground"
          />
          <button
            type="button"
            onClick={() => toggleChecklist(benefit.id)}
            aria-pressed={saved}
            aria-label={saved ? t("checklistSaved") : t("checklistSave")}
            title={saved ? t("checklistSaved") : t("checklistSave")}
            className={`relative z-20 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-all active:scale-95 ${
              saved
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-400"
                : "border-border bg-background/60 text-muted-foreground hover:border-foreground/20 hover:text-foreground"
            }`}
          >
            {saved ? (
              <BookmarkCheck aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
            )}
            <span>{saved ? t("checklistSaved") : t("checklistSaveShort")}</span>
          </button>
        </div>
      </div>

      <div className="mb-3 flex items-center gap-3">
        {favicon && !iconFailed ? (
          <img
            src={favicon}
            alt=""
            loading="lazy"
            width={32}
            height={32}
            onError={() => setIconFailed(true)}
            className="h-8 w-8 shrink-0 rounded-md grayscale opacity-80 transition-all duration-200 group-hover:grayscale-0 group-hover:opacity-100"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-semibold text-muted-foreground"
          >
            {initialsOf(localized.name)}
          </span>
        )}
        <h3 className="text-base font-semibold leading-tight text-card-foreground">
          {localized.name}
        </h3>
      </div>

      <p className="mb-3 flex-1 text-sm leading-relaxed text-muted-foreground">
        {localized.description}
      </p>

      {(regions.length > 0 || methods.length > 0 || bundle) && (
        <div className="mb-3 flex flex-wrap gap-1">
          {regions.map((region) => (
            <span
              key={region}
              title={t(`region${region}` as StringKey)}
              className="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
            >
              {region}
            </span>
          ))}
          {methods.slice(0, 2).map((method) => (
            <span
              key={method}
              className="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {t(VERIFICATION_LABEL[method])}
            </span>
          ))}
          {bundle === "github-pack" && (
            <span className="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {t("cardBundleGithub")}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto">
        <div className="mb-2.5 h-px bg-gradient-to-r from-border to-transparent" />
        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-muted/70 px-2.5 py-1.5"
            title={localized.offer}
          >
            <Tag aria-hidden="true" className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate text-xs font-semibold text-foreground">
              {localized.offer}
            </span>
          </span>
          <span
            className="max-w-[45%] shrink-0 truncate text-right text-[11px] leading-tight text-muted-foreground/70"
            title={localized.value}
          >
            {localized.value}
          </span>
        </div>

        <details className="relative z-20 mt-3 border-t border-border/60 pt-2 text-xs text-muted-foreground">
          <summary className="cursor-pointer select-none rounded text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground">
            {t("cardDetails")}
          </summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4 marker:text-muted-foreground/60">
            <li>{t("claimStepOpen")}</li>
            <li>{t(verificationStep)}</li>
            <li>{t("claimStepConfirm")}</li>
          </ol>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            {checked && <span>{t("cardLastChecked", { date: formatMonth(checked, locale) })}</span>}
            <button
              ref={reportButtonRef}
              type="button"
              onClick={() => setReportOpen(true)}
              className="underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {t("cardReport")}
            </button>
          </div>
        </details>
      </div>

      {reportOpen && (
        <ContactDialog
          onClose={closeReport}
          title={t("reportFormTitle")}
          description={t("reportFormIntro", { offer: localized.name })}
          sourcePath={`/report/${benefit.id}`}
          initialSubject={
            locale === "de" ? `Angebot veraltet: ${localized.name}` : `Offer check: ${localized.name}`
          }
          initialMessage={
            locale === "de"
              ? `Bei diesem Angebot stimmt etwas nicht:\n\n${localized.name}\n${benefit.url}\n\nWas hat sich geändert?\n`
              : `Something is off with this offer:\n\n${localized.name}\n${benefit.url}\n\nWhat changed?\n`
          }
        />
      )}
    </article>
  );
}
