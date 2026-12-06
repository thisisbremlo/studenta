import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>
);
