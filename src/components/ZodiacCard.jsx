import ZodiacGlyph from './ZodiacGlyph.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { localizeDailyReading } from '../i18n/readings/westernTranslations.js';
import { getElementLabel, getSignLabel } from '../i18n/readings/zodiacLabels.js';

export default function ZodiacCard({
  signData,
  onShareCard,
  onSaveReading,
  isSaved = false,
  isSaving = false,
  saveFeedback = '',
}) {
  const { lang, t } = useLanguage();
  const localized = localizeDailyReading(signData, lang);
  const { id, name, symbol, dateRange, element, reading } = localized;
  const displayName = getSignLabel(id, lang);
  const displayElement = getElementLabel(element, lang);
  const luckyNumbers = reading?.luckyNumbers ?? null;
  const luckyColor = reading?.luckyColor ?? null;
  const hasLuckyInfo = Boolean(luckyNumbers?.length || luckyColor);
  const canShare = Boolean(onShareCard && reading?.horoscope);
  const canSave = Boolean(onSaveReading && reading?.horoscope);

  return (
    <article
      className={`zodiac-card element-${element.toLowerCase()}`}
      aria-labelledby={`sign-title-${id}`}
    >
      <div className="card-header">
        <div className="card-identity">
          <div className="glyph-medallion">
            <ZodiacGlyph id={id} name={name} className="zodiac-glyph" />
          </div>
          <div className="card-titles">
            <h3 id={`sign-title-${id}`} className="sign-name">
              <span>{displayName}</span>
              <span className="sign-unicode" aria-hidden="true">
                {symbol}
              </span>
            </h3>
            <p className="sign-dates">{dateRange}</p>
          </div>
        </div>
        <span className="element-tag">{displayElement}</span>
      </div>

      <div className="card-divider" aria-hidden="true" />

      <div className="card-body">
        {reading?.horoscope ? (
          <p className="horoscope-text">{reading.horoscope}</p>
        ) : (
          <p className="horoscope-unavailable">
            Daily reading is not currently available for {name}.
          </p>
        )}
      </div>

      {reading?.sections && reading?.supportingFactors?.length > 0 && (
        <details className="horoscope-factors-drawer">
          <summary>{t('horoscope.viewDetails')}</summary>
          <div className="horoscope-factors-body">
            {reading.signRuler && (
              <p className="horoscope-ruler-meta">
                <strong>
                  {lang === 'gu' ? 'રાશિ સ્વામી:' : lang === 'hi' ? 'राशि स्वामी:' : 'Sign Ruler:'}
                </strong>{' '}
                {reading.signRuler.symbol}{' '}
                {reading.signRuler.name} in {reading.signRuler.signName} (
                {reading.signRuler.degree}
                {reading.signRuler.retrograde ? ' ℞' : ''}) · House{' '}
                {reading.signRuler.house}
              </p>
            )}

            <div className="horoscope-sections-list">
              {Object.entries(reading.sections)
                .filter(([key]) => key !== 'overall' && key !== 'guidance')
                .map(([key, sec]) => (
                  <div key={`${id}-sec-${key}`} className="horoscope-sub-section">
                    <h4>{sec.title}</h4>
                    <p>{sec.text}</p>
                  </div>
                ))}
            </div>

            <div className="horoscope-factor-list">
              <h4>
                {lang === 'gu'
                  ? 'ગણતરી કરેલા ગ્રહ-કારકો'
                  : lang === 'hi'
                  ? 'गणना किए गए ग्रह-कारक'
                  : 'Calculated Astronomical Factors'}
              </h4>
              <ul>
                {reading.supportingFactors.map((f) => (
                  <li key={`${id}-${f.id}`}>
                    <strong>
                      {f.planet}
                      {f.type === 'placement'
                        ? ` — ${f.degree} ${f.signName}${f.retrograde ? ' ℞' : ''} (House ${f.house})`
                        : ` — ${f.degree} ${f.aspect}${
                            f.applyingStatus ? `, ${f.applyingStatus}` : ''
                          }${f.orb != null ? `, ${f.orb}° orb` : ''} (${f.signName})`}
                    </strong>
                    <span>{f.rationale}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="horoscope-factors-note">{reading.disclaimer}</p>
          </div>
        </details>
      )}

      {hasLuckyInfo && (
        <dl className="lucky-section" aria-label={`Lucky details for ${name}`}>
          {luckyNumbers?.length > 0 && (
            <div className="lucky-item">
              <dt className="lucky-label">
                {lang === 'gu' ? 'શુભ અંક' : lang === 'hi' ? 'शुभ अंक' : 'Lucky numbers'}
              </dt>
              <dd className="lucky-value lucky-numbers">
                {luckyNumbers.map((num, index) => (
                  <span key={`${id}-num-${num}-${index}`} className="number-chip">
                    {num}
                  </span>
                ))}
              </dd>
            </div>
          )}

          {luckyColor && (
            <div className="lucky-item">
              <dt className="lucky-label">
                {lang === 'gu' ? 'શુભ રંગ' : lang === 'hi' ? 'शुभ रंग' : 'Lucky colour'}
              </dt>
              <dd className="lucky-value lucky-colour">
                {luckyColor.hex && (
                  <span
                    className="colour-swatch"
                    style={{ backgroundColor: luckyColor.hex }}
                    aria-hidden="true"
                  />
                )}
                <span>{luckyColor.name}</span>
              </dd>
            </div>
          )}
        </dl>
      )}

      {(canShare || canSave) && (
        <div className="card-share-row">
          {canSave && (
            <button
              type="button"
              className={`card-save-btn ${isSaved ? 'is-saved' : ''}`}
              onClick={() => onSaveReading(signData)}
              disabled={isSaving || isSaved}
              aria-label={
                isSaved
                  ? `${name} reading already saved`
                  : `Save daily horoscope reading for ${name}`
              }
            >
              <span>{isSaved ? t('common.saved') : isSaving ? t('common.saving') : t('common.save')}</span>
            </button>
          )}
          {canShare && (
            <button
              type="button"
              className="card-share-btn"
              onClick={() => onShareCard(id)}
              aria-label={`Create shareable horoscope card for ${name}`}
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 13V3.5M6.5 7L10 3.5L13.5 7" />
                <path d="M4 12.5V15a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 16 15v-2.5" />
              </svg>
              <span>{t('horoscope.shareCard')}</span>
            </button>
          )}
        </div>
      )}

      {saveFeedback && (
        <p className="card-save-feedback" role="status">
          {saveFeedback}
        </p>
      )}
    </article>
  );
}
