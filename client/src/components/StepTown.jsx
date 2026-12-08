// Step 1 (US1): choose a town.
import { api } from '../api/client.js';
import { useApi } from '../useApi.js';
import { ChoiceList, Loader, StepHeader } from './Common.jsx';

const ICONS = { sibu: 'S', kuching: 'K', other: '+' };

export function StepTown({ t, lang, onPick }) {
  const towns = useApi(() => api.towns(lang), [lang]);
  return (
    <section>
      <StepHeader t={t} n={1} title={t.townTitle} lead={t.townLead} />
      <Loader t={t} state={towns}>
        {(list) => (
          <ChoiceList
            items={list.map((x) => ({ id: x.id, icon: ICONS[x.id] ?? '•', title: x.name, text: x.region }))}
            onPick={onPick}
          />
        )}
      </Loader>
    </section>
  );
}
