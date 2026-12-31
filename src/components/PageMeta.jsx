import { useEffect } from 'react';
import { SITE_BASE_URL } from '../data/siteRoutes.js';

const PUBLIC_INDEXABLE_PATHS = new Set(['/about', '/contact', '/privacy', '/terms']);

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

function setCanonicalLink(href) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Lightweight per-page SEO, Open Graph, canonical, and robots updater.
 * Prevents indexing of private user dashboards, personal charts, and auth callbacks.
 */
export default function PageMeta({ title, description, path = '/', noIndex }) {
  useEffect(() => {
    const fullTitle = title.includes('The Cosmic Daily')
      ? title
      : `${title} — The Cosmic Daily`;
    const canonicalUrl = `${SITE_BASE_URL}${path}`;
    const shouldNoIndex =
      typeof noIndex === 'boolean' ? noIndex : !PUBLIC_INDEXABLE_PATHS.has(path);

    document.title = fullTitle;
    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('name', 'robots', shouldNoIndex ? 'noindex,nofollow' : 'index,follow');
    setCanonicalLink(canonicalUrl);
  }, [title, description, path, noIndex]);

  return null;
}
