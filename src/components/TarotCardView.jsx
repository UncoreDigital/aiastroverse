import TarotArtwork from './TarotArtwork.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function TarotCardView({
  card,
  revealed = true,
  onToggleReveal,
  compact = false,
}) {
  const { lang } = useLanguage();
  const isGu = lang === 'gu';
  const isHi = lang === 'hi';

  if (compact) {
    return (
      <div className="tarot-mini-card">
        <TarotArtwork card={card} compact />
        <div className="tarot-mini-meta">
          <span className="tarot-mini-arcana">
            {card.arcana === 'major' ? `Major · ${card.numeral}` : card.suit}
          </span>
          <h3 className="tarot-mini-name">{card.name}</h3>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`tarot-flip-scene ${revealed ? 'is-revealed' : ''}`}
      onClick={onToggleReveal}
      aria-label={
        revealed
          ? `${card.name} revealed. Activate to flip card face down.`
          : 'Reveal your Tarot Card of the Day'
      }
      aria-pressed={revealed}
    >
      <div className="tarot-flip-inner">
        <div className="tarot-face tarot-face-back" aria-hidden={revealed}>
          <div className="tarot-back-frame">
            <span className="tarot-back-star">✦</span>
            <p className="tarot-back-label">
              {isGu ? 'ખોલવા માટે ટૅપ કરો' : isHi ? 'खोलने के लिए टैप करें' : 'Tap to Reveal'}
            </p>
            <p className="tarot-back-sub">
              {isGu ? 'આજનું કાર્ડ' : isHi ? 'आज का कार्ड' : 'Card of the Day'}
            </p>
            <span className="tarot-back-orbit" />
          </div>
        </div>

        <div className="tarot-face tarot-face-front" aria-hidden={!revealed}>
          <TarotArtwork card={card} />
          <div className="tarot-front-caption">
            <span className="tarot-caption-arcana">
              {card.arcana === 'major'
                ? `Major Arcana · ${card.numeral}`
                : `${card.element} · ${card.suit}`}
            </span>
            <h2 className="tarot-caption-name">{card.name}</h2>
          </div>
        </div>
      </div>
    </button>
  );
}
