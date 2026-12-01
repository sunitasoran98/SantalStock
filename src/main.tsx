import {createRoot} from 'react-dom/client';
import App from './App.tsx';
// Self-hosted fonts (no Google Fonts request): each file loads only when its script appears on the page.
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/noto-sans-devanagari/wght.css';
import '@fontsource-variable/noto-sans-ol-chiki/wght.css';
import '@fontsource/dm-serif-display/latin-400.css';
import './index.css';
import { initPwa } from './lib/pwa';

// After a new deploy, an open tab may ask for old file names that no longer exist.
// Instead of a blank white page, reload once to get the new version.
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  const k = 'ss-reloaded-at';
  const last = Number(sessionStorage.getItem(k) || 0);
  if (Date.now() - last > 30000) {
    sessionStorage.setItem(k, String(Date.now()));
    window.location.reload();
  }
});


initPwa();

createRoot(document.getElementById('root')!).render(<App />);
