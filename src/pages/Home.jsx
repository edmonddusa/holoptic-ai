import { Link } from 'react-router-dom';
import { useI18n } from '../context/I18nContext';
import WaveField from '../components/WaveField';

const MODEL_EXAMPLES = [
  ['DeepSeek Coder', 'Qwen2.5 Coder', 'Llama code tuned'],
  ['Llama 3', 'Qwen2.5', 'Mistral / Mixtral'],
  ['Local embeddings', 'Vector search', 'Role based access'],
];

function SectionHeading({ number, title, lead }) {
  return (
    <div className="section-heading">
      <div>
        <p className="kicker">{number}</p>
        <h2>{title}</h2>
      </div>
      <p>{lead}</p>
    </div>
  );
}

function Cards({ t, prefix, tags }) {
  return (
    <div className="card-grid">
      {[1, 2, 3].map((n, i) => (
        <article className="card" key={n}>
          <div className="card-number">0{n}</div>
          <h3>{t(`${prefix}C${n}Title`)}</h3>
          <p>{t(`${prefix}C${n}Body`)}</p>
          {tags && (
            <ul className="card-tags">
              {tags[i].map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

export default function Home() {
  const { t, lp } = useI18n();

  return (
    <main>
      <header className="hero" id="top">
        <div className="hero-lines" aria-hidden="true" />
        <div className="container hero-grid">
          <div>
            <p className="eyebrow rise">
              <span className="eyebrow-line" />
              Holoptic Private AI
            </p>
            <h1 className="rise rise-2">{t('homeTitle')}</h1>
            <p className="hero-lead rise rise-3">{t('homeLead')}</p>

            <div className="hero-actions rise rise-4">
              <Link to={lp('/contact')} className="button button-gold">
                {t('homeCta1')} <span aria-hidden="true">→</span>
              </Link>
              <Link to={lp('/pricing')} className="button button-outline">
                {t('homeCta2')}
              </Link>
            </div>

            <ul className="hero-tags rise rise-4">
              <li>{t('heroPill1')}</li>
              <li>{t('heroPill2')}</li>
              <li>{t('heroPill3')}</li>
              <li>{t('heroPill4')}</li>
            </ul>
          </div>

          <aside className="spec-card rise rise-3" aria-label={t('homeCardTitle')}>
            <div className="spec-head">
              <div>
                <p className="kicker">AI PC</p>
                <h2>{t('homeCardTitle')}</h2>
              </div>
              <img src="/assets/hardware.webp" alt="Minisforum AI PC" />
            </div>
            <ul className="spec-list">
              <li>{t('homeSpec1')}</li>
              <li>{t('homeSpec2')}</li>
              <li>{t('homeSpec3')}</li>
              <li>{t('homeSpec4')}</li>
            </ul>
            <div className="spec-prices">
              <div>
                <strong>~€3,000</strong>
                <span>{t('homePriceHw')}</span>
              </div>
              <div>
                <strong>+€600</strong>
                <span>{t('homePriceSetup')}</span>
              </div>
            </div>
            <p className="spec-foot">{t('homeCardFoot')}</p>
          </aside>
        </div>
      </header>

      <section className="section section-light section-wave" id="why">
        <WaveField className="section-wave-canvas" tone="light" />
        <div className="container">
          <SectionHeading number="01" title={t('whyTitle')} lead={t('whyLead')} />
          <Cards t={t} prefix="why" />
        </div>
      </section>

      <section className="section section-dark" id="setup">
        <div className="container">
          <SectionHeading number="02" title={t('setupTitle')} lead={t('setupLead')} />
          <Cards t={t} prefix="setup" />
        </div>
      </section>

      <section className="section section-light" id="models">
        <div className="container">
          <SectionHeading number="03" title={t('modelsTitle')} lead={t('modelsLead')} />
          <Cards t={t} prefix="models" tags={MODEL_EXAMPLES} />
          <p className="section-note">{t('modelsNote')}</p>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta-inner">
          <p>{t('homeNote')}</p>
          <Link to={lp('/contact')} className="button button-gold">
            {t('navQuote')} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
