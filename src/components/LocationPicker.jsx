import { useEffect, useMemo, useRef, useState } from 'react';
import { formatCoordinates } from '../data/worldCities.js';
import {
  COORD_QUALITY_LABELS,
  PLACE_TYPE_LABELS,
  formatLocationLabel,
  getLocationKey,
  normalizeSearchText,
  searchCuratedLocations,
  searchLocations,
} from '../services/locationSearchService.js';
import { useLanguage } from '../i18n/LanguageContext.jsx';

const TYPE_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'city', label: 'City' },
  { id: 'town', label: 'Town' },
  { id: 'village', label: 'Village' },
  { id: 'locality', label: 'Locality' },
  { id: 'taluka', label: 'Taluka' },
  { id: 'district', label: 'District' },
];

/**
 * Reusable offline birthplace picker supporting cities, towns, villages,
 * urban localities/neighbourhoods, talukas/tehsils, and districts.
 *
 * - Instant synchronous results from curated `WORLD_CITIES`.
 * - Seamless lazy-loaded lookup from sharded GeoNames + OpenStreetMap India index.
 * - Zero external API calls; zero birth details ever leave the browser.
 */
export default function LocationPicker({
  inputId,
  label = 'Birthplace *',
  country = 'India',
  query = '',
  selectedLocation = null,
  placeholder,
  error = '',
  listboxLabel = 'Matching locations',
  maxResults = 25,
  onQueryChange,
  onSelect,
  showFilterPills = true,
  inputClassName = 'cosmic-input',
}) {
  const { t } = useLanguage();
  const [typeFilter, setTypeFilter] = useState('all');
  const [asyncState, setAsyncState] = useState({
    queryKey: '',
    contextKey: '',
    results: null,
    isLoading: false,
    isLoadingMore: false,
    needsMoreChars: 0,
    hasAdminMatch: false,
    sourceLoaded: false,
    totalMatches: 0,
    hasMore: false,
    loadError: false,
    nonLatinQuery: false,
  });
  const reqIdRef = useRef(0);

  const isIndia = !country || country.trim().toLowerCase() === 'india';
  const trimmedQuery = query.trim();

  // Reset type filter when switching away from India
  useEffect(() => {
    if (!isIndia && typeFilter !== 'all') {
      setTypeFilter('all');
    }
  }, [isIndia, typeFilter]);

  // Synchronous curated hits (0ms, zero flicker)
  const syncResults = useMemo(() => {
    const base = searchCuratedLocations({ country, query, limit: maxResults });
    if (typeFilter === 'all') return base;
    return base.filter((item) => item.placeType === typeFilter);
  }, [country, query, maxResults, typeFilter]);

  const contextKey = `${country}|${typeFilter}`;
  const currentQueryKey = `${contextKey}|${trimmedQuery}`;

  // Lazy extended India search (GeoNames + OSM static shards)
  useEffect(() => {
    if (selectedLocation || !isIndia || !trimmedQuery) {
      setAsyncState((prev) =>
        prev.results === null && !prev.isLoading && !prev.loadError && !prev.nonLatinQuery
          ? prev
          : {
              queryKey: currentQueryKey,
              contextKey,
              results: null,
              isLoading: false,
              isLoadingMore: false,
              needsMoreChars: 0,
              hasAdminMatch: false,
              sourceLoaded: false,
              totalMatches: 0,
              hasMore: false,
              loadError: false,
              nonLatinQuery: false,
            }
      );
      return undefined;
    }

    const reqId = ++reqIdRef.current;
    setAsyncState((prev) => ({
      ...prev,
      isLoading: true,
      isLoadingMore: false,
    }));

    const timer = setTimeout(async () => {
      try {
        const res = await searchLocations({
          country,
          query: trimmedQuery,
          typeFilter,
          limit: maxResults,
          offset: 0,
        });
        if (reqIdRef.current !== reqId) return;
        setAsyncState({
          queryKey: currentQueryKey,
          contextKey,
          results: res.results,
          isLoading: false,
          isLoadingMore: false,
          needsMoreChars: res.needsMoreChars,
          hasAdminMatch: res.hasAdminMatch,
          sourceLoaded: res.sourceLoaded,
          totalMatches: res.totalMatches,
          hasMore: Boolean(res.hasMore),
          loadError: Boolean(res.loadError),
          nonLatinQuery: Boolean(res.nonLatinQuery),
        });
      } catch {
        if (reqIdRef.current !== reqId) return;
        setAsyncState({
          queryKey: currentQueryKey,
          contextKey,
          results: null,
          isLoading: false,
          isLoadingMore: false,
          needsMoreChars: 0,
          hasAdminMatch: false,
          sourceLoaded: false,
          totalMatches: 0,
          hasMore: false,
          loadError: true,
          nonLatinQuery: false,
        });
      }
    }, 90);

    return () => clearTimeout(timer);
  }, [
    contextKey,
    country,
    currentQueryKey,
    isIndia,
    maxResults,
    selectedLocation,
    trimmedQuery,
    typeFilter,
  ]);

  const handleLoadMore = async () => {
    if (asyncState.isLoadingMore || !asyncState.hasMore) return;
    const currentOffset = Array.isArray(asyncState.results) ? asyncState.results.length : 0;
    const reqId = reqIdRef.current;
    setAsyncState((prev) => ({ ...prev, isLoadingMore: true }));
    try {
      const res = await searchLocations({
        country,
        query: trimmedQuery,
        typeFilter,
        limit: maxResults,
        offset: currentOffset,
      });
      if (reqIdRef.current !== reqId) return;
      setAsyncState((prev) => {
        const merged = Array.isArray(prev.results) ? [...prev.results, ...res.results] : res.results;
        return {
          ...prev,
          results: merged,
          isLoadingMore: false,
          totalMatches: res.totalMatches,
          hasMore: Boolean(res.hasMore),
        };
      });
    } catch {
      if (reqIdRef.current !== reqId) return;
      setAsyncState((prev) => ({ ...prev, isLoadingMore: false }));
    }
  };

  // Avoid snapping back to empty curated results on keystrokes inside the same country/filter
  const hasCurrentAsync =
    asyncState.queryKey === currentQueryKey && Array.isArray(asyncState.results);
  const canKeepPrevious =
    asyncState.isLoading &&
    asyncState.contextKey === contextKey &&
    Array.isArray(asyncState.results) &&
    asyncState.results.length > 0 &&
    syncResults.length === 0;
  const displayedResults = hasCurrentAsync
    ? asyncState.results
    : canKeepPrevious
    ? asyncState.results
    : syncResults;

  const matchedAliasHint = (entry) => {
    const qNorm = normalizeSearchText(trimmedQuery);
    if (!qNorm || !entry.alts || entry.alts.length === 0) return '';
    if (normalizeSearchText(entry.city).includes(qNorm)) return '';
    const hit = entry.alts.find((a) => normalizeSearchText(a).includes(qNorm));
    return hit || '';
  };

  return (
    <div className="location-picker">
      {label && (
        <label htmlFor={inputId} className="field-label">
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="search"
        className={inputClassName}
        value={query}
        placeholder={
          placeholder ||
          (isIndia
            ? t('loc.placeholderIndia')
            : t('loc.placeholderOther', { country }))
        }
        onChange={(e) => {
          onQueryChange(e.target.value);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && displayedResults.length > 0 && !selectedLocation) {
            e.preventDefault();
            const firstOpt = e.currentTarget
              .closest('.location-picker')
              ?.querySelector('[role="option"]');
            firstOpt?.focus();
          }
        }}
        autoComplete="off"
        aria-invalid={Boolean(error)}
      />

      {selectedLocation && (
        <div className="coord-confirm location-confirm-card">
          <div className="location-confirm-main">
            <strong>{formatLocationLabel(selectedLocation, { includeCountry: true })}</strong>
            {selectedLocation.placeType && (
              <span className={`loc-badge loc-badge-${selectedLocation.placeType}`}>
                {PLACE_TYPE_LABELS[selectedLocation.placeType] || selectedLocation.placeType}
              </span>
            )}
          </div>
          <div className="location-confirm-meta">
            <span>
              {formatCoordinates(selectedLocation.lat, selectedLocation.lon, 4)} ·{' '}
              {selectedLocation.tz}
            </span>
            {selectedLocation.coordQuality && (
              <span
                className={`loc-quality loc-quality-${selectedLocation.coordQuality}`}
              >
                {COORD_QUALITY_LABELS[selectedLocation.coordQuality] ||
                  selectedLocation.coordQuality}
              </span>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {!selectedLocation && (
        <>
          {showFilterPills && isIndia && trimmedQuery.length > 0 && (
            <div className="loc-filter-row" role="group" aria-label="Filter place type">
              {TYPE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`loc-filter-pill${typeFilter === f.id ? ' is-active' : ''}`}
                  onClick={() => setTypeFilter(f.id)}
                  aria-pressed={typeFilter === f.id}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          <div className="city-suggestions loc-suggestions" role="listbox" aria-label={listboxLabel}>
            {displayedResults.length > 0 ? (
              displayedResults.map((entry) => {
                const alias = matchedAliasHint(entry);
                const quality = entry.coordQuality || 'settlement';
                const pType = entry.placeType || 'city';
                return (
                  <button
                    key={getLocationKey(entry)}
                    type="button"
                    role="option"
                    aria-selected="false"
                    className="city-option-btn loc-option-btn"
                    onClick={() => onSelect(entry)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        e.currentTarget.nextElementSibling?.focus?.();
                      } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        if (e.currentTarget.previousElementSibling?.getAttribute?.('role') === 'option') {
                          e.currentTarget.previousElementSibling.focus();
                        } else {
                          e.currentTarget.closest('.location-picker')?.querySelector('input')?.focus();
                        }
                      }
                    }}
                  >
                    <div className="loc-option-left">
                      <span className="loc-option-title">
                        {formatLocationLabel(entry)}
                      </span>
                      <span className="loc-option-sub">
                        <span className={`loc-badge loc-badge-${pType}`}>
                          {PLACE_TYPE_LABELS[pType] || pType}
                        </span>
                        {quality !== 'settlement' && (
                          <span className={`loc-quality loc-quality-${quality}`}>
                            {COORD_QUALITY_LABELS[quality] || quality}
                          </span>
                        )}
                        {alias && <span className="loc-alias-note">Also: {alias}</span>}
                      </span>
                    </div>
                    <span className="city-option-tz">
                      {formatCoordinates(entry.lat, entry.lon, 2)}
                    </span>
                  </button>
                );
              })
            ) : asyncState.isLoading ? (
              <p className="city-empty-note" aria-live="polite">{t('loc.searching')}</p>
            ) : asyncState.nonLatinQuery ? (
              <p className="city-empty-note" aria-live="polite">{t('loc.latinScriptHint')}</p>
            ) : asyncState.needsMoreChars > 0 ? (
              <p className="city-empty-note" aria-live="polite">
                {t('loc.moreChars', { count: asyncState.needsMoreChars })}
              </p>
            ) : (
              <p className="city-empty-note" aria-live="polite">
                {t('loc.noMatch')}
              </p>
            )}

            {hasCurrentAsync && asyncState.hasMore && !asyncState.isLoading && (
              <button
                type="button"
                className="loc-show-more-btn"
                onClick={handleLoadMore}
                disabled={asyncState.isLoadingMore}
              >
                {asyncState.isLoadingMore
                  ? t('loc.searching')
                  : t('loc.showMore', {
                      remaining: Math.max(0, asyncState.totalMatches - displayedResults.length),
                    })}
              </button>
            )}

            {asyncState.hasAdminMatch && !asyncState.isLoading && (
              <p className="loc-hint-note">
                {t('loc.hint')}
              </p>
            )}
          </div>

          {asyncState.loadError && !asyncState.isLoading && isIndia && trimmedQuery.length > 0 && (
            <p className="loc-error-note" role="status">
              {t('loc.gazetteerError')}
            </p>
          )}

          {asyncState.sourceLoaded && isIndia && (
            <p className="loc-attribution">
              Offline gazetteer:{' '}
              <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
                GeoNames
              </a>{' '}
              (CC-BY-4.0) ·{' '}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noreferrer"
              >
                OpenStreetMap
              </a>{' '}
              (ODbL-1.0)
            </p>
          )}
        </>
      )}
    </div>
  );
}
