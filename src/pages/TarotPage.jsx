import { useMemo, useState } from 'react';
import { TAROT_SUITS } from '../data/tarotDeck.js';
import { filterTarotDeck, getDailyTarotCard } from '../utils/tarotSelection.js';
import { formatApiReadingDate } from '../utils/dateUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import TarotCardView from '../components/TarotCardView.jsx';
import TarotArtwork from '../components/TarotArtwork.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';
import { localizeTarotCard } from '../i18n/readings/tarotTranslations.js';

export default function TarotPage() {
  const { now } = useCosmic();
  const { tarotHistory, saveTarot } = useUserData();
  const { lang, t } = useLanguage();
  const daily = useMemo(() => getDailyTarotCard(now), [now]);
  const displayDailyCard = useMemo(() => localizeTarotCard(daily.card, lang), [daily.card, lang]);
  const isGu = lang === 'gu';
  const isHi = lang === 'hi';
  const [revealed, setRevealed] = useState(false);
  const [activeSuit, setActiveSuit] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState(null);
  const [savingDaily, setSavingDaily] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const isDailySaved = useMemo(
    () =>
      tarotHistory.some(
        (item) =>
          item.cardId === daily.card.id &&
          item.drawDate === daily.dateKey &&
          item.orientation === 'upright'
      ),
    [tarotHistory, daily.card.id, daily.dateKey]
  );

  const handleSaveDailyTarot = async () => {
    if (savingDaily || isDailySaved) return;
    setSavingDaily(true);
    setSaveFeedback('');
    const { error } = await saveTarot({
      card: daily.card,
      drawDate: daily.dateKey,
      orientation: 'upright',
    });
    setSavingDaily(false);
    setSaveFeedback(
      error ||
        (isGu
          ? 'માય કોસ્મિક સ્પેસમાં ટેરોટ ઇતિહાસમાં સાચવ્યું.'
          : isHi
          ? 'माय कॉस्मिक स्पेस में टैरो इतिहास में सेव हो गया।'
          : 'Saved to your Tarot History in My Cosmic Space.')
    );
  };

  const filteredCards = useMemo(
    () =>
      filterTarotDeck(activeSuit, searchQuery).map((card) =>
        localizeTarotCard(card, lang)
      ),
    [activeSuit, searchQuery, lang]
  );

  const displaySelectedCard = useMemo(
    () => (selectedCard ? localizeTarotCard(selectedCard, lang) : null),
    [selectedCard, lang]
  );

  const suitLabel = (suit) => {
    if (!isGu && !isHi) return suit.label;
    const mapGu = {
      all: 'બધા (78)',
      major: 'મેજર આર્કાના (22)',
      wands: 'વોન્ડ્સ',
      cups: 'કપ્સ',
      swords: 'સ્વોર્ડ્સ',
      pentacles: 'પેન્ટાકલ્સ',
    };
    const mapHi = {
      all: 'सभी (78)',
      major: 'मेजर आर्काना (22)',
      wands: 'वांड्स',
      cups: 'कप्स',
      swords: 'स्वोर्ड्स',
      pentacles: 'पेंटाकल्स',
    };
    return (isGu ? mapGu[suit.id] : mapHi[suit.id]) || suit.label;
  };

  const formattedDate = formatApiReadingDate(daily.dateKey);

  return (
    <div className="feature-page container">
      <PageMeta
        title="Tarot Card of the Day"
        description="Draw your consistent daily Tarot card aligned to Asia/Kolkata timezone and explore the complete 78-card Major and Minor Arcana deck."
        path="/tarot"
      />
      <section className="page-hero" aria-labelledby="tarot-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">India (IST) · {formattedDate}</p>
        <h1 id="tarot-heading" className="page-title">
          {t('tarot.title')}
        </h1>
        <p className="page-subtitle">
          {t('tarot.subtitle')}
        </p>
      </section>

      <section className="tarot-daily-stage" aria-label="Daily tarot reading">
        <div className="tarot-card-column">
          <TarotCardView
            card={displayDailyCard}
            revealed={revealed}
            onToggleReveal={() => setRevealed((prev) => !prev)}
          />
          <button
            type="button"
            className="primary-cosmic-btn tarot-reveal-btn"
            onClick={() => setRevealed((prev) => !prev)}
          >
            {revealed ? t('tarot.hideBtn') : t('tarot.revealBtn')}
          </button>
        </div>

        <div className="tarot-reading-panel">
          {revealed ? (
            <>
              <div className="tarot-meta-row">
                <span className="meta-pill">
                  {daily.card.arcana === 'major'
                    ? `Major Arcana · ${daily.card.numeral}`
                    : `Minor Arcana · ${daily.card.suit}`}
                </span>
                <span className="meta-pill">Element: {daily.card.element}</span>
              </div>

              <h2 className="tarot-reading-title">{displayDailyCard.name}</h2>

              <div className="tarot-keywords">
                {daily.card.keywords.map((keyword) => (
                  <span key={keyword} className="keyword-chip">
                    {keyword}
                  </span>
                ))}
              </div>

              <div className="tarot-copy-block">
                <h3>{t('tarot.upright')}</h3>
                <p>{displayDailyCard.uprightMeaning}</p>
              </div>

              <div className="tarot-copy-block">
                <h3>{t('tarot.reflection')}</h3>
                <p>{displayDailyCard.reflection}</p>
              </div>

              <div className="tarot-affirmation-box">
                <span className="affirmation-label">{t('tarot.affirmation')}</span>
                <p>&ldquo;{displayDailyCard.affirmation}&rdquo;</p>
              </div>

              <div className="feature-save-row">
                <button
                  type="button"
                  className="secondary-cosmic-btn"
                  onClick={handleSaveDailyTarot}
                  disabled={savingDaily || isDailySaved}
                >
                  {isDailySaved
                    ? t('tarot.savedHistory')
                    : savingDaily
                    ? t('common.saving')
                    : t('tarot.saveReading')}
                </button>
                {saveFeedback && (
                  <p className="feature-save-feedback" role="status">
                    {saveFeedback}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="tarot-unrevealed-copy">
              <span className="tarot-unrevealed-star" aria-hidden="true">
                ✧
              </span>
              <h2>{t('tarot.waitingTitle')}</h2>
              <p>{t('tarot.waitingCopy', { date: formattedDate })}</p>
            </div>
          )}
        </div>
      </section>

      <p className="feature-disclaimer">{t('tarot.disclaimer')}</p>

      <section className="tarot-library" aria-labelledby="tarot-library-heading">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">
              {isGu ? 'સંપૂર્ણ 78-કાર્ડ ડેક' : isHi ? 'पूरा 78-कार्ड डेक' : 'Complete 78-Card Deck'}
            </p>
            <h2 id="tarot-library-heading" className="section-title">
              {isGu ? 'બધા કાર્ડ જુઓ' : isHi ? 'सभी कार्ड देखें' : 'Explore the Arcana'}
            </h2>
          </div>

          <input
            type="search"
            className="cosmic-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isGu ? 'કાર્ડ અથવા કીવર્ડ શોધો…' : isHi ? 'कार्ड या कीवर्ड खोजें…' : 'Search cards or keywords…'
            }
            aria-label={isGu ? 'ટેરોટ કાર્ડ શોધો' : isHi ? 'टैरो कार्ड खोजें' : 'Search tarot cards'}
          />
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter tarot cards by arcana or suit">
          {TAROT_SUITS.map((suit) => (
            <button
              key={suit.id}
              type="button"
              role="tab"
              aria-selected={activeSuit === suit.id}
              className={`filter-tab ${activeSuit === suit.id ? 'is-active' : ''}`}
              onClick={() => setActiveSuit(suit.id)}
            >
              {suitLabel(suit)}
            </button>
          ))}
        </div>

        <p className="library-count" aria-live="polite">
          {isGu
            ? `78 માંથી ${filteredCards.length} કાર્ડ દેખાઈ રહ્યા છે`
            : isHi
            ? `78 में से ${filteredCards.length} कार्ड दिख रहे हैं`
            : `Showing ${filteredCards.length} of 78 cards`}
        </p>

        {filteredCards.length === 0 ? (
          <p className="empty-filter-state">
            {isGu
              ? `“${searchQuery}” માટે કોઈ કાર્ડ મળ્યું નથી.`
              : isHi
              ? `“${searchQuery}” के लिए कोई कार्ड नहीं मिला।`
              : <>No tarot cards match &ldquo;{searchQuery}&rdquo;. Try another keyword.</>}
          </p>
        ) : (
          <div className="tarot-library-grid">
            {filteredCards.map((card) => (
              <button
                key={card.id}
                type="button"
                className={`tarot-grid-btn ${card.id === daily.card.id ? 'is-today' : ''}`}
                onClick={() => setSelectedCard(card)}
                aria-label={`Inspect ${card.name}`}
              >
                {card.id === daily.card.id && (
                  <span className="today-ribbon">
                    {isGu ? 'આજે' : isHi ? 'आज' : 'Today'}
                  </span>
                )}
                <TarotCardView card={card} compact />
              </button>
            ))}
          </div>
        )}
      </section>

      {displaySelectedCard && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tarot-modal-title"
          onClick={() => setSelectedCard(null)}
        >
          <div className="modal-card tarot-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedCard(null)}
              aria-label={isGu ? 'કાર્ડ વિગત બંધ કરો' : isHi ? 'कार्ड विवरण बंद करें' : 'Close card details'}
            >
              ×
            </button>

            <div className="tarot-modal-layout">
              <div className="tarot-modal-art">
                <TarotArtwork card={displaySelectedCard} />
              </div>

              <div className="tarot-modal-copy">
                <div className="tarot-meta-row">
                  <span className="meta-pill">
                    {displaySelectedCard.arcana === 'major'
                      ? `Major Arcana · ${displaySelectedCard.numeral}`
                      : `Minor Arcana · ${displaySelectedCard.suit}`}
                  </span>
                  <span className="meta-pill">Element: {displaySelectedCard.element}</span>
                </div>
                <h3 id="tarot-modal-title" className="tarot-reading-title">
                  {displaySelectedCard.name}
                </h3>
                <div className="tarot-keywords">
                  {displaySelectedCard.keywords.map((kw) => (
                    <span key={kw} className="keyword-chip">
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="tarot-copy-block">
                  <h4>{t('tarot.upright')}</h4>
                  <p>{displaySelectedCard.uprightMeaning}</p>
                </div>
                <div className="tarot-copy-block">
                  <h4>{t('tarot.reflection')}</h4>
                  <p>{displaySelectedCard.reflection}</p>
                </div>
                <div className="tarot-affirmation-box">
                  <span className="affirmation-label">{t('tarot.affirmation')}</span>
                  <p>&ldquo;{displaySelectedCard.affirmation}&rdquo;</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
