import { useEffect, useState } from "react";

/**
 * Keep in sync with the pre-paint script in index.html, which reads the same
 * key before React runs.
 */
export const THEME_KEY = "theme";

function readDark(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(THEME_KEY) === "dark";
  } catch {
    // Storage blocked: keep the light default.
    return false;
  }
}

/**
 * Reads the dark class on <html>, so any part of the page can follow the
 * theme no matter which component changed it.
 */
export function useIsDark(): boolean {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return dark;
}

/** Dark mode state for the whole page. One owner, applied on <html>. */
export function useTheme() {
  const [dark, setDark] = useState(readDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {
      // Private mode: the class still applies for this page view.
    }
  }, [dark]);

  return { dark, toggle: () => setDark((current) => !current) };
}
