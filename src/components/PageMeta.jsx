import { useEffect } from 'react';
import { SITE_BASE_URL } from '../data/siteRoutes.js';

function setMetaTag(attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Lightweight per-page SEO & Open Graph updater using standard DOM APIs
 * (zero extra dependencies required).
 */
export default function PageMeta({ title, description, path = '/' }) {
  useEffect(() => {
    const fullTitle = title.includes('The Cosmic Daily')
      ? title
      : `${title} — The Cosmic Daily`;

    document.title = fullTitle;
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
    }
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', `${SITE_BASE_URL}${path}`);
  }, [title, description, path]);

  return null;
}
