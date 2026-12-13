import '@fontsource-variable/inter';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import './i18n';
import './index.css';

// iPhone/iPad tự phóng to khi chạm vào ô nhập có chữ nhỏ hơn 16px. Giao diện điện thoại dùng chữ nhỏ
// đúng ảnh mẫu, nên chặn riêng việc tự phóng to này trên iOS (người dùng vẫn chụm ngón để phóng to được).
(() => {
  if (typeof navigator === 'undefined') return;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isIos) return;
  const meta = document.querySelector('meta[name="viewport"]');
  if (meta && !/maximum-scale/.test(meta.getAttribute('content') || '')) {
    meta.setAttribute('content', `${meta.getAttribute('content')}, maximum-scale=1`);
  }
})();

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
