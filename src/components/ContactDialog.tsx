import { useEffect, useRef, type MouseEvent } from "react";
import { Lunicon } from "@/components/Lunicon";
import { ContactForm } from "@/components/ContactForm";
import { useLocale } from "@/i18n/locale";

interface ContactDialogProps {
  onClose: () => void;
  title: string;
  description: string;
  sourcePath: string;
  initialSubject: string;
  initialMessage: string;
}

/** Modal wrapper around ContactForm, mounted only while open so pages stay light. */
export function ContactDialog({
  onClose,
  title,
  description,
  sourcePath,
  initialSubject,
  initialMessage,
}: ContactDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { t } = useLocale();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Start in the first field rather than on the close button. A touch screen
    // skips this: focusing a field there zooms the page in.
    if (!window.matchMedia("(pointer: coarse)").matches) {
      dialog.querySelector<HTMLInputElement>("input[name=\"name\"]")?.focus();
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="contact-dialog-title"
      className="w-[calc(100%-1.5rem)] max-w-xl rounded-xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/45"
    >
      <div className="max-h-[min(80dvh,620px)] overflow-y-auto p-4 sm:p-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 id="contact-dialog-title" className="text-[15px] font-medium text-foreground">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t("dialogClose")}
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Lunicon name="x" className="h-4 w-4" />
          </button>
        </div>
        <p className="mb-1 text-[12px] leading-relaxed text-muted-foreground">{description}</p>
        <ContactForm
          embedded
          sourcePath={sourcePath}
          initialSubject={initialSubject}
          initialMessage={initialMessage}
        />
      </div>
    </dialog>
  );
}
