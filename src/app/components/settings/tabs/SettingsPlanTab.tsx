import { Select } from '../../shared/Select';
import { PlanCard } from '../../paid/PlanBlock';
import { usePaid } from '../../../contexts/PaidContext';
import { useTestScope } from '../../../contexts/TestScopeContext';
import type { PaidState } from '../../shared/paidState';

const AM = { name: 'Daniel Okafor', email: 'daniel.okafor@dragonpass.com' };

// The switch is not product — it stands in for an account manager changing the
// plan offline, which is the only way this moves in the real one. It lives
// beside the fact it changes, so a reviewer looking for what plan the account
// is on finds both in one place.
const DEMO_STATES: { value: PaidState; label: string }[] = [
  { value: 'free', label: 'Free' },
  { value: 'trial', label: 'Trial' },
  { value: 'trial-expired', label: 'Trial over' },
  { value: 'subscribed', label: 'PRO' },
  { value: 'subscription-expired', label: 'Lapsed' },
];

export function SettingsPlanTab() {
  const { state, setState, daysLeft, date, startedOn } = usePaid();
  const { inTest } = useTestScope();

  return (
    <div className="py-6">
      <h2 className="font-['Cabin',sans-serif] font-bold text-[22px] text-[#0a2333]">Plan</h2>
      <p className="font-['Cabin',sans-serif] text-[13px] text-[#6a7282] mb-4">
        Your plan is set by your account manager. Changes are made offline.
      </p>

      <PlanCard
        state={state}
        daysLeft={daysLeft}
        date={date}
        startedOn={startedOn}
        accountManager={AM}
      />

      {/* Never in a usability test: a participant who finds it can hand
          themselves PRO, and the session stops being about a free tenant. */}
      {!inTest && (
      <div className="mt-4 rounded-xl border border-dashed border-[#cad5e2] bg-[#f9fafb] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-['Cabin',sans-serif] font-semibold text-[13px] text-[#0a2333]">
              Prototype only — stand in for the account manager
            </p>
            <p className="mt-0.5 font-['Cabin',sans-serif] text-[12px] text-[#6a7282]">
              Plans are set offline, so the product has no control like this. It is here to reach each state without
              playing out a 90-day trial first.
            </p>
          </div>
          <div className="w-[200px] shrink-0">
            <Select
              value={state}
              onChange={v => setState(v as PaidState)}
              options={DEMO_STATES.map(d => ({ value: d.value, label: d.label }))}
              className="h-9 rounded-lg px-3 text-[13px]"
            />
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
