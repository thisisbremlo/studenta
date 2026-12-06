import { useSyncExternalStore } from "react";

const STORAGE_KEY = "studenta:checklist";

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

let ids: string[] = typeof window === "undefined" ? [] : read();
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Private mode or quota exceeded: keep the in-memory list usable.
  }
  emit();
}

// One listener for the whole page, not one per subscribed component.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    ids = read();
    emit();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const getSnapshot = () => ids;

export function useChecklist(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

type FeedbackKind = "saved" | "removed" | "cleared";

export interface ChecklistFeedback {
  kind: FeedbackKind;
  ids: string[];
  /** Original position for a single removed offer, so undo puts it back. */
  index?: number;
}

let feedback: ChecklistFeedback | null = null;
const feedbackListeners = new Set<() => void>();

function emitFeedback() {
  for (const listener of feedbackListeners) listener();
}

function setFeedback(next: ChecklistFeedback) {
  feedback = next;
  emitFeedback();
}

function subscribeFeedback(listener: () => void) {
  feedbackListeners.add(listener);
  return () => feedbackListeners.delete(listener);
}

const getFeedbackSnapshot = () => feedback;

/** Last save/remove/clear action, used by the global undo toast. */
export function useChecklistFeedback(): ChecklistFeedback | null {
  return useSyncExternalStore(subscribeFeedback, getFeedbackSnapshot, getFeedbackSnapshot);
}

export function dismissChecklistFeedback() {
  if (!feedback) return;
  feedback = null;
  emitFeedback();
}

/** Restore the previous state of the last action without emitting a new toast. */
export function undoChecklistFeedback() {
  const current = feedback;
  if (!current) return;

  if (current.kind === "saved") {
    const removed = new Set(current.ids);
    ids = ids.filter((id) => !removed.has(id));
    persist();
  } else if (current.kind === "removed" && typeof current.index === "number") {
    const restored = current.ids.filter((id) => !ids.includes(id));
    if (restored.length > 0) {
      const next = [...ids];
      next.splice(Math.min(current.index, next.length), 0, ...restored);
      ids = next;
      persist();
    }
  } else {
    const restored = current.ids.filter((id) => !ids.includes(id));
    if (restored.length > 0) {
      // Put a cleared list back in front, preserving its original order.
      ids = [...restored, ...ids];
      persist();
    }
  }

  feedback = null;
  emitFeedback();
}

export function toggleChecklist(id: string) {
  const wasSaved = ids.includes(id);
  const index = wasSaved ? ids.indexOf(id) : undefined;
  ids = wasSaved ? ids.filter((entry) => entry !== id) : [...ids, id];
  persist();
  setFeedback({ kind: wasSaved ? "removed" : "saved", ids: [id], index });
}

interface AddOptions {
  /** Suppress the toast, e.g. while importing a shared list. */
  silent?: boolean;
}

export function addToChecklist(newIds: string[], options: AddOptions = {}) {
  const added = Array.from(new Set(newIds)).filter((id) => !ids.includes(id));
  if (added.length === 0) return;

  ids = [...ids, ...added];
  persist();
  if (!options.silent) setFeedback({ kind: "saved", ids: added });
}

export function clearChecklist() {
  if (ids.length === 0) return;

  const cleared = [...ids];
  ids = [];
  persist();
  setFeedback({ kind: "cleared", ids: cleared });
}
