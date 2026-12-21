// The whole app: a top bar with language switch and progress, then one step at a time.
import { useCallback, useEffect, useRef, useState } from 'react';
import { STRINGS } from './i18n/strings.js';
import { api } from './api/client.js';
import { StepTown } from './components/StepTown.jsx';
import { StepLevel } from './components/StepLevel.jsx';
import { StepPathway } from './components/StepPathway.jsx';
import { StepContacts } from './components/StepContacts.jsx';
import { StepPrepare } from './components/StepPrepare.jsx';

// A random id for this visit, used only to time the usability test. It is not linked to
// any person. (crypto.randomUUID is not available on plain http, e.g. the hotspot test.)
function newSessionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [step, setStep] = useState(1);
  const [town, setTown] = useState(null);
  const [level, setLevel] = useState(null);
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  const sessionId = useRef(newSessionId());
  const finished = useRef(false);
  const t = STRINGS[lang];

  // Usability test timing: start when the app opens, finish the first time the
  // contacts page (step 4) is reached. If saving fails, the app still works.
  useEffect(() => {
    api.taskStart(sessionId.current).catch(() => {});
  }, []);
  useEffect(() => {
    if (step === 4 && !finished.current) {
      finished.current = true;
      api.taskFinish(sessionId.current).catch(() => {});
    }
  }, [step]);

  const toast = useCallback((text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2500);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';
    document.title = t.app;
  }, [lang, t.app]);

  const go = (n) => {
    setStep(n);
    window.scrollTo(0, 0);
  };
  const shared = { t, lang, town, level, toast };

  return (
    <>
      <header className="top">
        <div className="in">
          <b>{t.app}</b>
          <div className="lang" role="group" aria-label="Language">
            {['en', 'bm'].map((l) => (
              <button type="button" key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="bar" aria-hidden="true">
          <i style={{ width: `${step * 20}%` }} />
        </div>
      </header>

      <main>
        {step === 1 && (
          <StepTown
            {...shared}
            onPick={(id) => {
              setTown(id);
              go(2);
            }}
          />
        )}
        {step === 2 && (
          <StepLevel
            {...shared}
            onPick={(id) => {
              setLevel(id);
              go(3);
            }}
            onBack={() => go(1)}
          />
        )}
        {step === 3 && <StepPathway {...shared} onNext={() => go(4)} onBack={() => go(2)} />}
        {step === 4 && <StepContacts {...shared} onNext={() => go(5)} onBack={() => go(3)} />}
        {step === 5 && <StepPrepare {...shared} onRestart={() => go(1)} onBack={() => go(4)} />}
      </main>

      <footer>
        <p>{t.footer}</p>
        <p>{t.privacy}</p>
      </footer>
      <div className={`toast${message ? ' on' : ''}`} role="status">
        {message}
      </div>
    </>
  );
}
