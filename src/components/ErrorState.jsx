export default function ErrorState({ message, onRetry, isRetrying }) {
  return (
    <section
      className="zodiac-section"
      id="zodiac-readings"
      aria-labelledby="error-heading"
    >
      <div className="container">
        <div className="error-card" role="alert">
          <div className="error-emblem" aria-hidden="true">
            ✧
          </div>
          <h2 id="error-heading" className="error-title">
            The stars are temporarily obscured
          </h2>
          <p className="error-message">
            {message ||
              'We could not load today’s horoscopes right now. Please try again in a moment.'}
          </p>
          <button
            type="button"
            className="retry-btn"
            onClick={onRetry}
            disabled={isRetrying}
          >
            {isRetrying ? 'Trying again…' : 'Try again'}
          </button>
        </div>
      </div>
    </section>
  );
}
