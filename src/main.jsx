import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { detectedLanguage } from './context/I18nContext';
import { isLang, DEFAULT_LANG } from './i18n/languages';
import './index.css';

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Pre-rendered pages (scripts/prerender.mjs) are hydrated: React takes over
// the HTML that is already on screen instead of drawing it again, so nothing
// flashes and the entrance animations don't restart. The page is drawn fresh
// when there is nothing to keep (the dev server, the 404 shell) or when the
// visitor is about to be sent to their language, whose page differs from the
// English one in the HTML.
const prefix = location.pathname.match(/^\/([a-z]{2})(?=\/|$)/)?.[1];
const urlLang = isLang(prefix) && prefix !== DEFAULT_LANG ? prefix : undefined;
if (root.hasChildNodes() && !detectedLanguage(urlLang)) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}
