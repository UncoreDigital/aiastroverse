import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer app-footer">
      <div className="container app-footer-inner">
        <div className="app-footer-links">
          <Link to="/explore">{t('common.explore')}</Link>
          <Link to="/about">{t('common.about')}</Link>
          <Link to="/contact">{t('common.contact')}</Link>
          <Link to="/privacy">{t('common.privacy')}</Link>
          <Link to="/terms">{t('common.terms')}</Link>
        </div>
        <p className="app-footer-copy">{t('common.footerCopy')}</p>
      </div>
    </footer>
  );
}
