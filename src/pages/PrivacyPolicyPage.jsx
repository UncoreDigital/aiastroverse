import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function PrivacyPolicyPage() {
  const { lang, t } = useLanguage();
  const isGu = lang === 'gu';
  const isHi = lang === 'hi';

  return (
    <div className="feature-page container legal-page">
      <PageMeta
        title={t('legal.privacyTitle')}
        description="How The Cosmic Daily collects, processes, stores, and protects your account information, birth details, and palm photographs."
        path="/privacy"
      />

      <section className="app-page-head" aria-labelledby="privacy-heading">
        <p className="page-eyebrow">{t('legal.privacyEyebrow')}</p>
        <h1 id="privacy-heading" className="app-page-title">
          {t('legal.privacyTitle')}
        </h1>
        <p className="app-page-sub">{t('legal.privacySub')}</p>
      </section>

      <div className="legal-card-stack">
        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS1Title')}</h2>
          <p>
            {isGu ? (
              <>
                The Cosmic Daily નું સંચાલન{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>{' '}
                દ્વારા કરવામાં આવે છે, જે{' '}
                <strong>[OWNER_CITY_AND_COUNTRY — confirm before launch]</strong> ખાતે
                સ્થિત છે. પ્રાઇવસી સંબંધિત પ્રશ્નો અથવા ડેટા વિનંતીઓ માટે સંપર્ક કરો:{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            ) : isHi ? (
              <>
                The Cosmic Daily का संचालन{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>{' '}
                द्वारा किया जाता है, जो{' '}
                <strong>[OWNER_CITY_AND_COUNTRY — confirm before launch]</strong> में
                स्थित है। प्राइवेसी से जुड़े सवालों या डेटा अनुरोधों के लिए संपर्क करें:{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            ) : (
              <>
                The Cosmic Daily is operated by{' '}
                <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>, located in{' '}
                <strong>[OWNER_CITY_AND_COUNTRY — confirm before launch]</strong>. For privacy questions
                or data requests, contact{' '}
                <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
              </>
            )}
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS2Title')}</h2>
          <ul className="insight-list">
            <li>
              {isGu ? (
                <>
                  <strong>એકાઉન્ટ અને લોગિન માહિતી:</strong> ઇમેઇલ, વૈકલ્પિક નામ અને
                  Supabase Auth (ઇમેઇલ/પાસવર્ડ અથવા Google OAuth) દ્વારા મેનેજ થતી
                  ઓળખ માહિતી. અમે ક્યારેય તમારો Google પાસવર્ડ કે સીધો પાસવર્ડ અમારા
                  ટેબલમાં સાચવતા નથી.
                </>
              ) : isHi ? (
                <>
                  <strong>अकाउंट और लॉगिन जानकारी:</strong> ईमेल, वैकल्पिक नाम और
                  Supabase Auth (ईमेल/पासवर्ड या Google OAuth) द्वारा प्रबंधित पहचान
                  जानकारी। हम कभी भी आपका Google पासवर्ड या असली पासवर्ड अपनी तालिकाओं
                  में नहीं रखते।
                </>
              ) : (
                <>
                  <strong>Account &amp; authentication data:</strong> Email address, optional display
                  name, and authentication identifiers managed via Supabase Auth (email/password or
                  Google OAuth). We never store your Google password or raw passwords in our own tables.
                </>
              )}
            </li>
            <li>
              {isGu ? (
                <>
                  <strong>જન્મ વિગતો (વૈકલ્પિક):</strong> નામ, જન્મ તારીખ, જન્મ સમય
                  (અથવા સમય ખબર નથી એવો વિકલ્પ), જન્મસ્થળ (શહેર, ગામ, વિસ્તાર, તાલુકો,
                  જિલ્લો, રાજ્ય, દેશ), ભૌગોલિક કોઓર્ડિનેટ્સ અને IANA ટાઇમઝોન.
                </>
              ) : isHi ? (
                <>
                  <strong>जन्म विवरण (वैकल्पिक):</strong> नाम, जन्म तिथि, जन्म समय
                  (या समय पता नहीं वाला विकल्प), जन्मस्थान (शहर, गाँव, इलाका, तहसील,
                  ज़िला, राज्य, देश), भौगोलिक कोऑर्डिनेट्स और IANA टाइमज़ोन।
                </>
              ) : (
                <>
                  <strong>Birth details (optional):</strong> Name/label, date of birth, time of birth
                  (or unknown-time flag), birthplace (city, village, locality, taluka, district, state,
                  country), geographic coordinates, and IANA timezone.
                </>
              )}
            </li>
            <li>
              {isGu ? (
                <>
                  <strong>સાચવેલા રીડિંગ્સ (તમારી પસંદગીથી):</strong> દૈનિક રાશિફળ,
                  ટેરોટ કાર્ડ, રાશિ મેળાપ રિપોર્ટ અને હસ્તરેખા વિશ્લેષણ જે તમે જાતે
                  તમારા એકાઉન્ટમાં સાચવવાનું પસંદ કરો છો.
                </>
              ) : isHi ? (
                <>
                  <strong>सेव की गई रीडिंग्स (आपकी पसंद से):</strong> दैनिक राशिफल,
                  टैरो कार्ड, राशि मिलान रिपोर्ट और हस्तरेखा विश्लेषण जिन्हें आप स्वयं
                  अपने अकाउंट में सेव करने का विकल्प चुनते हैं।
                </>
              ) : (
                <>
                  <strong>Saved readings (opt-in):</strong> Daily horoscopes, tarot draws, zodiac
                  compatibility reports, and palm reading interpretations that you explicitly choose to
                  save to your account.
                </>
              )}
            </li>
            <li>
              {isGu ? (
                <>
                  <strong>હથેળીના ફોટા (અલગ સંમતિથી):</strong> લાઇવ કેમેરા કે અપલોડ
                  કરેલા ફોટા. ફોટા તમારા બ્રાઉઝરમાં જ સ્થાનિક રીતે ચકાસાય છે અને માત્ર
                  તમે અલગ સંમતિ બોક્સ પર ટિક કરો તો જ ખાનગી સ્ટોરેજમાં અપલોડ થાય છે.
                </>
              ) : isHi ? (
                <>
                  <strong>हथेली की तस्वीरें (अलग सहमति से):</strong> लाइव कैमरा या अपलोड
                  की गई तस्वीरें। तस्वीरें आपके ब्राउज़र में ही स्थानीय रूप से विश्लेषित
                  होती हैं और तभी निजी स्टोरेज में अपलोड होती हैं जब आप अलग सहमति बॉक्स
                  को चुनते हैं।
                </>
              ) : (
                <>
                  <strong>Palm photographs (separate opt-in):</strong> Live camera captures or uploaded
                  images. Photos are analyzed locally in your browser and are uploaded to private
                  storage <em>only</em> if you check the separate photo-storage consent box.
                </>
              )}
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS3Title')}</h2>
          <p>{t('legal.privacyS3Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS4Title')}</h2>
          <p>{t('legal.privacyS4Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS5Title')}</h2>
          <p>{t('legal.privacyS5Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS6Title')}</h2>
          <p>{t('legal.privacyS6Body')}</p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS7Title')}</h2>
          <ul className="insight-list">
            <li>
              <strong>Supabase</strong> —{' '}
              {isGu
                ? 'લોગિન, ડેટાબેઝ અને ખાનગી ફોટો સ્ટોરેજ.'
                : isHi
                ? 'लॉगिन, डेटाबेस और निजी फ़ोटो स्टोरेज।'
                : 'Authentication, database, and private image storage.'}
            </li>
            <li>
              <strong>Google OAuth</strong> —{' '}
              {isGu
                ? 'તમારા Google એકાઉન્ટ વડે વૈકલ્પિક સાઇન-ઇન.'
                : isHi
                ? 'आपके Google अकाउंट से वैकल्पिक साइन-इन।'
                : 'Optional sign-in with your Google account.'}
            </li>
            <li>
              <strong>Vercel</strong> —{' '}
              {isGu
                ? 'વેબસાઇટ હોસ્ટિંગ અને ઝડપી CDN વિતરણ.'
                : isHi
                ? 'वेबसाइट होस्टिंग और CDN डिलीवरी।'
                : 'Static web hosting and CDN delivery.'}
            </li>
            <li>
              <strong>Google Fonts</strong> —{' '}
              {isGu ? (
                <>
                  ફોન્ટ ડિલિવરી (<code>Cormorant Garamond</code>, <code>Plus Jakarta Sans</code>,{' '}
                  <code>Noto Sans Gujarati</code>, <code>Noto Sans Devanagari</code>).
                </>
              ) : isHi ? (
                <>
                  फ़ॉन्ट डिलीवरी (<code>Cormorant Garamond</code>, <code>Plus Jakarta Sans</code>,{' '}
                  <code>Noto Sans Gujarati</code>, <code>Noto Sans Devanagari</code>)।
                </>
              ) : (
                <>
                  Typography delivery (<code>Cormorant Garamond</code>,{' '}
                  <code>Plus Jakarta Sans</code>).
                </>
              )}
            </li>
            <li>
              <strong>MediaPipe static model/WASM CDNs</strong> (<code>cdn.jsdelivr.net</code>,{' '}
              <code>storage.googleapis.com</code>) —{' '}
              {isGu
                ? 'માત્ર ડિવાઇસ પર હાથ ઓળખવા માટે મોડેલ ડાઉનલોડ થાય છે; તમારા ફોટા ક્યારેય ત્યાં અપલોડ થતા નથી.'
                : isHi
                ? 'केवल डिवाइस पर हाथ पहचानने के लिए मॉडल डाउनलोड होते हैं; आपकी तस्वीरें कभी वहाँ अपलोड नहीं होतीं।'
                : 'Downloaded only to run on-device hand detection; your photos are never uploaded to those services.'}
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS8Title')}</h2>
          <p>
            {t('legal.privacyS8Body')}{' '}
            <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">{t('legal.privacyS9Title')}</h2>
          <p>{t('legal.privacyS9Body')}</p>
          <div className="explore-meta-links" style={{ marginTop: '0.85rem' }}>
            <Link to="/terms">{t('common.terms')}</Link>
            <Link to="/contact">{t('common.contact')}</Link>
            <Link to="/">{t('nav.home')}</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
