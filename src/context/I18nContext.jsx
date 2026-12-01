import { createContext, useContext, useEffect, useMemo } from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { translations } from '../i18n/translations';
import Layout from '../components/Layout';
import {
  DEFAULT_LANG,
  LANGUAGES,
  isLang,
  localize,
  preferredLanguage,
  stripLang,
} from '../i18n/languages';

export const SITE = 'https://ai.holoptic.org';

const I18nContext = createContext(null);

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside a language route');
  return context;
}

// t('key') for one language: missing keys fall back to English, and a key
// missing everywhere shows as its name, which makes gaps easy to spot.
export function translator(lang) {
  const dict = translations[lang] || translations.en;
  return (key) => dict[key] ?? translations.en[key] ?? key;
}

// Which translation keys hold each page's search title and description.
const META = { '/': 'Home', '/pricing': 'Pricing', '/contact': 'Contact' };

// The <head> facts for one page: title, description, canonical URL and the
// hreflang alternates. Shared by the browser and the build-time pre-render.
export function pageHead(lang, basePath) {
  const t = translator(lang);
  const page = META[basePath] ?? 'Home';
  return {
    lang,
    title: t(`meta${page}Title`),
    description: t(`meta${page}Desc`),
    locale: LANGUAGES.find((l) => l.code === lang).locale,
    otherLocales: LANGUAGES.filter((l) => l.code !== lang).map((l) => l.locale),
    canonical: SITE + localize(lang, basePath),
    alternates: [
      ...LANGUAGES.map((l) => [l.code, SITE + localize(l.code, basePath)]),
      ['x-default', SITE + basePath],
    ],
  };
}

function setMeta(name, content, attr = 'name') {
  document.querySelector(`meta[${attr}="${name}"]`)?.setAttribute('content', content);
}

function setLink(rel, href) {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

// Keeps <html lang>, the title, description, canonical URL and hreflang
// alternates in step with the page and language. The pre-rendered HTML
// already carries the same tags for the first page.
function useDocumentLanguage(lang, basePath) {
  useEffect(() => {
    const head = pageHead(lang, basePath);
    document.documentElement.lang = lang;
    document.title = head.title;
    setMeta('description', head.description);
    setMeta('og:url', head.canonical, 'property');
    setMeta('og:locale', head.locale, 'property');
    setMeta('og:title', head.title, 'property');
    setMeta('og:description', head.description, 'property');
    setMeta('twitter:title', head.title);
    setMeta('twitter:description', head.description);
    setLink('canonical', head.canonical);
    document.querySelectorAll('link[data-hreflang]').forEach((el) => el.remove());
    for (const [code, href] of head.alternates) {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = code;
      link.href = href;
      link.dataset.hreflang = '';
      document.head.appendChild(link);
    }
  }, [lang, basePath]);
}

// Search engine and link-preview bots, by user agent.
const CRAWLER =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|outbrain|pinterest|vkshare|w3c_validator|whatsapp|telegram|skype|lighthouse|headless/i;
const isCrawler = () => CRAWLER.test(navigator.userAgent || '');

// Detection runs once per page load, on the first English URL a visitor opens.
let detectionDone = false;

// The language a first visit to this English (unprefixed) URL should switch
// to, or null. Never during the build-time pre-render, which has no visitor,
// and never for crawlers: they must get the page at the URL they asked for.
// main.jsx asks too, to know whether the pre-rendered page can be kept.
export function detectedLanguage(prefix) {
  if (detectionDone || prefix !== undefined || typeof window === 'undefined' || isCrawler()) return null;
  const preferred = preferredLanguage();
  return preferred !== DEFAULT_LANG ? preferred : null;
}

// The element for every route: works out the language from the URL prefix,
// redirects where needed, and provides t() to the page.
export function LangLayout() {
  const { lang: prefix } = useParams();
  const { pathname, search, hash } = useLocation();
  const basePath = stripLang(pathname);
  const lang = prefix === undefined ? DEFAULT_LANG : prefix;
  const valid = prefix === undefined || (isLang(prefix) && prefix !== DEFAULT_LANG);

  // A visitor arriving on an English URL with a different saved or browser
  // language is sent to that language before anything renders. Only the very
  // first render of the page load checks, so choosing English later sticks.
  const detected = detectedLanguage(prefix);
  useEffect(() => {
    detectionDone = true;
  }, []);

  const current = valid ? lang : DEFAULT_LANG;
  const value = useMemo(
    () => ({ lang: current, t: translator(current), lp: (path) => localize(current, path) }),
    [current],
  );
  useDocumentLanguage(current, basePath);

  if (prefix === DEFAULT_LANG) {
    // /en/pricing -> /pricing
    return <Navigate to={(stripLang(pathname.replace(/^\/en(?=\/|$)/, '') || '/')) + search + hash} replace />;
  }
  if (!valid) return <Navigate to="/" replace />;
  if (detected) return <Navigate to={localize(detected, basePath) + search + hash} replace />;

  return (
    <I18nContext.Provider value={value}>
      <Layout />
    </I18nContext.Provider>
  );
}
