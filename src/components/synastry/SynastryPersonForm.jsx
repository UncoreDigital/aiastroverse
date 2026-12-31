import { useMemo } from 'react';
import {
  WORLD_COUNTRIES,
  formatCityLabel,
  formatCoordinates,
  getCityKey,
  searchCities,
} from '../../data/worldCities.js';

/**
 * Reusable birth-details form for one participant in Relationship Synastry.
 * Reuses existing world city search data and offline coordinate/timezone fields.
 * Never persists or transmits personal inputs.
 */
export default function SynastryPersonForm({
  idPrefix,
  heading,
  accent = 'gold',
  value,
  errors = {},
  onChange,
  onSelectCity,
  onLoadSavedProfile = null,
  savedProfileLabel = null,
}) {
  const matchingCities = useMemo(
    () => searchCities({ country: value.country, query: value.cityQuery, limit: 20 }),
    [value.country, value.cityQuery]
  );

  const update = (patch) => onChange({ ...value, ...patch });

  return (
    <fieldset className={`synastry-person-card synastry-accent-${accent}`}>
      <legend className="synastry-person-legend">
        <span className="synastry-legend-dot" aria-hidden="true" />
        {heading}
      </legend>

      {onLoadSavedProfile && (
        <div className="synastry-profile-shortcut">
          <button
            type="button"
            className="secondary-cosmic-btn synastry-load-btn"
            onClick={onLoadSavedProfile}
          >
            Load from My Cosmic Profile{savedProfileLabel ? ` (${savedProfileLabel})` : ''}
          </button>
        </div>
      )}

      <div className="synastry-field-grid">
        <div className="form-field synastry-span-full">
          <label htmlFor={`${idPrefix}-name`}>Name or Display Label</label>
          <input
            id={`${idPrefix}-name`}
            type="text"
            placeholder={accent === 'gold' ? 'e.g. Asha (optional)' : 'e.g. Rohan (optional)'}
            value={value.name}
            onChange={(e) => update({ name: e.target.value })}
            autoComplete="off"
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${idPrefix}-dob`}>
            Date of Birth <span className="required-mark">*</span>
          </label>
          <input
            id={`${idPrefix}-dob`}
            type="date"
            value={value.dateOfBirth}
            onChange={(e) => update({ dateOfBirth: e.target.value })}
            aria-invalid={Boolean(errors.dateOfBirth)}
            aria-describedby={errors.dateOfBirth ? `${idPrefix}-dob-err` : undefined}
            required
          />
          {errors.dateOfBirth && (
            <p id={`${idPrefix}-dob-err`} className="field-error" role="alert">
              {errors.dateOfBirth}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor={`${idPrefix}-tob`}>
            Time of Birth {!value.timeUnknown && <span className="required-mark">*</span>}
          </label>
          <input
            id={`${idPrefix}-tob`}
            type="time"
            value={value.timeUnknown ? '' : value.timeOfBirth}
            disabled={value.timeUnknown}
            onChange={(e) => update({ timeOfBirth: e.target.value })}
            aria-invalid={Boolean(errors.timeOfBirth)}
            aria-describedby={errors.timeOfBirth ? `${idPrefix}-tob-err` : undefined}
          />
          {errors.timeOfBirth && (
            <p id={`${idPrefix}-tob-err`} className="field-error" role="alert">
              {errors.timeOfBirth}
            </p>
          )}
        </div>

        <div className="form-field synastry-span-full">
          <label className="synastry-checkbox-label" htmlFor={`${idPrefix}-time-unknown`}>
            <input
              id={`${idPrefix}-time-unknown`}
              type="checkbox"
              checked={value.timeUnknown}
              onChange={(e) =>
                update({
                  timeUnknown: e.target.checked,
                  timeOfBirth: e.target.checked ? '' : value.timeOfBirth,
                })
              }
            />
            <span>I don’t know the exact birth time</span>
          </label>
          {value.timeUnknown && (
            <p className="synastry-time-hint">
              Ascendant, Midheaven, Whole Sign Houses, and Ascendant aspects will be
              omitted. If the Moon changed signs that day, Moon aspects are also paused.
            </p>
          )}
        </div>

        <div className="form-field synastry-span-full">
          <label className="synastry-checkbox-label" htmlFor={`${idPrefix}-custom-coords`}>
            <input
              id={`${idPrefix}-custom-coords`}
              type="checkbox"
              checked={value.useCustomCoords}
              onChange={(e) => update({ useCustomCoords: e.target.checked })}
            />
            <span>Enter manual coordinates instead of city search</span>
          </label>
        </div>

        {!value.useCustomCoords ? (
          <>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-country`}>
                Country of Birth <span className="required-mark">*</span>
              </label>
              <select
                id={`${idPrefix}-country`}
                value={value.country}
                onChange={(e) =>
                  update({
                    country: e.target.value,
                    selectedCity: null,
                    cityQuery: '',
                  })
                }
                aria-invalid={Boolean(errors.country)}
              >
                {WORLD_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.country && (
                <p className="field-error" role="alert">
                  {errors.country}
                </p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor={`${idPrefix}-city`}>
                City of Birth <span className="required-mark">*</span>
              </label>
              <input
                id={`${idPrefix}-city`}
                type="text"
                placeholder="Search city..."
                value={value.cityQuery}
                onChange={(e) =>
                  update({
                    cityQuery: e.target.value,
                    selectedCity: null,
                  })
                }
                aria-invalid={Boolean(errors.city || errors.location)}
                autoComplete="off"
              />
              {errors.city && (
                <p className="field-error" role="alert">
                  {errors.city}
                </p>
              )}
            </div>

            <div className="synastry-city-results synastry-span-full">
              {matchingCities.length > 0 ? (
                <ul className="synastry-city-list" aria-label={`Matching cities for ${heading}`}>
                  {matchingCities.slice(0, 8).map((entry) => {
                    const isSelected =
                      value.selectedCity && getCityKey(value.selectedCity) === getCityKey(entry);
                    return (
                      <li key={getCityKey(entry)}>
                        <button
                          type="button"
                          className={`synastry-city-option${isSelected ? ' is-selected' : ''}`}
                          onClick={() => onSelectCity(entry)}
                          aria-pressed={isSelected}
                        >
                          <span>{formatCityLabel(entry)}</span>
                          <span className="synastry-city-tz">{entry.tz}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="synastry-city-empty">
                  No preset match found. Try another spelling or switch to manual coordinates.
                </p>
              )}
              {value.selectedCity && (
                <p className="synastry-selected-pill">
                  Selected: <strong>{formatCityLabel(value.selectedCity)}</strong>, {value.selectedCity.country}{' '}
                  ({formatCoordinates(value.selectedCity.lat, value.selectedCity.lon)} ·{' '}
                  {value.selectedCity.tz})
                </p>
              )}
              {errors.location && (
                <p className="field-error" role="alert">
                  {errors.location}
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-custom-city`}>
                City Name <span className="required-mark">*</span>
              </label>
              <input
                id={`${idPrefix}-custom-city`}
                type="text"
                placeholder="City"
                value={value.customCity}
                onChange={(e) => update({ customCity: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-custom-country`}>
                Country <span className="required-mark">*</span>
              </label>
              <input
                id={`${idPrefix}-custom-country`}
                type="text"
                placeholder="Country"
                value={value.customCountry}
                onChange={(e) => update({ customCountry: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-lat`}>
                Latitude (°N) <span className="required-mark">*</span>
              </label>
              <input
                id={`${idPrefix}-lat`}
                type="number"
                step="any"
                placeholder="e.g. 19.0760"
                value={value.customLat}
                onChange={(e) => update({ customLat: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-lon`}>
                Longitude (°E) <span className="required-mark">*</span>
              </label>
              <input
                id={`${idPrefix}-lon`}
                type="number"
                step="any"
                placeholder="e.g. 72.8777"
                value={value.customLon}
                onChange={(e) => update({ customLon: e.target.value })}
              />
            </div>
            {(errors.location || errors.city || errors.country) && (
              <p className="field-error synastry-span-full" role="alert">
                {errors.location || errors.city || errors.country}
              </p>
            )}
          </>
        )}
      </div>
    </fieldset>
  );
}
