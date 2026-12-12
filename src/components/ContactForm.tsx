import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Lunicon } from "@/components/Lunicon";
import { useLocale } from "@/i18n/locale";

const WEBHOOK = "https://grabby.savault.de/submit";
const SITE_ORIGIN = "https://studenta.bremlo.uk";
const CONTACT_EMAIL = "hi@bremlo.uk";
const MIN_FILL_MS = 2500;
const RATE_LIMIT_MS = 30_000;
const RATE_KEY = "contact:last-submission";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// 16px on a phone: a smaller field makes iOS zoom the page in on focus.
const FIELD_CLASS =
  "mt-1.5 w-full rounded-md border border-input bg-transparent px-3 py-2 text-[16px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground/40 focus:ring-2 focus:ring-ring/10 sm:text-[14px]";
const LABEL_CLASS = "block text-[12px] text-muted-foreground";

type Status = "idle" | "sending" | "sent" | "name" | "email" | "message" | "rate" | "failed";

function mailtoHref(subject: string, body: string) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm({
  sourcePath,
  id,
  initialSubject = "",
  initialMessage = "",
  embedded = false,
}: {
  sourcePath: string;
  id?: string;
  initialSubject?: string;
  initialMessage?: string;
  embedded?: boolean;
}) {
  const { locale } = useLocale();
  const de = locale === "de";
  const formId = useId();
  const openedAt = useRef(Date.now());
  const [values, setValues] = useState({
    name: "",
    email: "",
    subject: initialSubject,
    message: initialMessage,
    website: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const sending = status === "sending";

  const update = (key: keyof typeof values) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [key]: value }));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };

  const fallbackSubject =
    values.subject.trim() || (de ? "Kontakt über studenta.bremlo.uk" : "Contact via studenta.bremlo.uk");
  const fallbackBody = `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`.trim();

  const errors: Partial<Record<Status, string>> = {
    name: de ? "Bitte gib deinen Namen an." : "Please enter your name.",
    email: de ? "Bitte gib eine gültige E-Mail-Adresse an." : "Please enter a valid email address.",
    message: de ? "Bitte schreibe mindestens 10 Zeichen." : "Please write at least 10 characters.",
    rate: de
      ? "Bitte warte einen Moment, bevor du erneut sendest."
      : "Please wait a moment before sending again.",
    failed: de ? "Senden fehlgeschlagen. Bitte schreib direkt an" : "Sending failed. Please write to",
  };
  const error = errors[status];

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    // Honeypot and time trap: silently accept for bots, never contact the webhook.
    if (values.website.trim() !== "" || Date.now() - openedAt.current < MIN_FILL_MS) {
      setStatus("sent");
      return;
    }
    if (values.name.trim().length < 2) return setStatus("name");
    if (!EMAIL_PATTERN.test(values.email.trim())) return setStatus("email");
    if (values.message.trim().length < 10) return setStatus("message");

    try {
      const last = Number(window.localStorage.getItem(RATE_KEY) ?? "0");
      if (Number.isFinite(last) && Date.now() - last < RATE_LIMIT_MS) return setStatus("rate");
    } catch {
      // Blocked storage only disables the rate limit.
    }

    setStatus("sending");
    const source = `${SITE_ORIGIN}${sourcePath}`;
    const payload = new URLSearchParams({
      source,
      name: values.name.trim(),
      email: values.email.trim(),
      subject: fallbackSubject,
      message: values.message.trim(),
      locale,
      page: typeof window === "undefined" ? source : window.location.href,
      submitted_at: new Date().toISOString(),
    });

    try {
      // Cross-origin fire-and-forget: URLSearchParams keeps this a CORS-simple request.
      await fetch(`${WEBHOOK}?source=${encodeURIComponent(source)}`, {
        method: "POST",
        mode: "no-cors",
        body: payload,
      });
      try {
        window.localStorage.setItem(RATE_KEY, String(Date.now()));
      } catch {
        // Ignore storage failures.
      }
      setValues({ name: "", email: "", subject: "", message: "", website: "" });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div
      id={id}
      className={embedded ? "mt-1" : "mt-4 scroll-mt-24 border-y hairline py-5"}
    >
      {status === "sent" ? (
        <div role="status" className="flex items-start gap-3">
          <Lunicon name="check-circle" className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
          <div className="text-sm">
            <p className="font-medium text-foreground">
              {de ? "Nachricht gesendet." : "Message sent."}
            </p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {de
                ? "Ich melde mich per E-Mail bei dir. Falls keine Antwort ankommt, schreib bitte direkt an"
                : "I will reply by email. If nothing arrives, please write directly to"}{" "}
              <a
                href={mailtoHref(fallbackSubject, fallbackBody)}
                className="underline underline-offset-2 hover:text-foreground"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-3 text-xs font-medium text-muted-foreground underline underline-offset-2 transition-colors hover:text-foreground"
            >
              {de ? "Weitere Nachricht senden" : "Send another message"}
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} className="relative space-y-3 sm:space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor={`${formId}-name`} className={LABEL_CLASS}>
                {de ? "Name" : "Name"}
              </label>
              <input
                id={`${formId}-name`}
                name="name"
                type="text"
                required
                maxLength={80}
                autoComplete="name"
                value={values.name}
                onChange={update("name")}
                placeholder={de ? "Dein Name" : "Your name"}
                className={FIELD_CLASS}
              />
            </div>
            <div>
              <label htmlFor={`${formId}-email`} className={LABEL_CLASS}>
                {de ? "E-Mail" : "Email"}
              </label>
              <input
                id={`${formId}-email`}
                name="email"
                type="email"
                required
                maxLength={120}
                autoComplete="email"
                value={values.email}
                onChange={update("email")}
                placeholder="name@example.com"
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${formId}-subject`} className={LABEL_CLASS}>
              {de ? "Betreff (optional)" : "Subject (optional)"}
            </label>
            <input
              id={`${formId}-subject`}
              name="subject"
              type="text"
              maxLength={120}
              value={values.subject}
              onChange={update("subject")}
              placeholder={de ? "Worum geht es?" : "What is it about?"}
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor={`${formId}-message`} className={LABEL_CLASS}>
              {de ? "Nachricht" : "Message"}
            </label>
            <textarea
              id={`${formId}-message`}
              name="message"
              required
                              rows={embedded ? 4 : 7}
              maxLength={4000}
              value={values.message}
              onChange={update("message")}
              placeholder={
                de
                  ? "Beschreibe kurz dein Anliegen, z. B. ein veraltetes Angebot oder eine rechtliche Frage."
                  : "Describe your request briefly, e.g. an outdated offer or a legal question."
              }
              className={`${FIELD_CLASS} resize-y`}
            />
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
            <label htmlFor={`${formId}-website`}>Website</label>
            <input
              id={`${formId}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={update("website")}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-800 dark:text-amber-300"
            >
              <Lunicon name="alert-triangle" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {error}
                {status === "failed" && (
                  <>
                    {" "}
                    <a href={mailtoHref(fallbackSubject, fallbackBody)} className="underline underline-offset-2">
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </>
                )}
              </span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-90"
            >
              {sending ? (
                <Lunicon
                  name="loader"
                  tintOpacity={0.65}
                  className="h-[18px] w-[18px] animate-spin"
                />
              ) : (
                <Lunicon name="send" className="h-4 w-4" />
              )}
              {sending ? (de ? "Wird gesendet…" : "Sending…") : de ? "Nachricht senden" : "Send message"}
            </button>
            <p className="text-xs text-muted-foreground">
              {de ? "Oder direkt an" : "Or email"}{" "}
              <a
                href={mailtoHref(fallbackSubject, fallbackBody)}
                className="underline underline-offset-2 transition-colors hover:text-foreground"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          {!embedded && (
            <p className="text-[11px] leading-relaxed text-muted-foreground/80">
              {de
                ? "Deine Angaben werden nur zur Bearbeitung der Anfrage genutzt, nicht für Werbung und nicht weitergegeben. Der Spamschutz läuft lokal in deinem Browser."
                : "Your details are used only to answer your message — no marketing, no sharing. The spam check runs locally in your browser."}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
