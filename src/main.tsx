import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Self-hosted fonts (bundled by Vite, no external requests).
import '@fontsource-variable/fraunces/wght.css';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/dm-sans/index.css';
import '@fontsource/tiro-devanagari-sanskrit/devanagari-400.css';
import './index.css';

import App from './App';
import { ThemeProvider } from './context/ThemeContext';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root was not found');

createRoot(container).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

// Progressive Web App: register the service worker for production builds only,
// so local development is never served stale caches.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl).catch((error: unknown) => {
      // Registration can fail in private windows or when the site is not on HTTPS; the app still works.
      console.warn('Sāra: service worker registration failed.', error);
    });
  });
}
