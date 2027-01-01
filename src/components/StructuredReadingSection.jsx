import { useLanguage } from '../i18n/LanguageContext.jsx';

/**
 * Consistent 6-part plain-language reading card (A–F):
 *   A. What this means for you (main prose)
 *   B. How this may show up in your life (conditional everyday examples)
 *   C. Your natural strengths
 *   D. What you may need to work on (constructive, non-fear-based)
 *   F. What you can do with this information (practical step)
 *   E. Why your chart suggests this (expandable secondary technical evidence)
 */
export default function StructuredReadingSection({
  title,
  meaning,
  examples = [],
  strengths = [],
  workOn = '',
  action = '',
  why = '',
  fact = '',
  facts = [],
  limitation = '',
  headingLevel = 'h2',
}) {
  const { t } = useLanguage();
  const Heading = headingLevel;
  const allFacts = [
    ...(fact ? [fact] : []),
    ...(Array.isArray(facts) ? facts.filter(Boolean) : []),
  ];
  const hasWhy = Boolean(why || allFacts.length > 0);

  return (
    <article className="insight-card reading-structured">
      <Heading className="insight-title">{title}</Heading>

      {meaning && (
        <div className="reading-block">
          <span className="reading-block-label">{t('readingFormat.whatItMeans')}</span>
          <p>{meaning}</p>
        </div>
      )}

      {examples.length > 0 && (
        <div className="reading-block">
          <span className="reading-block-label">{t('readingFormat.howItShowsUp')}</span>
          <ul className="reading-examples">
            {examples.map((ex, i) => (
              <li key={`ex-${i}`}>{ex}</li>
            ))}
          </ul>
        </div>
      )}

      {strengths.length > 0 && (
        <div className="reading-block">
          <span className="reading-block-label">{t('readingFormat.naturalStrengths')}</span>
          <ul className="reading-strengths-list">
            {strengths.map((s, i) => (
              <li key={`st-${i}`}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {workOn && (
        <div className="reading-block reading-workon-box">
          <span className="reading-block-label">{t('readingFormat.workOn')}</span>
          <p>{workOn}</p>
        </div>
      )}

      {action && (
        <div className="reading-block reading-action-box">
          <span className="reading-block-label">{t('readingFormat.whatYouCanDo')}</span>
          <p>{action}</p>
        </div>
      )}

      {limitation && (
        <p className="space-muted-note">{limitation}</p>
      )}

      {hasWhy && (
        <details className="horoscope-factors-drawer reading-why-drawer">
          <summary>{t('readingFormat.whyChartSuggests')}</summary>
          <div className="horoscope-factors-body">
            {why && <p className="reading-why-text">{why}</p>}
            {allFacts.length > 0 && (
              <ul className="reading-facts-list">
                {allFacts.map((item, idx) => (
                  <li key={`fact-${idx}`}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </details>
      )}
    </article>
  );
}
