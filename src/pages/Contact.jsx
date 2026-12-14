import { useState } from 'react';
import { useI18n } from '../context/I18nContext';
import PhoneDots from '../components/PhoneDots';

const EMAIL = 'eddie@holoptic.org';

// Puts a mailto link where the text says {email}.
function withEmail(text, email) {
  const [before, after = ''] = text.split('{email}');
  return (
    <>
      {before}
      <a href={`mailto:${email}`}>{email}</a>
      {after}
    </>
  );
}

export default function Contact() {
  const { t } = useI18n();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) throw new Error(`Form submit failed: ${res.status}`);

      setSubmitted(true);
      form.reset();
    } catch (err) {
      console.error(err);
      alert('Sorry—something went wrong sending the form. Please try again or email us directly.');
    }
  };

  return (
    <main>
      <header className="page-hero" id="top">
        <div className="hero-lines" aria-hidden="true" />
        <div className="container">
          <p className="eyebrow rise">
            <span className="eyebrow-line" />
            Holoptic Private AI
          </p>
          <h1 className="rise rise-2">{t('contactTitle')}</h1>
          <p className="lead rise rise-3">{t('contactLead')}</p>
        </div>
      </header>

      <section className="section contact-section">
        <div className="container contact-stage">
          <div className="contact-panel">
            <div className="contact-phone">
              <PhoneDots words={[t('phoneTalk')]} className="contact-phone-dots" />
            </div>
            <form
              id="leadForm"
              className="contact-form"
              action="https://formspree.io/f/maqdeebp"
              method="POST"
              onSubmit={handleSubmit}
            >
              <input type="hidden" name="source" value="ai.holoptic.org" />
              <input name="name" required placeholder={t('formName')} aria-label={t('formName')} />
              <input name="company" placeholder={t('formCompany')} aria-label={t('formCompany')} />
              <input
                name="email"
                type="email"
                required
                placeholder={t('formEmail')}
                aria-label={t('formEmail')}
              />
              <input name="phone" placeholder={t('formPhone')} aria-label={t('formPhone')} />
              <textarea
                className="full"
                name="message"
                placeholder={t('formMsg')}
                aria-label={t('formMsg')}
              />
              <div className="full form-actions">
                <button className="button button-gold" type="submit">
                  {t('formSend')} <span aria-hidden="true">→</span>
                </button>
                <p>
                  {t('formEmailDirect')} <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </p>
              </div>
              <p className="full form-privacy">{withEmail(t('formPrivacy'), EMAIL)}</p>
            </form>

            {submitted && (
              <div className="form-done" role="status">
                <h3>{t('formThanksTitle')}</h3>
                <p>{t('formThanksBody')}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
