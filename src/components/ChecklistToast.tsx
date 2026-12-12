import { useEffect } from "react";
import { Lunicon } from "@/components/Lunicon";
import { useLocale } from "@/i18n/locale";
import { routePath, useLocation } from "@/lib/router";
import {
  dismissChecklistFeedback,
  undoChecklistFeedback,
  useChecklistFeedback,
} from "@/lib/checklist";
import { useMounted } from "@/lib/useMounted";

export function ChecklistToast() {
  const { locale, t } = useLocale();
  const location = useLocation();
  const mounted = useMounted();
  const feedback = useChecklistFeedback();

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(dismissChecklistFeedback, 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  if (!mounted || !feedback) return null;

  const count = feedback.ids.length;
  const message =
    feedback.kind === "saved"
      ? count === 1
        ? t("toastSaved")
        : t("toastSavedMany", { count })
      : feedback.kind === "removed"
        ? t("toastRemoved")
        : t("toastCleared");

  const iconName = feedback.kind === "saved" ? "bookmark-check" : "trash";

  return (
    <div className="fixed inset-x-4 bottom-4 z-[70] sm:left-auto sm:right-6 sm:w-[23rem]">
      <div
        role="status"
        aria-live="polite"
        className="save-toast flex items-start gap-3 rounded-lg border hairline bg-card p-3 shadow-[0_8px_28px_rgba(0,0,0,0.10)]"
      >
        <span
          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            feedback.kind === "saved"
              ? "bg-secondary text-ink"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Lunicon name={iconName} className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">{message}</p>
          <div className="mt-1.5 flex items-center gap-3 text-xs">
            {location.route.name !== "checklist" && (
              <a
                href={routePath({ name: "checklist" }, locale)}
                onClick={dismissChecklistFeedback}
                className="inline-flex h-7 items-center rounded-md border border-border px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                {t("toastViewList")}
              </a>
            )}
            <button
              type="button"
              onClick={undoChecklistFeedback}
              className="inline-flex h-7 items-center rounded-md bg-secondary px-2 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
            >
              {t("toastUndo")}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={dismissChecklistFeedback}
          aria-label={t("toastDismiss")}
          className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Lunicon name="x" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
