import { useMemo, useState } from 'react';
import { TAROT_SUITS } from '../data/tarotDeck.js';
import { filterTarotDeck, getDailyTarotCard } from '../utils/tarotSelection.js';
import { formatApiReadingDate } from '../utils/dateUtils.js';
import { useCosmic } from '../context/CosmicContext.jsx';
import { useUserData } from '../context/UserDataContext.jsx';
import PageMeta from '../components/PageMeta.jsx';
import TarotCardView from '../components/TarotCardView.jsx';
import TarotArtwork from '../components/TarotArtwork.jsx';

export default function TarotPage() {
  const { now } = useCosmic();
  const { tarotHistory, saveTarot } = useUserData();
  const daily = useMemo(() => getDailyTarotCard(now), [now]);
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
    setSaveFeedback(error || 'Saved to your Tarot History in My Cosmic Space.');
  };

  const filteredCards = useMemo(
    () => filterTarotDeck(activeSuit, searchQuery),
    [activeSuit, searchQuery]
  );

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
          Tarot Card of the Day
        </h1>
        <p className="page-subtitle">
          Draw a mindful reflection from the 78-card deck. Your daily card stays
          consistent throughout the day in India timezone (Asia/Kolkata).
        </p>
      </section>

      <section className="tarot-daily-stage" aria-label="Daily tarot reading">
        <div className="tarot-card-column">
          <TarotCardView
            card={daily.card}
            revealed={revealed}
            onToggleReveal={() => setRevealed((prev) => !prev)}
          />
          <button
            type="button"
            className="primary-cosmic-btn tarot-reveal-btn"
            onClick={() => setRevealed((prev) => !prev)}
          >
            {revealed ? 'Turn Card Face Down' : 'Reveal Card of the Day'}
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

              <h2 className="tarot-reading-title">{daily.card.name}</h2>

              <div className="tarot-keywords">
                {daily.card.keywords.map((keyword) => (
                  <span key={keyword} className="keyword-chip">
                    {keyword}
                  </span>
                ))}
              </div>

              <div className="tarot-copy-block">
                <h3>Upright Meaning</h3>
                <p>{daily.card.uprightMeaning}</p>
              </div>

              <div className="tarot-copy-block">
                <h3>Daily Reflection</h3>
                <p>{daily.card.reflection}</p>
              </div>

              <div className="tarot-affirmation-box">
                <span className="affirmation-label">Daily Affirmation</span>
                <p>&ldquo;{daily.card.affirmation}&rdquo;</p>
              </div>

              <div className="feature-save-row">
                <button
                  type="button"
                  className="secondary-cosmic-btn"
                  onClick={handleSaveDailyTarot}
                  disabled={savingDaily || isDailySaved}
                >
                  {isDailySaved
                    ? 'Saved to Tarot History ✓'
                    : savingDaily
                    ? 'Saving reading…'
                    : 'Save Reading'}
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
              <h2>Your daily card is waiting</h2>
              <p>
                Take a steady breath and think of one gentle intention for your
                day. When you are ready, reveal the card drawn for{' '}
                <strong>{formattedDate}</strong>.
              </p>
              <p className="tarot-note">
                Same date in Asia/Kolkata always reveals the same card—even if
                you refresh the page.
              </p>
            </div>
          )}
        </div>
      </section>

      <p className="feature-disclaimer">
        Tarot cards are offered as contemplative prompts and symbolic storytelling,
        not guaranteed predictions.
      </p>

      <section className="tarot-library" aria-labelledby="tarot-library-heading">
        <div className="section-heading-row">
          <div>
            <p className="section-eyebrow">Complete 78-Card Deck</p>
            <h2 id="tarot-library-heading" className="section-title">
              Explore the Arcana
            </h2>
          </div>

          <input
            type="search"
            className="cosmic-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cards or keywords…"
            aria-label="Search tarot cards"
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
              {suit.label}
            </button>
          ))}
        </div>

        <p className="library-count" aria-live="polite">
          Showing {filteredCards.length} of 78 cards
        </p>

        {filteredCards.length === 0 ? (
          <p className="empty-filter-state">
            No tarot cards match &ldquo;{searchQuery}&rdquo;. Try another keyword.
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
                  <span className="today-ribbon">Today</span>
                )}
                <TarotCardView card={card} compact />
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedCard && (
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
              aria-label="Close card details"
            >
              ×
            </button>

            <div className="tarot-modal-layout">
              <div className="tarot-modal-art">
                <TarotArtwork card={selectedCard} />
              </div>

              <div className="tarot-modal-copy">
                <div className="tarot-meta-row">
                  <span className="meta-pill">
                    {selectedCard.arcana === 'major'
                      ? `Major Arcana · ${selectedCard.numeral}`
                      : `Minor Arcana · ${selectedCard.suit}`}
                  </span>
                  <span className="meta-pill">Element: {selectedCard.element}</span>
                </div>
                <h3 id="tarot-modal-title" className="tarot-reading-title">
                  {selectedCard.name}
                </h3>
                <div className="tarot-keywords">
                  {selectedCard.keywords.map((kw) => (
                    <span key={kw} className="keyword-chip">
                      {kw}
                    </span>
                  ))}
                </div>
                <div className="tarot-copy-block">
                  <h4>Upright Meaning</h4>
                  <p>{selectedCard.uprightMeaning}</p>
                </div>
                <div className="tarot-copy-block">
                  <h4>Reflection</h4>
                  <p>{selectedCard.reflection}</p>
                </div>
                <div className="tarot-affirmation-box">
                  <span className="affirmation-label">Affirmation</span>
                  <p>&ldquo;{selectedCard.affirmation}&rdquo;</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
