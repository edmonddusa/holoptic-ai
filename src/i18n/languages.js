// Supported languages. English lives at the site root (/pricing); every
// other language gets a URL prefix (/hu/pricing). `locale` is the Open Graph
// og:locale. Same scheme as holoptic.org.
export const DEFAULT_LANG = 'en';

export const LANGUAGES = [
  { code: 'en', locale: 'en_US' },
  { code: 'hu', locale: 'hu_HU' },
  { code: 'sv', locale: 'sv_SE' },
  { code: 'de', locale: 'de_DE' },
  { code: 'fr', locale: 'fr_FR' },
  { code: 'it', locale: 'it_IT' },
  { code: 'es', locale: 'es_ES' },
];

const CODES = new Set(LANGUAGES.map((l) => l.code));
export const isLang = (code) => CODES.has(code);

// "/hu/pricing" -> "/pricing"; "/pricing" -> "/pricing"; "/hu" -> "/"
export function stripLang(pathname) {
  const match = pathname.match(/^\/([a-z]{2})(?=\/|$)/);
  if (!match || !isLang(match[1]) || match[1] === DEFAULT_LANG) return pathname;
  return pathname.slice(3) || '/';
}

// ("hu", "/pricing") -> "/hu/pricing"; ("en", "/pricing") -> "/pricing"
export function localize(lang, path) {
  if (lang === DEFAULT_LANG) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

// The same key the site used before languages had URLs, so a visitor's
// earlier choice still applies.
const STORAGE_KEY = 'lang';

// Saved choice first, then the browser's languages, then English.
export function preferredLanguage() {
  try {
    const saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
    if (isLang(saved)) return saved;
  } catch {
    // Storage blocked: fall through to the browser language.
  }
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const code = (tag || '').slice(0, 2).toLowerCase();
    if (isLang(code)) return code;
  }
  return DEFAULT_LANG;
}

export function rememberLanguage(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Storage blocked: the choice still applies to this page via the URL.
  }
}
