import { Link, useParams } from 'react-router-dom';
import PageMeta from '../components/PageMeta.jsx';
import { ACADEMY_BY_SLUG, ACADEMY_LESSONS } from '../data/siteRoutes.js';
import NotFoundPage from './NotFoundPage.jsx';
import { useLanguage } from '../i18n/LanguageContext.jsx';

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
  const { lang, t } = useLanguage();
  const isGu = lang === 'gu';
  const isHi = lang === 'hi';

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
          <span className="meta-pill">
            {isGu ? 'વિકાસ હેઠળ' : isHi ? 'विकास जारी' : 'In Development · Stage 5'}
          </span>
          <p>
            {isGu
              ? 'આ પાઠ આવનારા અપડેટ માટે આયોજિત છે. ત્યાં સુધી તમે અમારા અન્ય લાઇવ ટૂલ્સ વાપરી શકો છો.'
              : isHi
              ? 'यह पाठ आने वाले अपडेट के लिए योजना में है। तब तक आप हमारे अन्य लाइव टूल्स का उपयोग कर सकते हैं।'
              : 'This full editorial lesson is scheduled for Stage 5 of The Cosmic Daily expansion. In the meantime, explore the interactive tools already live on the site.'}
          </p>
          <div className="home-inline-actions">
            <Link to="/learn" className="secondary-cosmic-btn">
              {isGu ? '← એકેડેમી પર પાછા જાઓ' : isHi ? '← एकेडमी पर वापस जाएँ' : '← Back to Academy Syllabus'}
            </Link>
            <Link to="/birth-chart" className="primary-cosmic-btn">
              {t('nav.birthChart')}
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
        <span className="meta-pill">
          {isGu ? 'ટૂંક સમયમાં આવી રહ્યું છે' : isHi ? 'जल्द आ रहा है' : 'Coming Soon · Not Yet Implemented'}
        </span>
        <p>
          {isGu
            ? 'આ સુવિધા આવનારા અપડેટમાં ઉમેરાશે. ત્યાં સુધી અમારા લાઇવ ટૂલ્સ જુઓ.'
            : isHi
            ? 'यह सुविधा आने वाले अपडेट में जोड़ी जाएगी। तब तक हमारे लाइव टूल्स देखें।'
            : 'This route is planned for an upcoming stage. In the meantime, explore our active tools below.'}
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
            {t('nav.horoscope')}
          </Link>
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            {t('nav.birthChart')}
          </Link>
          <Link to="/moon" className="secondary-cosmic-btn">
            {t('nav.moonCalendar')}
          </Link>
        </div>
      </div>

      {showAcademyIndex && (
        <section className="academy-syllabus-section" aria-labelledby="syllabus-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-eyebrow">
                {isGu ? 'આયોજિત અભ્યાસક્રમ' : isHi ? 'योजनाबद्ध पाठ्यक्रम' : 'Planned Curriculum'}
              </p>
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
