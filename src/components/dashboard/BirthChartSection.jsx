import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { WORLD_COUNTRIES, findCityEntry } from '../../data/worldCities.js';
import LocationPicker from '../LocationPicker.jsx';
import { savedProfileToLocation } from '../../services/locationSearchService.js';
import { lookupTimezoneFromCoords } from '../../utils/timezoneUtils.js';
import { validateBirthInput } from '../../utils/birthChart.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function BirthChartSection({
  birthProfile,
  localLegacyProfile,
  isPersistenceConfigured,
  onSaveBirthProfile,
  onDeleteBirthProfile,
}) {
  const { lang, t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [timeOfBirth, setTimeOfBirth] = useState('');
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [country, setCountry] = useState('India');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState(null);
  const [useCustomCoords, setUseCustomCoords] = useState(false);
  const [customLat, setCustomLat] = useState('');
  const [customLon, setCustomLon] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [errors, setErrors] = useState({});

  const hydrateForm = (source) => {
    setDateOfBirth(source?.dateOfBirth || '');
    setTimeOfBirth(source?.timeUnknown ? '' : source?.timeOfBirth || '');
    setTimeUnknown(Boolean(source?.timeUnknown));
    setCountry(source?.country || 'India');
    setCityQuery(source?.city || '');
    setUseCustomCoords(Boolean(source?.customCoords));
    setCustomLat(source?.customCoords ? String(source.lat) : '');
    setCustomLon(source?.customCoords ? String(source.lon) : '');
    setSelectedCity(
      source && !source.customCoords
        ? savedProfileToLocation(source)
        : null
    );
    setErrors({});
  };

  useEffect(() => {
    if (birthProfile && !editing) {
      hydrateForm(birthProfile);
    }
  }, [birthProfile, editing]);

  const handleOpenEditor = (source = birthProfile) => {
    hydrateForm(source);
    setFeedback(null);
    setEditing(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFeedback(null);

    let resolved;
    try {
      if (useCustomCoords) {
        const lat = customLat.trim() === '' ? NaN : Number(customLat);
        const lon = customLon.trim() === '' ? NaN : Number(customLon);
        const timeZone =
          Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
            ? lookupTimezoneFromCoords(lat, lon)
            : '';
        resolved = {
          name: birthProfile?.name || '',
          dateOfBirth,
          timeOfBirth,
          timeUnknown,
          city: cityQuery,
          country,
          lat,
          lon,
          timeZone,
          customCoords: true,
        };
      } else {
        const matched = selectedCity || findCityEntry(cityQuery, country);
        resolved = {
          name: birthProfile?.name || '',
          dateOfBirth,
          timeOfBirth,
          timeUnknown,
          city: matched?.city || cityQuery,
          state: matched?.state || '',
          district: matched?.district || '',
          taluka: matched?.taluka || '',
          country: matched?.country || country,
          lat: matched?.lat,
          lon: matched?.lon,
          timeZone: matched?.tz || '',
          coordQuality: matched?.coordQuality || '',
          customCoords: false,
        };
      }
    } catch (err) {
      setErrors({ location: err.message });
      return;
    }

    const validation = validateBirthInput(resolved);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSaving(true);
    const { error } = await onSaveBirthProfile(resolved);
    setSaving(false);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    setEditing(false);
    setFeedback({ type: 'success', text: 'Birth details saved to your account.' });
  };

  const handleImportLocal = async () => {
    if (!localLegacyProfile) return;
    setFeedback(null);
    setSaving(true);
    const { error } = await onSaveBirthProfile(localLegacyProfile);
    setSaving(false);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    setFeedback({
      type: 'success',
      text: 'Imported your locally saved birth profile into your account. Your browser copy was left untouched.',
    });
  };

  const handleDelete = async () => {
    setFeedback(null);
    setDeleting(true);
    const { error } = await onDeleteBirthProfile();
    setDeleting(false);

    if (error) {
      setFeedback({ type: 'error', text: error });
      return;
    }

    setEditing(false);
    setFeedback({ type: 'success', text: 'Saved birth profile deleted from your account.' });
  };

  return (
    <article className="space-card space-card-wide" id="section-birth-chart" aria-labelledby="birth-section-heading">
      <div className="space-card-header">
        <div>
          <p className="feature-highlight-eyebrow">{t('dashExtra.natalEyebrow')}</p>
          <h2 id="birth-section-heading" className="space-card-title">
            {t('space.birthChartTitle')}
          </h2>
        </div>

        <div className="space-header-actions">
          <Link to="/birth-chart" className="secondary-cosmic-btn">
            {t('dash.openFullChart')}
          </Link>
          {birthProfile && !editing && (
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => handleOpenEditor(birthProfile)}
              disabled={!isPersistenceConfigured}
            >
              {t('dash.editDetails')}
            </button>
          )}
        </div>
      </div>

      {!birthProfile && localLegacyProfile && !editing && (
        <div className="space-import-banner">
          <p>
            A birth profile from an earlier session is stored locally in this
            browser ({localLegacyProfile.city}, {localLegacyProfile.dateOfBirth}).
            It has not been uploaded automatically.
          </p>
          <button
            type="button"
            className="secondary-cosmic-btn"
            onClick={handleImportLocal}
            disabled={saving || !isPersistenceConfigured}
          >
            {saving ? 'Importing…' : 'Copy Local Profile to Account'}
          </button>
        </div>
      )}

      {!birthProfile && !editing ? (
        <div className="space-empty-state">
          <span className="space-empty-star" aria-hidden="true">☉</span>
          <h3>{t('dashExtra.birthNotConfiguredTitle')}</h3>
          <p>
            {t('dashExtra.birthNotConfiguredCopy')}
          </p>
          <div className="home-inline-actions" style={{ justifyContent: 'center' }}>
            <button
              type="button"
              className="primary-cosmic-btn"
              onClick={() => handleOpenEditor(null)}
              disabled={!isPersistenceConfigured}
            >
              {t('dash.addBirth')}
            </button>
            <Link to="/birth-chart" className="secondary-cosmic-btn">
              {t('dashExtra.calculateNoSave')}
            </Link>
          </div>
        </div>
      ) : birthProfile && !editing ? (
        <div className="birth-summary-grid">
          <div>
            <span className="space-detail-label">{t('dashExtra.dateOfBirthLabel')}</span>
            <strong>{birthProfile.dateOfBirth}</strong>
          </div>
          <div>
            <span className="space-detail-label">{t('dashExtra.timeOfBirthLabel')}</span>
            <strong>
              {birthProfile.timeUnknown ? t('dashExtra.timeUnknownSummary') : birthProfile.timeOfBirth}
            </strong>
          </div>
          <div>
            <span className="space-detail-label">{t('dashExtra.birthplaceLabel')}</span>
            <strong>
              {birthProfile.city}, {birthProfile.country}
            </strong>
          </div>
          <div>
            <span className="space-detail-label">{t('dashExtra.coordsTzLabel')}</span>
            <strong>
              {birthProfile.lat.toFixed(2)}°N, {birthProfile.lon.toFixed(2)}°E · {birthProfile.timeZone}
            </strong>
          </div>

          <div className="birth-summary-actions">
            <button
              type="button"
              className="secondary-cosmic-btn danger-btn"
              onClick={handleDelete}
              disabled={deleting || !isPersistenceConfigured}
            >
              {deleting ? t('common.deleting') : t('dash.deleteBirth')}
            </button>
          </div>
        </div>
      ) : (
        <form className="space-birth-form" onSubmit={handleSave} noValidate>
          <div className="birth-form-grid">
            <div className="form-group">
              <label htmlFor="dash-dob" className="field-label">{t('forms.dobRequired')}</label>
              <input
                id="dash-dob"
                type="date"
                className="cosmic-input"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
              {errors.dateOfBirth && <p className="field-error" role="alert">{errors.dateOfBirth}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="dash-tob" className="field-label">{t('forms.tob')}</label>
              <input
                id="dash-tob"
                type="time"
                className="cosmic-input"
                value={timeOfBirth}
                disabled={timeUnknown}
                onChange={(e) => setTimeOfBirth(e.target.value)}
              />
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={timeUnknown}
                  onChange={(e) => setTimeUnknown(e.target.checked)}
                />
                <span>{t('forms.timeUnknownFull')}</span>
              </label>
              {errors.timeOfBirth && <p className="field-error" role="alert">{errors.timeOfBirth}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="dash-country" className="field-label">{t('forms.countryRequired')}</label>
              <select
                id="dash-country"
                className="cosmic-select"
                value={country}
                onChange={(e) => {
                  setCountry(e.target.value);
                  setSelectedCity(null);
                }}
              >
                {WORLD_COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="location-mode-toggle">
            <button
              type="button"
              className={`filter-tab ${!useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(false)}
            >
              {lang === 'gu' ? 'શહેર શોધો' : lang === 'hi' ? 'शहर खोजें' : 'Built-in Cities'}
            </button>
            <button
              type="button"
              className={`filter-tab ${useCustomCoords ? 'is-active' : ''}`}
              onClick={() => setUseCustomCoords(true)}
            >
              {lang === 'gu' ? 'અક્ષાંશ / રેખાંશ લખો' : lang === 'hi' ? 'अक्षांश / देशांतर लिखें' : 'Exact Coordinates'}
            </button>
          </div>

          <div className="birth-form-grid">
            <div className="form-group">
              {!useCustomCoords ? (
                <LocationPicker
                  inputId="dash-city"
                  label="Birthplace *"
                  country={country}
                  query={cityQuery}
                  selectedLocation={selectedCity}
                  error={errors.city || ''}
                  listboxLabel="Location suggestions"
                  maxResults={18}
                  onQueryChange={(val) => {
                    setCityQuery(val);
                    setSelectedCity(null);
                  }}
                  onSelect={(entry) => {
                    setSelectedCity(entry);
                    setCityQuery(entry.city);
                    setCountry(entry.country);
                  }}
                />
              ) : (
                <>
                  <label htmlFor="dash-city" className="field-label">Birth City *</label>
                  <input
                    id="dash-city"
                    type="search"
                    className="cosmic-input"
                    value={cityQuery}
                    onChange={(e) => {
                      setCityQuery(e.target.value);
                      setSelectedCity(null);
                    }}
                    placeholder={`Enter place name in ${country}…`}
                  />
                  {errors.city && <p className="field-error" role="alert">{errors.city}</p>}
                </>
              )}
            </div>

            {useCustomCoords && (
              <>
                <div className="form-group">
                  <label htmlFor="dash-lat" className="field-label">Latitude (°N) *</label>
                  <input
                    id="dash-lat"
                    type="number"
                    step="any"
                    className="cosmic-input"
                    value={customLat}
                    onChange={(e) => setCustomLat(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="dash-lon" className="field-label">Longitude (°E) *</label>
                  <input
                    id="dash-lon"
                    type="number"
                    step="any"
                    className="cosmic-input"
                    value={customLon}
                    onChange={(e) => setCustomLon(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          {errors.location && <p className="field-error" role="alert">{errors.location}</p>}

          <div className="home-inline-actions">
            <button type="submit" className="primary-cosmic-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save Birth Profile'}
            </button>
            <button
              type="button"
              className="secondary-cosmic-btn"
              onClick={() => {
                setEditing(false);
                setErrors({});
              }}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p
          className={feedback.type === 'error' ? 'field-error' : 'space-success-text'}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          style={{ marginTop: '0.85rem' }}
        >
          {feedback.text}
        </p>
      )}
    </article>
  );
}
