// Step 3 (US2): the recommended pathway, job coaching first.
import { api } from '../api/client.js';
import { useApi } from '../useApi.js';
import { Loader, StepHeader } from './Common.jsx';

export function StepPathway({ t, lang, town, level, onNext, onBack }) {
  const state = useApi(
    () => Promise.all([api.pathway(town, level, lang), api.places(town, level, lang)]),
    [town, level, lang],
  );
  return (
    <section>
      <StepHeader t={t} n={3} title={t.pathTitle} onBack={onBack} />
      <Loader t={t} state={state}>
        {([pathway, places]) => (
          <>
            <p className="lead">{pathway.town.name}</p>
            <ol className="path">
              {pathway.steps.map((s) => (
                <li key={s.key}>
                  <h3>{s.title}</h3>
                  <p>
                    {s.text} {s.place && <b>{s.place.name}</b>}
                  </p>
                </li>
              ))}
            </ol>
            {town === 'other' && <div className="note">{t.otherNote}</div>}
            {places.notListed.map((n) => (
              <div className="note" key={n.id}>
                <b>
                  {t.notListed}: {n.name}.
                </b>{' '}
                {n.note}
              </div>
            ))}
            <button type="button" className="main" onClick={onNext}>
              {t.toContacts}
            </button>
          </>
        )}
      </Loader>
    </section>
  );
}
