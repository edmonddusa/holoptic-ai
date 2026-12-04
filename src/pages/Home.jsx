import { Link } from 'react-router-dom';
import { useI18n } from '../context/I18nContext';
import WaveField from '../components/WaveField';

const MODEL_EXAMPLES = [
  ['Qwen3 Coder Next', 'Qwen3 Coder 30B-A3B', 'Devstral 2 123B', 'GLM-4.7 Flash', 'DeepSeek Coder V2 Lite'],
  ['Qwen3.8 Flash Next', 'Qwen3.6 35B-A3B', 'Qwen3.5 122B-A10B', 'gpt-oss-120b', 'Gemma 4 31B', 'GLM-4 32B'],
  ['Local embeddings', 'Vector search', 'MCP servers', 'Role based access'],
  ['ComfyUI', 'Text to image', 'Image editing'],
];

// Only the third card (languages) carries tags.
const INTEG_TAGS = [[], [], ['Rust', 'Java', 'Kotlin', 'TypeScript']];

const iconProps = {
  width: 56,
  height: 56,
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const SETUP_ICONS = [
  // Ethernet cable plugging into the machine
  <svg key="plug" {...iconProps}>
    <rect x="28" y="8" width="16" height="32" rx="2" />
    <circle cx="36" cy="14" r="1" />
    <path d="M32 32h8M32 35h8" />
    <rect x="15" y="18" width="11" height="10" rx="1" />
    <path d="M26 20.5h2M26 23h2M26 25.5h2" />
    <path d="M15 23h-4c-4 0-7 3-7 7v12" />
  </svg>,
  // Laptop and phone using it through a browser
  <svg key="devices" {...iconProps}>
    <rect x="6" y="10" width="26" height="18" rx="1.5" />
    <path d="M2 34h34l-3-6H5z" />
    <rect x="35" y="20" width="11" height="20" rx="2" />
    <path d="M39 36h3" />
    <path d="M11 16h16M11 21h10" />
  </svg>,
  // Shield over a crossed-out globe: no internet exposure
  <svg key="isolated" {...iconProps}>
    <path d="M24 4l16 6v11c0 10-7 18-16 22C15 39 8 31 8 21V10z" />
    <circle cx="24" cy="22" r="8" />
    <path d="M16 22h16M24 14c-3 3-3 13 0 16M24 14c3 3 3 13 0 16" />
    <path d="M16 31l16-18" />
  </svg>,
];

const WHY_ICONS = [
  // Document locked inside the network
  <svg key="privacy" {...iconProps}>
    <path d="M10 4h18l8 8v14" />
    <path d="M28 4v8h8" />
    <path d="M10 4v36h16" />
    <path d="M15 17h14M15 23h14M15 29h8" />
    <rect x="29" y="33" width="14" height="11" rx="1.5" />
    <path d="M32 33v-3a4 4 0 0 1 8 0v3" />
  </svg>,
  // One-time cost stays flat while recurring API bills keep rising
  <svg key="cost" {...iconProps}>
    <path d="M6 4v38h38" />
    <path d="M10 38l32-28" strokeDasharray="2 3" />
    <path d="M10 38V24h32" strokeWidth="2" />
  </svg>,
  // Wi-Fi crossed out: keeps working with no internet
  <svg key="offline" {...iconProps}>
    <path d="M6 18a26 26 0 0 1 36 0" />
    <path d="M12 25a17 17 0 0 1 24 0" />
    <path d="M18 32a8 8 0 0 1 12 0" />
    <circle cx="24" cy="38" r="1.5" />
    <path d="M8 6l32 36" />
  </svg>,
];

const INTEG_ICONS = [
  // AI node wired to the systems around it
  <svg key="systems" {...iconProps}>
    <circle cx="24" cy="24" r="6" />
    <rect x="4" y="5" width="10" height="8" rx="1" />
    <rect x="34" y="5" width="10" height="8" rx="1" />
    <rect x="4" y="35" width="10" height="8" rx="1" />
    <rect x="34" y="35" width="10" height="8" rx="1" />
    <path d="M14 13l5.5 6.5M34 13l-5.5 6.5M14 35l5.5-6.5M34 35l-5.5-6.5" />
  </svg>,
  // Office box on the left, cloud on the right, one link between them
  <svg key="local-cloud" {...iconProps}>
    <path d="M4 40V22l9-7 9 7v18z" />
    <path d="M10 40v-8h6v8" />
    <path d="M30 26h12a5 5 0 0 0-1-9.9 7 7 0 0 0-13.5 1.4A4.3 4.3 0 0 0 30 26z" />
    <path d="M22 32h8l6-6" strokeDasharray="2 3" />
  </svg>,
  // Source code brackets
  <svg key="code" {...iconProps}>
    <rect x="4" y="8" width="40" height="32" rx="2" />
    <path d="M4 15h40" />
    <path d="M18 22l-6 6 6 6M30 22l6 6-6 6M26 21l-4 14" />
  </svg>,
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

function Cards({ t, prefix, tags, icons, steps, count = 3 }) {
  return (
    <div className={['card-grid', count === 4 && 'card-grid-four', steps && 'card-grid-steps'].filter(Boolean).join(' ')}>
      {Array.from({ length: count }, (_, i) => i + 1).map((n, i) => (
        <article className="card" key={n}>
          <div className="card-number">0{n}</div>
          {icons && <div className="card-icon">{icons[i]}</div>}
          <h3>{t(`${prefix}C${n}Title`)}</h3>
          <p>{t(`${prefix}C${n}Body`)}</p>
          {tags?.[i]?.length > 0 && (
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
          <Cards t={t} prefix="why" icons={WHY_ICONS} />
        </div>
      </section>

      <section className="section section-dark" id="setup">
        <div className="container">
          <SectionHeading number="02" title={t('setupTitle')} lead={t('setupLead')} />
          <Cards t={t} prefix="setup" icons={SETUP_ICONS} steps />
        </div>
      </section>

      <section className="section section-light" id="models">
        <div className="container">
          <SectionHeading number="03" title={t('modelsTitle')} lead={t('modelsLead')} />
          <Cards t={t} prefix="models" tags={MODEL_EXAMPLES} count={4} />
          <p className="section-note">{t('modelsNote')}</p>
        </div>
      </section>

      <section className="section section-dark" id="integrations">
        <div className="container">
          <SectionHeading number="04" title={t('integTitle')} lead={t('integLead')} />
          <Cards t={t} prefix="integ" icons={INTEG_ICONS} tags={INTEG_TAGS} />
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
