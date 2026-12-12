import { StrictMode, useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { LocaleProvider } from "./i18n/locale";
import { parseLocation, routePath, useLocation, type AppLocation } from "./lib/router";
import { loadPage } from "./pages/load";
import "./index.css";

function Root({
  initialLocation,
  initialPage,
}: {
  initialLocation: AppLocation;
  initialPage: ReactNode;
}) {
  const location = useLocation();
  const [page, setPage] = useState(initialPage);
  // The first page is already loaded, so hydrating finds the same tree the
  // prerenderer wrote. Later route changes load their chunk first.
  const loaded = useRef(routePath(initialLocation.route, initialLocation.locale));

  useEffect(() => {
    const key = routePath(location.route, location.locale);
    if (key === loaded.current) return;
    loaded.current = key;
    let live = true;
    loadPage(location).then((next) => {
      if (live) setPage(next);
    });
    return () => {
      live = false;
    };
  }, [location]);

  return (
    <LocaleProvider locale={location.locale}>
      <App page={page} />
    </LocaleProvider>
  );
}

const container = document.getElementById("root")!;
const initialLocation = parseLocation();

loadPage(initialLocation).then((initialPage) => {
  const app = (
    <StrictMode>
      <Root initialLocation={initialLocation} initialPage={initialPage} />
    </StrictMode>
  );

  // Prerendered routes ship real HTML; hydrate it. Dev and query variants
  // start from an empty container and render from scratch.
  if (container.hasChildNodes()) {
    hydrateRoot(container, app);
  } else {
    createRoot(container).render(app);
  }
});
