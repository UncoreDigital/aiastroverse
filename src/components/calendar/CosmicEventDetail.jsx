import { Link } from 'react-router-dom';
import MoonVisual from '../MoonVisual.jsx';
import { formatApiReadingDate } from '../../utils/dateUtils.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { localizeCalendarEvent } from '../../i18n/readings/calendarTranslations.js';

const CATEGORY_LABELS_I18N = {
  en: { lunar: 'Lunar Phase', ingress: 'Sign Ingress', retrograde: 'Retrograde', aspect: 'Major Aspect' },
  gu: { lunar: 'ચંદ્ર કળા', ingress: 'રાશિ પ્રવેશ', retrograde: 'વક્રી ગતિ', aspect: 'મુખ્ય યોગ' },
  hi: { lunar: 'चंद्र कला', ingress: 'राशि प्रवेश', retrograde: 'वक्री गति', aspect: 'प्रमुख योग' },
};

export default function CosmicEventDetail({
  dateKey,
  moonDetails,
  events = [],
  activeRetrogrades = [],
  personalTransits = [],
  hasBirthProfile = false,
}) {
  const { lang, t } = useLanguage();
  return (
    <aside className="cc-detail-panel" aria-labelledby="cc-detail-heading">
      <div className="cc-detail-header">
        <div>
          <p className="feature-highlight-eyebrow">{t('calendar.selectedDay')}</p>
          <h2 id="cc-detail-heading" className="cc-detail-date">
            {formatApiReadingDate(dateKey)}
          </h2>
        </div>
        {moonDetails && (
          <div className="cc-detail-moon">
            <MoonVisual
              illumination={moonDetails.illumination}
              waxing={moonDetails.waxing}
              size={44}
              label={`${moonDetails.phaseName} (${moonDetails.illuminationPercent}%)`}
            />
            <div>
              <strong>{moonDetails.phaseName}</strong>
              <span>{moonDetails.illuminationPercent.toFixed(1)}% lit</span>
            </div>
          </div>
        )}
      </div>

      {activeRetrogrades.length > 0 && (
        <div className="cc-retro-strip">
          <span className="cc-retro-label">Retrograde on this date:</span>
          <div className="cc-retro-pills">
            {activeRetrogrades.map((planet) => (
              <span key={planet.id} className="record-badge">
                {planet.symbol} {planet.name} ℞ · {planet.signName}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Personalised transits to user's saved birth chart when available */}
      {hasBirthProfile ? (
        <div className="cc-personal-box">
          <p className="context-badge">Personalised Transit Check (From Your Birth Profile)</p>
          {personalTransits.length > 0 ? (
            <ul className="cc-personal-list">
              {personalTransits.map((tr) => (
                <li key={tr.id}>
                  <strong>
                    {tr.transitSymbol} {tr.transitBody} ({tr.transitSign}){' '}
                    {tr.aspectSymbol} {tr.aspectName} natal {tr.natalBody} ({tr.natalSign})
                  </strong>
                  <span>Orb {tr.orb}° · {tr.interpretation}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="space-muted-note">
              {lang === 'gu'
                ? 'આ તારીખે તમારા જન્મ ગ્રહો સાથે કોઈ ખાસ ગાઢ ગોચર નથી.'
                : lang === 'hi'
                ? 'इस तारीख़ पर आपके जन्म ग्रहों के साथ कोई विशेष गहरा गोचर नहीं है।'
                : 'No tight exact transits (within 2.5° orb) to your natal personal planets on this date.'}
            </p>
          )}
        </div>
      ) : (
        <div className="cc-personal-box cc-personal-prompt">
          <p>
            {lang === 'gu'
              ? 'તમારી જન્મકુંડળી મુજબ ગોચર જોવા માંગો છો? '
              : lang === 'hi'
              ? 'अपनी जन्मकुंडली के अनुसार गोचर देखना चाहते हैं? '
              : 'Want personalised transit highlights against your own birth chart? '}
            <Link to="/birth-chart" className="text-arrow-link">
              {t('nav.birthChart')} →
            </Link>
          </p>
        </div>
      )}

      {/* Calculated events on this IST date */}
      <div className="cc-events-stack">
        {events.length === 0 ? (
          <div className="cc-empty-day">
            <span aria-hidden="true">✧</span>
            <p>
              {lang === 'gu'
                ? 'આ IST તારીખે પસંદ કરેલા ફિલ્ટર મુજબ કોઈ મોટી ઘટના નથી. હાઇલાઇટ કરેલી તારીખ પસંદ કરો.'
                : lang === 'hi'
                ? 'इस IST तारीख़ पर चुने गए फ़िल्टर के अनुसार कोई बड़ी घटना नहीं है। कोई हाइलाइट की गई तारीख़ चुनें।'
                : 'No exact major events occur on this IST calendar date under the selected filter. Select a highlighted date or browse the month list below.'}
            </p>
          </div>
        ) : (
          events.map((rawEv) => {
            const ev = localizeCalendarEvent(rawEv, lang);
            return (
            <article key={ev.id} className={`cc-event-card cat-${ev.category}`}>
              <div className="cc-event-top">
                <span className={`cc-cat-tag cat-${ev.category}`}>
                  {CATEGORY_LABELS_I18N[lang]?.[ev.category] || CATEGORY_LABELS_I18N.en[ev.category] || ev.category}
                </span>
                <time dateTime={ev.dateUtcIso} className="cc-event-time">
                  {ev.timeIst}
                </time>
              </div>

              <h3 className="cc-event-title">{ev.title}</h3>

              {ev.planetLabels?.length > 0 && (
                <p className="cc-event-meta">
                  Bodies: {ev.planetLabels.join(' & ')}
                  {ev.sign?.name ? ` · ${ev.sign.name}` : ''}
                </p>
              )}

              <p>{ev.astrologyMeaning}</p>

              <p className="cc-reflection">
                <strong>{t('calendar.tryThis')}</strong> {ev.reflection}
              </p>

              <details className="horoscope-factors-drawer" style={{ marginTop: '0.55rem' }}>
                <summary>{t('common.skyDetails')}</summary>
                <div className="horoscope-factors-body">
                  <p>{ev.astronomyFact}</p>
                </div>
              </details>
            </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
