import { useRef, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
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

  // One quiet meta line instead of a row of bordered chips.
  const metaBits = [
    ...regions.map((region) => t(`region${region}` as StringKey)),
    ...methods.slice(0, 1).map((method) => t(VERIFICATION_LABEL[method])),
    bundle === "github-pack" ? t("cardBundleGithub") : null,
  ].filter(Boolean);

  const closeReport = () => {
    setReportOpen(false);
    reportButtonRef.current?.focus();
  };

  return (
    <article className="group relative flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/15 hover:bg-accent/40">
      <a
        href={benefit.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${localized.name} — ${localized.offer}`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="sr-only">{localized.name}</span>
      </a>

      <div className="relative mb-2 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-[11px] text-muted-foreground">
          {categoryLabel(benefit.category, locale)}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {benefit.featured && (
            <span className="text-[11px] font-medium text-ink">{t("topPick")}</span>
          )}
          <button
            type="button"
            onClick={() => toggleChecklist(benefit.id)}
            aria-pressed={saved}
            aria-label={saved ? t("checklistSaved") : t("checklistSave")}
            title={saved ? t("checklistSaved") : t("checklistSave")}
            className={`relative z-20 -mr-1 inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              saved
                ? "text-ink hover:bg-accent"
                : "text-muted-foreground/70 hover:bg-accent hover:text-foreground"
            }`}
          >
            {saved ? (
              <BookmarkCheck aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Bookmark aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </span>
      </div>

      <div className="mb-1.5 flex items-start gap-2.5">
        {favicon && !iconFailed ? (
          <img
            src={favicon}
            alt=""
            loading="lazy"
            width={24}
            height={24}
            onError={() => setIconFailed(true)}
            className="mt-0.5 h-6 w-6 shrink-0 rounded grayscale opacity-80"
          />
        ) : (
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-medium text-muted-foreground"
          >
            {initialsOf(localized.name)}
          </span>
        )}
        <h3 className="text-[15px] font-medium leading-snug text-card-foreground">
          {localized.name}
        </h3>
      </div>

      <p className="mb-3 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">
        {localized.description}
      </p>

      <div className="mt-auto">
        {metaBits.length > 0 && (
          <p className="mb-2 line-clamp-1 text-[11px] text-muted-foreground" title={metaBits.join(" · ")}>
            {metaBits.join(" · ")}
          </p>
        )}

        <div className="border-t border-border pt-2.5">
          <p className="line-clamp-1 text-[11px] text-muted-foreground" title={localized.offer}>
            {localized.offer}
          </p>
          <p className="mt-0.5 text-[12px] font-medium leading-snug tabular-nums text-ink" title={localized.value}>
            {localized.value}
          </p>
        </div>

        <details className="relative z-20 mt-2 text-[11px] text-muted-foreground">
          <summary className="inline-flex cursor-pointer select-none items-center rounded transition-colors hover:text-foreground">
            {t("cardDetails")}
          </summary>
          <ol className="mt-2 list-decimal space-y-1 pl-4 marker:text-muted-foreground/60">
            <li>{t("claimStepOpen")}</li>
            <li>{t(verificationStep)}</li>
            <li>{t("claimStepConfirm")}</li>
          </ol>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            {checked && (
              <span className="font-mono tabular-nums">
                {t("cardLastChecked", { date: formatMonth(checked, locale) })}
              </span>
            )}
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
