import { useEffect } from "react";
import { BookmarkCheck, Trash2, X } from "lucide-react";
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

  const Icon = feedback.kind === "saved" ? BookmarkCheck : Trash2;

  return (
    <div className="fixed inset-x-4 bottom-4 z-[70] sm:left-auto sm:right-6 sm:w-[23rem]">
      <div
        role="status"
        aria-live="polite"
        className="save-toast flex items-start gap-3 rounded-xl border border-border bg-card p-3.5 shadow-2xl"
      >
        <span
          className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            feedback.kind === "saved"
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon aria-hidden="true" className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground">{message}</p>
          <div className="mt-1.5 flex items-center gap-3 text-xs">
            {location.route.name !== "checklist" && (
              <a
                href={routePath({ name: "checklist" }, locale)}
                onClick={dismissChecklistFeedback}
                className="font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
              >
                {t("toastViewList")}
              </a>
            )}
            <button
              type="button"
              onClick={undoChecklistFeedback}
              className="font-medium text-foreground underline underline-offset-2 transition-colors hover:text-muted-foreground"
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
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
