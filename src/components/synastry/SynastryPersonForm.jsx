import { WORLD_COUNTRIES } from '../../data/worldCities.js';
import LocationPicker from '../LocationPicker.jsx';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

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
  const { t } = useLanguage();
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
            {t('forms.loadSaved')}{savedProfileLabel ? ` (${savedProfileLabel})` : ''}
          </button>
        </div>
      )}

      <div className="synastry-field-grid">
        <div className="form-field synastry-span-full">
          <label htmlFor={`${idPrefix}-name`}>{t('forms.nameOptional')}</label>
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
            {t('forms.dobRequired')}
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
            {t('forms.tob')} {!value.timeUnknown && <span className="required-mark">*</span>}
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
            <span>{t('forms.timeUnknownFull')}</span>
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
            <span>{t('forms.manualCoordsToggle')}</span>
          </label>
        </div>

        {!value.useCustomCoords ? (
          <>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-country`}>
                {t('forms.countryRequired')}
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

            <div className="form-field synastry-span-full">
              <LocationPicker
                inputId={`${idPrefix}-city`}
                label={t('forms.birthplaceRequired')}
                country={value.country}
                query={value.cityQuery}
                selectedLocation={value.selectedCity}
                error={errors.city || errors.location || ''}
                listboxLabel={`Matching locations for ${heading}`}
                maxResults={16}
                inputClassName="cosmic-input"
                onQueryChange={(val) =>
                  update({
                    cityQuery: val,
                    selectedCity: null,
                  })
                }
                onSelect={onSelectCity}
              />
            </div>
          </>
        ) : (
          <>
            <div className="form-field">
              <label htmlFor={`${idPrefix}-custom-city`}>
                {t('forms.city')}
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
                {t('forms.countryRequired')}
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
                {t('forms.lat')}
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
                {t('forms.lon')}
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
