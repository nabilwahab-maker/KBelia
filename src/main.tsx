// Ensure window.fetch is writable and has setter for browser extension compatibility
if (typeof window !== 'undefined') {
  try {
    const origFetch = window.fetch ? window.fetch.bind(window) : null;
    let currentFetch = origFetch;
    if (typeof Window !== 'undefined' && Window.prototype) {
      try {
        Object.defineProperty(Window.prototype, 'fetch', {
          configurable: true,
          enumerable: true,
          get() {
            return currentFetch || origFetch;
          },
          set(fn) {
            currentFetch = fn;
            try {
              (window as unknown as { fetch: unknown }).fetch = fn;
            } catch (_) {}
          }
        });
      } catch (_) {}
    }
  } catch (_) {}

  // Log Google Maps Platform auth/quota notices quietly for developers without displaying public banners
  (window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
    console.warn('Google Maps authentication notice detected; map features will fall back gracefully.');
  };
  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      console.warn('Google Maps quota notice detected; suppressed from public UI.');
    }
  };
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { TextSizeProvider } from './context/TextSizeContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <TextSizeProvider>
        <App />
      </TextSizeProvider>
    </ThemeProvider>
  </StrictMode>,
);
