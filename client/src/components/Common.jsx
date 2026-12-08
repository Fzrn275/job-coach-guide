// Small building blocks shared by the steps.

export function StepHeader({ t, n, title, lead, onBack }) {
  return (
    <>
      {onBack && (
        <button type="button" className="back" onClick={onBack}>
          {t.back}
        </button>
      )}
      <p className="kick">{t.stepOf(n)}</p>
      <h2>{title}</h2>
      {lead && <p className="lead">{lead}</p>}
    </>
  );
}

export function ChoiceList({ items, onPick }) {
  return (
    <div className="choices">
      {items.map((it) => (
        <button type="button" key={it.id} className="choice" onClick={() => onPick(it.id)}>
          <span className="ic" aria-hidden="true">{it.icon}</span>
          <span>
            <strong>{it.title}</strong>
            <span>{it.text}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Shows "Loading…", an error with a retry button, or the content. */
export function Loader({ t, state, children }) {
  if (state.loading) return <p className="lead" role="status">{t.loading}</p>;
  if (state.error)
    return (
      <div className="note" role="alert">
        <p>{t.error}</p>
        <button type="button" className="act" onClick={state.retry}>{t.retry}</button>
      </div>
    );
  return children(state.data);
}
