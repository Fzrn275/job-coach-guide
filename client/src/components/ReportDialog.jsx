// US9: a small form that sends a report to the API (POST /api/reports).
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';

export function ReportDialog({ t, townId, place, onClose, onSent }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const box = useRef(null);
  useEffect(() => box.current?.focus(), []);

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await api.report({ townId, placeId: place.id, message });
      onSent();
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="report-title" onClick={onClose}>
      <form className="dialog" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <h3 id="report-title">{t.reportTitle}</h3>
        <p className="what">{place.name}</p>
        <p className="lead">{t.reportLead}</p>
        <textarea
          ref={box}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.reportPlaceholder}
          rows={4}
          maxLength={1000}
          required
          minLength={5}
        />
        {error && <p className="err" role="alert">{error}</p>}
        <div className="acts">
          <button type="button" className="act" onClick={onClose}>{t.cancel}</button>
          <button type="submit" className="act fill" disabled={sending}>{t.send}</button>
        </div>
      </form>
    </div>
  );
}
