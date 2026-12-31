import { Component } from 'react';

/**
 * Application-wide React Error Boundary preventing unexpected rendering errors
 * from collapsing the entire SPA into a blank white screen.
 * Intentionally hides internal stack traces and implementation details.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally avoid logging sensitive user inputs or birth/palm details.
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  handleGoHome = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="auth-shell">
        <div className="starfield starfield-far" aria-hidden="true" />
        <div className="starfield starfield-near" aria-hidden="true" />
        <div className="cosmic-nebula" aria-hidden="true" />
        <main className="auth-card auth-callback-card" role="alert">
          <div className="auth-notice-state">
            <div className="auth-notice-emblem" aria-hidden="true">✧</div>
            <h1 className="auth-card-title">Something went wrong</h1>
            <p className="auth-card-subtitle">
              This view ran into an unexpected display error. Your saved account
              data has not been changed.
            </p>
            <div className="error-boundary-actions">
              <button
                type="button"
                className="primary-cosmic-btn"
                onClick={this.handleRetry}
              >
                Try Again
              </button>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={this.handleGoHome}
              >
                Return Home
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }
}
