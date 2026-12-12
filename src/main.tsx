import '@fontsource-variable/inter';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import './i18n';
import './index.css';

// Normalize legacy hash routes (e.g. #/p/<slug>, #/xac-nhan/<token>, ?reset=1) into BrowserRouter paths
(() => {
  if (typeof window === 'undefined') return;
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const hash = window.location.hash;
  if (hash && hash.startsWith('#/')) {
    const target = hash.slice(1); // starts with '/'
    const cleanSearch = window.location.search.replace(/([?&])online=1(&|$)/, (_, p1, p2) =>
      p1 === '?' && p2 === '&' ? '?' : p2 === '&' ? p1 : '',
    );
    window.history.replaceState(null, '', `${base}${target}${cleanSearch}`);
  }
})();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
        <Toaster position="top-right" richColors closeButton />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
);
