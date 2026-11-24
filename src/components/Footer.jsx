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
        <div>
          © {year} {t('footerLeft')}
        </div>
        <button type="button" className="footer-top" onClick={scrollToTop}>
          {t('backToTop')} ↑
        </button>
      </div>
    </footer>
  );
}
