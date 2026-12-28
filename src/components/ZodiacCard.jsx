import ZodiacGlyph from './ZodiacGlyph.jsx';

export default function ZodiacCard({ signData }) {
  const { id, name, symbol, dateRange, element, reading } = signData;
  const luckyNumbers = reading?.luckyNumbers ?? null;
  const luckyColor = reading?.luckyColor ?? null;
  const hasLuckyInfo = Boolean(luckyNumbers?.length || luckyColor);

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
              <span>{name}</span>
              <span className="sign-unicode" aria-hidden="true">
                {symbol}
              </span>
            </h3>
            <p className="sign-dates">{dateRange}</p>
          </div>
        </div>
        <span className="element-tag">{element}</span>
      </div>

      <div className="card-divider" aria-hidden="true" />

      <div className="card-body">
        {reading?.horoscope ? (
          <p className="horoscope-text">{reading.horoscope}</p>
        ) : (
          <p className="horoscope-unavailable">
            Daily reading is not currently available from the source for {name}.
          </p>
        )}
      </div>

      {hasLuckyInfo && (
        <dl className="lucky-section" aria-label={`Lucky details for ${name}`}>
          {luckyNumbers?.length > 0 && (
            <div className="lucky-item">
              <dt className="lucky-label">Lucky numbers</dt>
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
              <dt className="lucky-label">Lucky colour</dt>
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
    </article>
  );
}
