import { useSyncExternalStore } from "react";

const STORAGE_KEY = "studenta:checklist";

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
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

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      ids = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getChecklist(): string[] {
  return ids;
}

export function useChecklist(): string[] {
  return useSyncExternalStore(subscribe, getChecklist, getChecklist);
}

export function toggleChecklist(id: string) {
  ids = ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id];
  persist();
}

export function addToChecklist(newIds: string[]) {
  if (newIds.length === 0) return;
  const next = new Set(ids);
  for (const id of newIds) next.add(id);
  ids = Array.from(next);
  persist();
}

export function removeFromChecklist(id: string) {
  if (!ids.includes(id)) return;
  ids = ids.filter((entry) => entry !== id);
  persist();
}

export function clearChecklist() {
  if (ids.length === 0) return;
  ids = [];
  persist();
}

export function setChecklist(next: string[]) {
  ids = Array.from(new Set(next));
  persist();
}
