import { useI18n } from '../context/I18nContext';

export default function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    document.querySelector('[data-scroll-container]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        {/* The year is baked in at build time; after New Year it may differ
            from the visitor's until the next deploy, which is fine. */}
        <div suppressHydrationWarning>
          © {year} {t('footerLeft')}
        </div>
        <button type="button" className="footer-top" onClick={scrollToTop}>
          {t('backToTop')} ↑
        </button>
      </div>
    </footer>
  );
}
