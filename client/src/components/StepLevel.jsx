// Step 2 (US5): choose the child's support level, or "not sure".
import { api } from '../api/client.js';
import { useApi } from '../useApi.js';
import { ChoiceList, Loader, StepHeader } from './Common.jsx';

export function StepLevel({ t, lang, onPick, onBack }) {
  const levels = useApi(() => api.levels(lang), [lang]);
  return (
    <section>
      <StepHeader t={t} n={2} title={t.levelTitle} lead={t.levelLead} onBack={onBack} />
      <Loader t={t} state={levels}>
        {(list) => (
          <ChoiceList
            items={[
              ...list.map((x, i) => ({ id: x.id, icon: String(i + 1), title: x.name, text: x.description })),
              { id: 'all', icon: '?', title: t.notSure, text: t.notSureDesc },
            ]}
            onPick={onPick}
          />
        )}
      </Loader>
    </section>
  );
}
