import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import { LocaleProvider } from './i18n/locale';
import { useLocation } from './lib/router';
import './index.css';

function Root() {
  const location = useLocation();

  return (
    <LocaleProvider locale={location.locale}>
      <App location={location} />
    </LocaleProvider>
  );
}

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <Root />
  </StrictMode>
);

// Prerendered routes ship real HTML; hydrate it. Dev and query variants
// start from an empty container and render from scratch.
if (container.hasChildNodes()) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
