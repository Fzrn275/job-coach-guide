// Step 5 (US4, US6, US10): questions to ask a coach, a checklist to prepare at home,
// and "Was this guide helpful?".
import { useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../useApi.js';
import { Loader, StepHeader } from './Common.jsx';

export function StepPrepare({ t, lang, town, level, onRestart, onBack, toast }) {
  const content = useApi(() => api.content(lang), [lang]);
  const [done, setDone] = useState(() => new Set());
  const [rating, setRating] = useState(null);

  const toggle = (i) =>
    setDone((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  async function copy(data) {
    const text = [
      `${t.questionsTitle}:`,
      ...data.questions.map((q, i) => `${i + 1}. ${q}`),
      '',
      `${t.prepareTitle}:`,
      ...data.prepare.map((p, i) => `[${done.has(i) ? 'x' : ' '}] ${p.title}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast(t.copied);
    } catch {
      toast(t.copyFail);
    }
  }

  async function rate(value) {
    setRating(value);
    try {
      await api.feedback({ townId: town, level, rating: value });
    } catch {
      // Feedback is optional: if it fails, the family can still use the guide.
    }
  }

  return (
    <section>
      <StepHeader t={t} n={5} title={t.prepTitle} onBack={onBack} />
      <Loader t={t} state={content}>
        {(data) => (
          <>
            <h3 className="sec">{t.questionsTitle}</h3>
            <ol className="qs">{data.questions.map((q) => <li key={q}>{q}</li>)}</ol>
            <p className="lead small">{t.questionsLead}</p>

            <h3 className="sec">{t.prepareTitle}</h3>
            {data.prepare.map((p, i) => (
              <label className="ck" key={p.title}>
                <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
                <span><b>{p.title}</b><small>{p.hint}</small></span>
              </label>
            ))}
            <button type="button" className="main ghost" onClick={() => copy(data)}>{t.copy}</button>

            <h3 className="sec">{t.helpfulTitle}</h3>
            <div className="fb">
              {['yes', 'some', 'no'].map((v) => (
                <button type="button" key={v} aria-pressed={rating === v} onClick={() => rate(v)}>{t[v]}</button>
              ))}
            </div>
            {rating && <p className="lead small">{t.thanks}</p>}
            <button type="button" className="main ghost" onClick={onRestart}>{t.again}</button>
          </>
        )}
      </Loader>
    </section>
  );
}
