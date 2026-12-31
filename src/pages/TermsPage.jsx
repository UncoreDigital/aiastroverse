import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function TermsPage() {
  return (
    <div className="feature-page container legal-page">
      <PageMeta
        title="Terms of Use"
        description="Terms governing the use of The Cosmic Daily, including traditional astrology and palmistry disclaimers, user responsibilities, and liability limits."
        path="/terms"
      />

      <section className="app-page-head" aria-labelledby="terms-heading">
        <p className="page-eyebrow">Legal</p>
        <h1 id="terms-heading" className="app-page-title">
          Terms of Use
        </h1>
        <p className="app-page-sub">
          Last updated: December 31, 2026 · Please read these terms before using The Cosmic Daily.
        </p>
      </section>

      <div className="legal-card-stack">
        <article className="insight-card">
          <h2 className="insight-title">1. Nature of the Service</h2>
          <p>
            The Cosmic Daily provides astrology charts, daily horoscope reflections, tarot draws,
            lunar/cosmic calendars, and experimental on-device palm-reading features operated by{' '}
            <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>. By accessing or
            creating an account, you agree to these Terms and our{' '}
            <Link to="/privacy">Privacy Policy</Link>.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">2. Traditional Interpretations &amp; No Guarantees</h2>
          <ul className="insight-list">
            <li>
              While astronomical positions and lunar phases are computed mathematically via{' '}
              <code>astronomy-engine</code>, astrological, tarot, and palmistry interpretations are
              traditional symbolic frameworks offered strictly for personal reflection and
              entertainment.
            </li>
            <li>
              We make <strong>no guarantee</strong> of predictive accuracy, relationship outcomes,
              career results, or future events.
            </li>
            <li>
              Nothing in this application constitutes{' '}
              <strong>medical, psychological, legal, tax, or financial advice</strong>. Always
              consult qualified professionals for important real-world decisions.
            </li>
            <li>
              Palm-line detection is an experimental classical image-processing method—not a
              biometric, forensic, or medical diagnostic tool.
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">3. Accounts &amp; Security</h2>
          <p>
            You are responsible for maintaining the confidentiality of your login credentials and
            for all activity under your account. Provide accurate email details for account recovery
            and notify us promptly if you suspect unauthorized access.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">4. Acceptable Use</h2>
          <p>
            You agree not to misuse the service, upload unlawful or non-consensual images of other
            people, attempt to bypass authentication or Row Level Security, scrape or disrupt the
            service, or reverse-engineer infrastructure outside normal browser use.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">5. Intellectual Property &amp; Open Data Credits</h2>
          <p>
            Original application code, visual design, and editorial copy belong to{' '}
            <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>. Third-party open
            datasets and libraries remain under their respective licenses, including{' '}
            <code>astronomy-engine</code> (MIT), <code>tz-lookup</code> (CC0-1.0),{' '}
            <code>@mediapipe/tasks-vision</code> (Apache-2.0), GeoNames (CC-BY-4.0), and
            OpenStreetMap (ODbL-1.0).
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">6. Availability, Suspension &amp; Liability</h2>
          <p>
            The service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
            warranties of uninterrupted uptime or error-free output. We may update, suspend, or
            discontinue features or accounts that violate these Terms. To the fullest extent
            permitted by applicable law, the operator is not liable for indirect, incidental, or
            consequential damages arising from reliance on astrology, tarot, or palmistry content.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">7. Governing Law &amp; Contact</h2>
          <p>
            Governing law and jurisdiction:{' '}
            <strong>[OWNER_JURISDICTION — confirm before launch]</strong>. For questions regarding
            these Terms, contact{' '}
            <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
          </p>
          <div className="explore-meta-links" style={{ marginTop: '0.85rem' }}>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/">Home</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
