import { Link, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../context/I18nContext';
import { translations } from '../i18n/translations';
import Emblem from './Emblem';

const LANGUAGES = ['en', 'hu', 'sv', 'de', 'fr', 'it', 'es'];

// Language menu, styled like the one on holoptic.org. The language is not in
// the URL here: choosing one redraws the current page in place.
function LanguageMenu() {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector('.lang-toggle')?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`lang-switch${open ? ' is-open' : ''}`} ref={ref}>
      <button
        type="button"
        className="lang-toggle"
        aria-expanded={open}
        aria-controls="lang-menu"
        aria-label={`${t('langLabel')}: ${translations[lang].langName}`}
        onClick={() => setOpen((o) => !o)}
      >
        <svg className="lang-globe" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M1.5 8h13M8 1.5c2 2 2.8 4.2 2.8 6.5S10 12.5 8 14.5M8 1.5C6 3.5 5.2 5.7 5.2 8S6 12.5 8 14.5" />
        </svg>
        <span>{lang.toUpperCase()}</span>
        <svg className="lang-caret" viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      <ul id="lang-menu" className="lang-menu" aria-label={t('langLabel')}>
        {LANGUAGES.map((code) => (
          <li key={code}>
            <button
              type="button"
              lang={code}
              aria-current={code === lang ? 'true' : undefined}
              onClick={() => {
                setLang(code);
                setOpen(false);
              }}
            >
              <span className="lang-code">{code.toUpperCase()}</span>
              <span>{translations[code].langName}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Header() {
  const { t } = useI18n();
  const location = useLocation();
  const topbarRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);

  // Pages scroll inside Layout's [data-scroll-container], not the window.
  // Turn the emblem's dial with that scroll position and slim the bar down.
  useEffect(() => {
    const scroller = document.querySelector('[data-scroll-container]');
    if (!scroller) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = scroller.scrollTop;
      setScrolled(y > 40);
      topbarRef.current?.style.setProperty('--spin', `${(y * 0.12).toFixed(1)}deg`);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, []);

  const navClass = (path) => `nav-link${location.pathname === path ? ' active' : ''}`;

  return (
    <div ref={topbarRef} className={`topbar${scrolled ? ' is-scrolled' : ''}`}>
      <div className="topbar-inner">
        <Link to="/" className="brand" aria-label="Holoptic Private AI home">
          <Emblem intro />
          <span className="brand-name">
            HOLOPTIC
            <small>PRIVATE AI</small>
          </span>
        </Link>

        <nav className="nav">
          <Link to="/" className={navClass('/')}>
            {t('navHome')}
          </Link>
          <Link to="/pricing" className={navClass('/pricing')}>
            {t('navPricing')}
          </Link>
          <Link to="/contact" className={navClass('/contact')}>
            {t('navContact')}
          </Link>
          <Link to="/contact" className="nav-quote">
            {t('navQuote')}
          </Link>
          <LanguageMenu />
        </nav>
      </div>
    </div>
  );
}
