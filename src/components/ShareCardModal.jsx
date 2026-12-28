import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildShareText,
  canvasToPngBlob,
  copyHoroscopeText,
  downloadBlobAsPng,
  renderHoroscopeCardCanvas,
  shareHoroscopeCard,
} from '../utils/shareCardGenerator.js';
import { formatApiReadingDate } from '../utils/dateUtils.js';

export default function ShareCardModal({
  isOpen,
  readings,
  apiDate,
  initialSignId,
  onClose,
}) {
  const validReadings = useMemo(
    () => (readings ?? []).filter((item) => Boolean(item.reading?.horoscope)),
    [readings]
  );

  const [selectedSignId, setSelectedSignId] = useState(
    initialSignId || validReadings[0]?.id || 'aries'
  );
  const [statusMessage, setStatusMessage] = useState('');
  const [renderError, setRenderError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const canvasRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const preferred = validReadings.find((item) => item.id === initialSignId);
      setSelectedSignId(preferred?.id || validReadings[0]?.id || '');
      setStatusMessage('');
      setRenderError('');
    }
  }, [isOpen, initialSignId, validReadings]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeSign = useMemo(
    () => validReadings.find((item) => item.id === selectedSignId) || validReadings[0] || null,
    [validReadings, selectedSignId]
  );

  useEffect(() => {
    if (!isOpen || !activeSign || !apiDate || !canvasRef.current) return;
    try {
      renderHoroscopeCardCanvas({
        signData: activeSign,
        apiDate,
        canvas: canvasRef.current,
      });
      setRenderError('');
    } catch (err) {
      setRenderError(err?.message || 'Unable to generate share card preview.');
    }
  }, [isOpen, activeSign, apiDate]);

  if (!isOpen) return null;

  const fileName = activeSign
    ? `cosmic-daily-${activeSign.id}-${apiDate || 'today'}.png`
    : 'cosmic-daily-horoscope.png';

  const handleDownload = async () => {
    if (!canvasRef.current || !activeSign) return;
    setIsProcessing(true);
    setStatusMessage('');
    try {
      const blob = await canvasToPngBlob(canvasRef.current);
      downloadBlobAsPng(blob, fileName);
      setStatusMessage('Portrait card downloaded (1080 × 1920 PNG).');
    } catch (err) {
      setStatusMessage(err?.message || 'Download failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleShare = async () => {
    if (!canvasRef.current || !activeSign) return;
    setIsProcessing(true);
    setStatusMessage('');
    try {
      const blob = await canvasToPngBlob(canvasRef.current);
      const caption = buildShareText(activeSign, apiDate);
      const outcome = await shareHoroscopeCard({
        blob,
        fileName,
        title: `${activeSign.name} — The Cosmic Daily`,
        text: caption,
      });

      if (outcome.method === 'file') {
        setStatusMessage('Shared successfully!');
      } else if (outcome.method === 'text') {
        setStatusMessage('Shared horoscope text.');
      } else {
        downloadBlobAsPng(blob, fileName);
        setStatusMessage(
          'Direct sharing isn’t supported on this browser, so your image has been downloaded instead.'
        );
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        setStatusMessage('Share cancelled.');
      } else {
        setStatusMessage(
          'Sharing is unavailable right now—use Download Image or Copy Text below.'
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    if (!activeSign) return;
    try {
      const caption = buildShareText(activeSign, apiDate);
      const copied = await copyHoroscopeText(caption);
      setStatusMessage(
        copied
          ? 'Horoscope text copied to clipboard.'
          : 'Clipboard access is unavailable in this browser.'
      );
    } catch {
      setStatusMessage('Could not copy text. Please try downloading the image.');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div className="modal-card share-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close share card dialog"
        >
          ×
        </button>

        <div className="share-modal-layout">
          <div className="share-preview-column">
            {activeSign && apiDate ? (
              <canvas
                ref={canvasRef}
                className="share-canvas-preview"
                aria-label={`Portrait share card preview for ${activeSign.name}`}
              />
            ) : (
              <div className="share-empty-box">
                <p>Load today&rsquo;s daily horoscopes first to generate a share card.</p>
              </div>
            )}
          </div>

          <div className="share-controls-column">
            <p className="page-eyebrow">1080 × 1920 Portrait Format</p>
            <h2 id="share-modal-title" className="share-modal-title">
              Shareable Horoscope Card
            </h2>
            <p className="share-modal-desc">
              Sized cleanly for Instagram Stories and WhatsApp Status using
              today&rsquo;s verified reading
              {apiDate ? ` (${formatApiReadingDate(apiDate)})` : ''}.
            </p>

            {validReadings.length > 0 && (
              <div className="share-sign-field">
                <label htmlFor="share-sign-select" className="field-label">
                  Choose Zodiac Sign
                </label>
                <select
                  id="share-sign-select"
                  className="cosmic-select"
                  value={activeSign?.id || ''}
                  onChange={(e) => {
                    setSelectedSignId(e.target.value);
                    setStatusMessage('');
                  }}
                >
                  {validReadings.map((sign) => (
                    <option key={sign.id} value={sign.id}>
                      {sign.name} ({sign.dateRange})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {renderError && (
              <p className="form-error" role="alert">
                {renderError}
              </p>
            )}

            <div className="share-actions">
              <button
                type="button"
                className="primary-cosmic-btn"
                onClick={handleDownload}
                disabled={!activeSign || isProcessing}
              >
                Download Image
              </button>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={handleShare}
                disabled={!activeSign || isProcessing}
              >
                Share Card
              </button>
              <button
                type="button"
                className="secondary-cosmic-btn"
                onClick={handleCopy}
                disabled={!activeSign}
              >
                Copy Text
              </button>
            </div>

            {statusMessage && (
              <p className="share-status" role="status" aria-live="polite">
                {statusMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
