import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { applyTheme, loadInitialTheme } from './lib/theme';
import App from './App.tsx';
import './index.css';

// Apply saved theme before first paint to avoid flash
applyTheme(loadInitialTheme());

// Silently auto-update service worker when new version is deployed to GitHub Pages
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
