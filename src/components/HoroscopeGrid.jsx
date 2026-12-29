import ZodiacCard from './ZodiacCard.jsx';
import { formatApiReadingDate } from '../utils/dateUtils.js';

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
            <p className="section-eyebrow">The Twelve Sun Signs</p>
            <h2 id="readings-heading" className="section-title">
              Daily Readings
            </h2>
          </div>

          {apiDate && (
            <p className="section-date-badge">
              Reading for{' '}
              <time dateTime={apiDate}>{formattedApiDate}</time>
              {datesDiffer ? ' (API date)' : ''}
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
