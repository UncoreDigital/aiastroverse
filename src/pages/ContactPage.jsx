import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export const OWNER_CONTACT_EMAIL = '[OWNER_CONTACT_EMAIL]';
export const OWNER_SUPPORT_URL = '[OWNER_SUPPORT_URL]';

export default function ContactPage() {
  const emailConfigured = !OWNER_CONTACT_EMAIL.startsWith('[');
  const supportUrlConfigured = !OWNER_SUPPORT_URL.startsWith('[');

  return (
    <div className="feature-page container">
      <PageMeta
        title="Contact"
        description="Reach The Cosmic Daily team for support, privacy requests, bug reports, or birthplace corrections."
        path="/contact"
      />

      <section className="app-page-head" aria-labelledby="contact-heading">
        <p className="page-eyebrow">Support</p>
        <h1 id="contact-heading" className="app-page-title">
          Contact The Cosmic Daily
        </h1>
        <p className="app-page-sub">
          Questions about your account, privacy, a bug, or a missing birthplace? Reach us directly—we do not embed third-party tracking contact forms.
        </p>
      </section>

      <div className="editorial-article-grid">
        <article className="insight-card">
          <h2 className="insight-title">Email Support &amp; Privacy Requests</h2>
          {emailConfigured ? (
            <p>
              Email us at{' '}
              <a className="legal-inline-link" href={`mailto:${OWNER_CONTACT_EMAIL}`}>
                {OWNER_CONTACT_EMAIL}
              </a>{' '}
              for support, data access, or account deletion requests.
            </p>
          ) : (
            <p>
              Support email:{' '}
              <strong>[OWNER_CONTACT_EMAIL — owner must replace before public launch]</strong>.
              Use this address for account support, privacy requests, bug reports, and birthplace
              corrections.
            </p>
          )}
          <p className="space-muted-note" style={{ marginTop: '0.65rem' }}>
            Please never email your password or unnecessary sensitive documents.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">Bug Reports &amp; Missing Places</h2>
          <p>
            When reporting a chart discrepancy, timezone issue, or missing village/locality, include
            the date, approximate time zone, and place name (avoid sharing private birth data you
            prefer to keep confidential).
          </p>
          {supportUrlConfigured ? (
            <p style={{ marginTop: '0.65rem' }}>
              Issue tracker:{' '}
              <a
                className="legal-inline-link"
                href={OWNER_SUPPORT_URL}
                target="_blank"
                rel="noreferrer"
              >
                {OWNER_SUPPORT_URL}
              </a>
            </p>
          ) : (
            <p className="space-muted-note" style={{ marginTop: '0.65rem' }}>
              Optional support/repository link:{' '}
              <strong>[OWNER_SUPPORT_URL — optional, confirm before launch]</strong>.
            </p>
          )}
        </article>
      </div>

      <div className="explore-meta-links" style={{ marginTop: '1.25rem' }}>
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Use</Link>
        <Link to="/about">About</Link>
        <Link to="/">Home</Link>
      </div>
    </div>
  );
}
