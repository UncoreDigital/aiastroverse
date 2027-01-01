import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './locales/en.js';
import gu from './locales/gu.js';
import hi from './locales/hi.js';

export const LANGUAGE_STORAGE_KEY = 'the-cosmic-daily:lang:v1';

export const SUPPORTED_LANGUAGES = Object.freeze([
  { code: 'en', label: 'English', shortLabel: 'EN', locale: 'en-IN' },
  { code: 'gu', label: 'ગુજરાતી', shortLabel: 'ગુજ', locale: 'gu-IN' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हि', locale: 'hi-IN' },
]);

const DICTIONARIES = Object.freeze({ en, gu, hi });

function readStoredLanguage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'en';
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === 'en' || raw === 'gu' || raw === 'hi') return raw;
  } catch {
    // Ignore storage access errors (private browsing / sandboxed iframes).
  }
  return 'en';
}

function resolveKey(dict, key) {
  if (!dict || !key) return undefined;
  if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
  const parts = String(key).split('.');
  let cur = dict;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, part)) {
      cur = cur[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

function interpolate(template, vars) {
  if (typeof template !== 'string' || !vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) && vars[name] != null
      ? String(vars[name])
      : match
  );
}

export function translate(lang, key, vars) {
  const activeDict = DICTIONARIES[lang] || DICTIONARIES.en;
  const val = resolveKey(activeDict, key);
  if (typeof val === 'string') return interpolate(val, vars);
  const fallback = resolveKey(DICTIONARIES.en, key);
  if (typeof fallback === 'string') return interpolate(fallback, vars);
  return key;
}

const defaultValue = {
  lang: 'en',
  locale: 'en-IN',
  setLanguage: () => {},
  t: (key, vars) => translate('en', key, vars),
  formatDate: (date, opts) => {
    if (!date) return '';
    try {
      return new Intl.DateTimeFormat('en-IN', opts).format(new Date(date));
    } catch {
      return String(date);
    }
  },
};

const LanguageContext = createContext(defaultValue);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readStoredLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      }
    } catch {
      // Ignore storage write failures.
    }
  }, [lang]);

  const setLanguage = useCallback((nextLang) => {
    if (nextLang === 'en' || nextLang === 'gu' || nextLang === 'hi') {
      setLangState(nextLang);
    }
  }, []);

  const locale = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.locale || 'en-IN',
    [lang]
  );

  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);

  const formatDate = useCallback(
    (date, opts = { day: 'numeric', month: 'long', year: 'numeric' }) => {
      if (!date) return '';
      try {
        const d = date instanceof Date ? date : new Date(date);
        if (Number.isNaN(d.getTime())) return String(date);
        return new Intl.DateTimeFormat(locale, opts).format(d);
      } catch {
        return String(date);
      }
    },
    [locale]
  );

  const value = useMemo(
    () => ({ lang, locale, setLanguage, t, formatDate }),
    [lang, locale, setLanguage, t, formatDate]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
