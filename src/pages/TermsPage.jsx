import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function TermsPage() {
  const { lang, t } = useLanguage();
  const isGu = lang === 'gu';
  const isHi = lang === 'hi';

  return (
    <div className="feature-page container legal-page">
      <PageMeta
        title={t('legal.termsTitle')}
        description="Terms governing the use of The Cosmic Daily, including traditional astrology and palmistry disclaimers, user responsibilities, and liability limits."
        path="/terms"
      />

      <section className="app-page-head" aria-labelledby="terms-heading">
        <p className="page-eyebrow">{t('legal.termsEyebrow')}</p>
        <h1 id="terms-heading" className="app-page-title">
          {t('legal.termsTitle')}
        </h1>
        <p className="app-page-sub">{t('legal.termsSub')}</p>
      </section>

      <div className="legal-card-stack">
        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS1Title')}</h2>
          <p>
            {isGu ? (
              <>
                The Cosmic Daily જ્યોતિષ ચાર્ટ, દૈનિક રાશિફળ, ટેરોટ કાર્ડ, ચંદ્ર/કોસ્મિક
                કેલેન્ડર અને ડિવાઇસ પર ચાલતી હસ્તરેખા સુવિધાઓ આપે છે, જેનું સંચાલન{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>{' '}
                કરે છે. આ સાઇટનો ઉપયોગ કરીને તમે આ શરતો અને અમારી{' '}
                <Link to="/privacy">{t('common.privacy')}</Link> સાથે સહમત થાઓ છો.
              </>
            ) : isHi ? (
              <>
                The Cosmic Daily ज्योतिष चार्ट, दैनिक राशिफल, टैरो कार्ड, चंद्र/कॉस्मिक
                कैलेंडर और डिवाइस पर चलने वाली हस्तरेखा सुविधाएँ देता है, जिसका संचालन{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>{' '}
                करता है। इस साइट का उपयोग करके आप इन शर्तों और हमारी{' '}
                <Link to="/privacy">{t('common.privacy')}</Link> से सहमत होते हैं।
              </>
            ) : (
              <>
                The Cosmic Daily provides astrology charts, daily horoscope reflections, tarot draws,
                lunar/cosmic calendars, and experimental on-device palm-reading features operated by{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>. By accessing or
                creating an account, you agree to these Terms and our{' '}
                <Link to="/privacy">Privacy Policy</Link>.
              </>
            )}
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS2Title')}</h2>
          <p>{t('legal.termsS2Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS3Title')}</h2>
          <p>{t('legal.termsS3Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS4Title')}</h2>
          <p>{t('legal.termsS4Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS5Title')}</h2>
          <p>{t('legal.termsS5Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS6Title')}</h2>
          <p>{t('legal.termsS6Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.termsS7Title')}</h2>
          <p>
            {isGu ? (
              <>
                લાગુ કાયદો અને ન્યાયક્ષેત્ર:{' '}
                <strong>[OWNER_JURISDICTION — confirm before launch]</strong>. આ શરતો
                વિશે કોઈ પ્રશ્ન હોય તો સંપર્ક કરો:{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            ) : isHi ? (
              <>
                लागू कानून और न्यायक्षेत्र:{' '}
                <strong>[OWNER_JURISDICTION — confirm before launch]</strong>। इन शर्तों
                से जुड़ा कोई प्रश्न हो तो संपर्क करें:{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            ) : (
              <>
                Governing law and jurisdiction:{' '}
                <strong>[OWNER_JURISDICTION — confirm before launch]</strong>. For questions regarding
                these Terms, contact{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            )}
          </p>
          <div className="explore-meta-links" style={{ marginTop: '0.85rem' }}>
            <Link to="/privacy">{t('common.privacy')}</Link>
            <Link to="/contact">{t('common.contact')}</Link>
            <Link to="/">{t('nav.home')}</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
