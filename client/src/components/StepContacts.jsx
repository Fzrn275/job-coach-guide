// Step 4 (US3, US9): contact details with Call, Directions and Website buttons,
// plus a way to report a wrong detail.
import { useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../useApi.js';
import { formatDate } from '../i18n/strings.js';
import { Loader, StepHeader } from './Common.jsx';
import { ReportDialog } from './ReportDialog.jsx';

function PlaceCard({ t, lang, place, onReport }) {
  // With a place ID, Google Maps opens that exact listing instead of guessing from the address.
  const mapUrl =
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.address ?? place.name)}` +
    (place.mapsPlaceId ? `&query_place_id=${encodeURIComponent(place.mapsPlaceId)}` : '');
  return (
    <article className="card">
      <h3>{place.name}</h3>
      <p className="what">{place.what}</p>
      {place.phone && (
        <div className="row">
          <span className="k">{t.phone}</span>
          <span>{place.phone}{place.phoneNote && ` · ${place.phoneNote}`}</span>
        </div>
      )}
      {place.address && (
        <div className="row"><span className="k">{t.address}</span><span>{place.address}</span></div>
      )}
      {place.email && (
        <div className="row">
          <span className="k">{t.email}</span>
          <span>{place.email}{place.emailNote && ` · ${place.emailNote}`}</span>
        </div>
      )}
      <div className="acts">
        {place.phone && <a className="act fill" href={`tel:${place.phone.replace(/-/g, '')}`}>{t.call(place.phone)}</a>}
        {place.address && <a className="act" href={mapUrl} target="_blank" rel="noopener noreferrer">{t.directions}</a>}
        {place.website && <a className="act" href={place.website} target="_blank" rel="noopener noreferrer">{t.website}</a>}
      </div>
      <p className="checked">
        {t.lastChecked} {formatDate(place.lastChecked, lang)} · {t.source} {place.source}
      </p>
      <button type="button" className="link" onClick={() => onReport(place)}>{t.report}</button>
    </article>
  );
}

export function StepContacts({ t, lang, town, level, onNext, onBack, toast }) {
  const places = useApi(() => api.places(town, level, lang), [town, level, lang]);
  const [reporting, setReporting] = useState(null);
  return (
    <section>
      <Loader t={t} state={places}>
        {(data) => (
          <>
            <StepHeader t={t} n={4} title={t.contactsIn(data.town.name)} lead={t.contactsLead} onBack={onBack} />
            {data.places.map((p) => (
              <PlaceCard key={p.id} t={t} lang={lang} place={p} onReport={setReporting} />
            ))}
            <button type="button" className="main" onClick={onNext}>{t.toPrepare}</button>
          </>
        )}
      </Loader>
      {reporting && (
        <ReportDialog
          t={t}
          townId={town}
          place={reporting}
          onClose={() => setReporting(null)}
          onSent={() => {
            setReporting(null);
            toast(t.sent);
          }}
        />
      )}
    </section>
  );
}
