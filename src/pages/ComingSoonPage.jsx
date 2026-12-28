import { Link, useParams } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { ACADEMY_BY_SLUG, ACADEMY_LESSONS } from '../data/siteRoutes.js';
import NotFoundPage from './NotFoundPage.jsx';

/**
 * Honest placeholder for Stages 2–6 routes so navigation links work cleanly
 * without ever presenting unfinished placeholders as completed features.
 */
export default function ComingSoonPage({
  title,
  stageLabel,
  description,
  plannedHighlights = [],
  path,
  showAcademyIndex = false,
  isAcademyArticle = false,
}) {
  const { slug } = useParams();

  if (isAcademyArticle) {
    const lesson = ACADEMY_BY_SLUG.get(slug);
    if (!lesson) {
      return <NotFoundPage />;
    }

    return (
      <div className="feature-page container">
        <PageMeta
          title={`${lesson.title} — Astrology Academy`}
          description={lesson.summary}
          path={`/learn/${lesson.slug}`}
        />

        <section className="page-hero" aria-labelledby="coming-heading">
          <div className="hero-ornament" aria-hidden="true">
            <span className="ornament-line" />
            <span className="ornament-star">✦</span>
            <span className="ornament-line" />
          </div>
          <p className="page-eyebrow">Astrology Academy · Stage 5 Planned Lesson</p>
          <h1 id="coming-heading" className="page-title">
            {lesson.title}
          </h1>
          <p className="page-subtitle">{lesson.summary}</p>
        </section>

        <div className="coming-soon-panel">
          <span className="meta-pill">In Development · Stage 5</span>
          <p>
            This full editorial lesson is scheduled for Stage 5 of The Cosmic
            Daily expansion. In the meantime, explore the interactive tools
            already live on the site.
          </p>
          <div className="home-inline-actions">
            <Link to="/learn" className="secondary-cosmic-btn">
              ← Back to Academy Syllabus
            </Link>
            <Link to="/birth-chart" className="primary-cosmic-btn">
              Explore My Cosmic Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="feature-page container">
      <PageMeta title={title} description={description} path={path} />

      <section className="page-hero" aria-labelledby="coming-heading">
        <div className="hero-ornament" aria-hidden="true">
          <span className="ornament-line" />
          <span className="ornament-star">✦</span>
          <span className="ornament-line" />
        </div>
        <p className="page-eyebrow">{stageLabel}</p>
        <h1 id="coming-heading" className="page-title">
          {title}
        </h1>
        <p className="page-subtitle">{description}</p>
      </section>

      <div className="coming-soon-panel">
        <span className="meta-pill">Coming Soon · Not Yet Implemented</span>
        <p>
          This dedicated route is wired and ready as part of our staged rollout.
          Full functionality is intentionally held back until its dedicated build
          and verification stage.
        </p>

        {plannedHighlights.length > 0 && (
          <ul className="insight-list coming-soon-list">
            {plannedHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        <div className="home-inline-actions">
          <Link to="/horoscope" className="primary-cosmic-btn">
            Read Daily Horoscopes
          </Link>
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            My Cosmic Profile
          </Link>
          <Link to="/moon" className="secondary-cosmic-btn">
            Moon Calendar
          </Link>
        </div>
      </div>

      {showAcademyIndex && (
        <section className="academy-syllabus-section" aria-labelledby="syllabus-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">Planned Curriculum</p>
              <h2 id="syllabus-heading" className="section-title">
                10 Astrology Academy Lessons
              </h2>
            </div>
          </div>

          <div className="academy-preview-grid">
            {ACADEMY_LESSONS.map((lesson, idx) => (
              <Link
                key={lesson.slug}
                to={`/learn/${lesson.slug}`}
                className="academy-preview-card"
              >
                <span className="feature-highlight-eyebrow">
                  Lesson {idx + 1} · {lesson.category}
                </span>
                <h3>{lesson.title}</h3>
                <p>{lesson.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
