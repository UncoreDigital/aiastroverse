import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';

export default function PrivacyPolicyPage() {
  return (
    <div className="feature-page container legal-page">
      <PageMeta
        title="Privacy Policy"
        description="How The Cosmic Daily collects, processes, stores, and protects your account information, birth details, and palm photographs."
        path="/privacy"
      />

      <section className="app-page-head" aria-labelledby="privacy-heading">
        <p className="page-eyebrow">Legal &amp; Privacy</p>
        <h1 id="privacy-heading" className="app-page-title">
          Privacy Policy
        </h1>
        <p className="app-page-sub">
          Last updated: December 31, 2026 · Plain-language overview of how your data is handled.
        </p>
      </section>

      <div className="legal-card-stack">
        <article className="insight-card">
          <h2 className="insight-title">1. Who Operates This Service</h2>
          <p>
            The Cosmic Daily is operated by{' '}
            <strong>[OWNER_LEGAL_NAME / OPERATOR — confirm before launch]</strong>, located in{' '}
            <strong>[OWNER_CITY_AND_COUNTRY — confirm before launch]</strong>. For privacy questions
            or data requests, contact{' '}
            <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">2. Information You May Provide</h2>
          <ul className="insight-list">
            <li>
              <strong>Account &amp; authentication data:</strong> Email address, optional display
              name, and authentication identifiers managed via Supabase Auth (email/password or
              Google OAuth). We never store your Google password or raw passwords in our own tables.
            </li>
            <li>
              <strong>Birth details (optional):</strong> Name/label, date of birth, time of birth
              (or unknown-time flag), birthplace (city, village, locality, taluka, district, state,
              country), geographic coordinates, and IANA timezone.
            </li>
            <li>
              <strong>Saved readings (opt-in):</strong> Daily horoscopes, tarot draws, zodiac
              compatibility reports, and palm reading interpretations that you explicitly choose to
              save to your account.
            </li>
            <li>
              <strong>Palm photographs (separate opt-in):</strong> Live camera captures or uploaded
              images. Photos are analyzed locally in your browser and are uploaded to private
              storage <em>only</em> if you check the separate photo-storage consent box.
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">3. Local-First Processing</h2>
          <p>
            Astrology calculations (Vedic Kundli, Western natal chart, daily transits, synastry,
            tarot, moon/cosmic calendars), Indian birthplace lookups, and MediaPipe palm analysis
            run directly inside your browser. Your birth details and palm photos are not sent to
            external astrology APIs, geocoding services, or advertising trackers.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">4. Camera Access &amp; Palm Image Storage</h2>
          <p>
            Camera access is requested only after you choose Live Camera and tap to start it. Live
            video frames are processed on-device and are stopped when you capture or leave the page.
            When you explicitly consent to save a palm photograph, it is stored in a{' '}
            <strong>private</strong> per-user Supabase Storage bucket (<code>palm-images</code>)
            under your account ID and accessed only through short-lived signed links.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">5. Storage, Security &amp; Access Controls</h2>
          <p>
            Account authentication, saved database records, and optional palm photos are hosted on{' '}
            <strong>Supabase</strong> (PostgreSQL + Storage). Every user-data table enforces
            PostgreSQL Row Level Security (<code>auth.uid()</code>) so signed-in accounts can
            access only their own records. All traffic runs over HTTPS. No method of online storage
            is 100% infallible, so please protect your login credentials.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">6. Cookies &amp; Browser Storage</h2>
          <p>
            We use essential browser storage (<code>localStorage</code> / <code>sessionStorage</code>)
            only to keep your Supabase session signed in, store an optional local-only birth profile
            when you opt in, and remember your intended redirect path during Google sign-in. We do
            not use third-party advertising cookies.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">7. Third-Party Services</h2>
          <ul className="insight-list">
            <li>
              <strong>Supabase</strong> — Authentication, database, and private image storage.
            </li>
            <li>
              <strong>Google OAuth</strong> — Optional sign-in with your Google account.
            </li>
            <li>
              <strong>Vercel</strong> — Static web hosting and CDN delivery.
            </li>
            <li>
              <strong>Google Fonts</strong> — Typography delivery (<code>Cormorant Garamond</code>,{' '}
              <code>Plus Jakarta Sans</code>).
            </li>
            <li>
              <strong>MediaPipe static model/WASM CDNs</strong> (<code>cdn.jsdelivr.net</code> and{' '}
              <code>storage.googleapis.com</code>) — Downloaded only to run on-device hand detection;
              your photos are never uploaded to those services.
            </li>
          </ul>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">8. Retention &amp; Deletion</h2>
          <p>
            Saved records remain in your account until you delete them from{' '}
            <strong>My Cosmic Space</strong> or delete your account. You can remove individual birth
            details, horoscopes, tarot entries, compatibility reports, and palm readings (including
            uploaded photographs) at any time. Permanent account deletion is available in Account
            Settings when the server-side deletion function is deployed, or by emailing{' '}
            <strong>[OWNER_CONTACT_EMAIL — confirm before launch]</strong>.
          </p>
        </article>

        <article className="insight-card">
          <h2 className="insight-title">9. Your Rights &amp; Updates</h2>
          <p>
            Depending on your jurisdiction (including applicable Indian data protection and privacy
            laws), you may request access, correction, export, or deletion of your personal data.
            We may update this policy before or after launch; the &ldquo;Last updated&rdquo; date
            at the top reflects the latest revision.
          </p>
          <div className="explore-meta-links" style={{ marginTop: '0.85rem' }}>
            <Link to="/terms">Terms of Use</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/">Home</Link>
          </div>
        </article>
      </div>
    </div>
  );
}
