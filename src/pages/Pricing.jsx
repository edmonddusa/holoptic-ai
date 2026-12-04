import { Link } from 'react-router-dom';
import { useI18n } from '../context/I18nContext';

export default function Pricing() {
  const { t, lp } = useI18n();

  return (
    <main>
      <header className="page-hero" id="top">
        <div className="hero-lines" aria-hidden="true" />
        <div className="container">
          <p className="eyebrow rise">
            <span className="eyebrow-line" />
            Holoptic Private AI
          </p>
          <h1 className="rise rise-2">{t('pricingTitle')}</h1>
          <p className="lead rise rise-3">{t('pricingLead')}</p>
        </div>
      </header>

      <section className="section section-light">
        <div className="container plan-grid">
          <article className="plan">
            <p className="kicker">01</p>
            <h2>{t('pricingP1Title')}</h2>
            <p>{t('pricingP1Lead')}</p>
            <ul className="check-list">
              <li>{t('pricingP1L1')}</li>
              <li>{t('pricingP1L2')}</li>
              <li>{t('pricingP1L3')}</li>
              <li>{t('pricingP1L4')}</li>
              <li>{t('pricingP1L5')}</li>
            </ul>
            <Link to={lp('/contact')} className="button button-gold">
              {t('navQuote')} <span aria-hidden="true">→</span>
            </Link>
          </article>

          <article className="plan">
            <p className="kicker">02</p>
            <h2>{t('pricingP2Title')}</h2>
            <p>{t('pricingP2Lead')}</p>
            <ul className="check-list">
              <li>{t('pricingP2L1')}</li>
              <li>{t('pricingP2L2')}</li>
              <li>{t('pricingP2L3')}</li>
              <li>{t('pricingP2L4')}</li>
            </ul>
            <Link className="button button-line" to={`${lp('/')}#models`}>
              {t('modelsTitle')}
            </Link>
          </article>

          <article className="plan">
            <p className="kicker">03</p>
            <h2>{t('pricingP3Title')}</h2>
            <p>{t('pricingP3Lead')}</p>
            <ul className="check-list">
              <li>{t('pricingP3L1')}</li>
              <li>{t('pricingP3L2')}</li>
              <li>{t('pricingP3L3')}</li>
              <li>{t('pricingP3L4')}</li>
            </ul>
            <Link to={lp('/contact')} className="button button-gold">
              {t('navQuote')} <span aria-hidden="true">→</span>
            </Link>
          </article>
        </div>
      </section>
    </main>
  );
}
