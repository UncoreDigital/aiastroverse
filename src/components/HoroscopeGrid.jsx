import ZodiacCard from './ZodiacCard.jsx';
import { formatApiReadingDate } from '../utils/dateUtils.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function HoroscopeGrid({
  readings,
  apiDate,
  localDateKey,
  missingSigns,
  onShareCard,
  onSaveReading,
  savedSignIds,
  savingSignId,
  saveFeedbackBySign,
}) {
  const { t } = useLanguage();
  const formattedApiDate = apiDate ? formatApiReadingDate(apiDate) : '';
  const datesDiffer = Boolean(apiDate && localDateKey && apiDate !== localDateKey);

  return (
    <section
      className="zodiac-section"
      id="zodiac-readings"
      aria-labelledby="readings-heading"
    >
      <div className="container">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">{t('horoscope.eyebrow')}</p>
            <h2 id="readings-heading" className="section-title">
              {t('horoscope.sectionTitle')}
            </h2>
          </div>

          {apiDate && (
            <p className="section-date-badge">
              {t('horoscope.readingFor')}{' '}
              <time dateTime={apiDate}>{formattedApiDate}</time>
              {datesDiffer ? ' (IST)' : ''}
            </p>
          )}
        </div>

        {missingSigns?.length > 0 && (
          <p className="partial-warning" role="status">
            Some signs did not include a reading in the latest response:{' '}
            {missingSigns.join(', ')}.
          </p>
        )}

        <div className="zodiac-grid">
          {readings.map((signData) => (
            <ZodiacCard
              key={signData.id}
              signData={signData}
              onShareCard={onShareCard}
              onSaveReading={onSaveReading}
              isSaved={Boolean(savedSignIds?.has(signData.id))}
              isSaving={savingSignId === signData.id}
              saveFeedback={saveFeedbackBySign?.[signData.id] || ''}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
