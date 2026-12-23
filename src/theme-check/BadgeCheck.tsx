import { Badge, TONES, type BadgeTone } from '../app/components/shared/Badge';

/**
 * The five badge tones, and what each one now covers.
 *
 * The map is imported from Badge.tsx rather than copied, so this page cannot
 * drift from what actually renders.
 */

const SCALE: Record<BadgeTone, string> = {
  success: 'green', warning: 'amber', info: 'blue', neutral: 'slate', error: 'red',
};

// Every label in the product that lands on each tone, so a tone's whole reach
// is visible at once.
// Read off the running app, not guessed: every badge rendered on Orders,
// Benefits Usage, Benefit Activation, Team, Channels, Modules, Developers and
// Export Management, grouped by the colour it actually came out.
const COVERS: Record<BadgeTone, string[]> = {
  success: ['CONFIRMED', 'ACTIVE', 'Active', 'Live', 'Success', 'Used'],
  warning: ['PENDING', 'INVITED', 'Pay as you go', 'Requested', 'Partial Failed'],
  info:    ['Unlimited', 'Processing'],
  neutral: ['Inactive', 'Coming Soon', 'ADMIN', 'MANAGER', 'VIEWER', 'CUSTOM'],
  error:   ['CANCELLED', 'Failed', 'Exhausted'],
};
const WAS: Record<BadgeTone, string> = {
  success: 'confirmed + active — дві різні зелені на той самий стан',
  warning: 'pending + low + requested + payg — три назви для одного',
  info:    'unlimited + processing — один синій, дві копії',
  neutral: 'inactive + available + entitlement + discount',
  error:   'cancelled + exhausted',
};

// TONES holds `var(--badge-…)` rather than hexes since D170, so the value has
// to be read off the document to be shown. Naming the token and showing what
// it currently resolves to is the point of this page.
function resolve(value: string) {
  const m = /^var\((--[\w-]+)\)$/.exec(value.trim());
  if (!m || typeof window === 'undefined') return value;
  return getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || value;
}

function Swatch({ hex, name }: { hex: string; name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="w-3.5 h-3.5 rounded border border-[color:var(--border-default)] shrink-0"
            style={{ background: hex }} />
      <code className="text-[12px] text-[color:var(--text-tertiary)]">{name} {resolve(hex)}</code>
    </span>
  );
}

export function BadgeCheck() {
  const tones = Object.keys(TONES) as BadgeTone[];
  return (
    <div className="mb-14">
      <h2 className="text-[20px] font-bold text-[color:var(--text-primary)] mb-1">Бейджі — п'ять тонів</h2>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6 max-w-[760px]">
        Колір бейджа тепер означає <b>стан</b>, а не назву запису. Тринадцять
        довільних пар згорнулись у п'ять тонів, кожен — пара <code>-100</code> /
        <code>-800</code> зі своєї шкали в <code>primitives.json</code>.
      </p>

      <div className="grid grid-cols-[110px_150px_1fr_1fr] gap-4 pb-2 mb-1
                      border-b-2 border-[#0a2333] text-[12px] font-semibold
                      text-[color:var(--text-primary)] uppercase tracking-wider">
        <div>Тон</div><div>Вигляд</div><div>Значення</div><div>Що сюди входить</div>
      </div>

      {tones.map(t => {
        const [bg, text] = TONES[t];
        return (
          <div key={t} className="grid grid-cols-[110px_150px_1fr_1fr] gap-4 items-start
                                  py-4 border-b border-[color:var(--border-default)]">
            <div>
              <code className="text-[12px] text-[color:var(--text-primary)]">{t}</code>
              <div className="text-[12px] text-[color:var(--text-disabled)] mt-0.5">{SCALE[t]}</div>
            </div>
            <div><Badge tone={t}>{COVERS[t][0]}</Badge></div>
            <div className="flex flex-col gap-1">
              <Swatch hex={bg} name={`${SCALE[t]}-100`} />
              <Swatch hex={text} name={`${SCALE[t]}-800`} />
            </div>
            <div>
              <div className="flex flex-wrap gap-1.5">
                {COVERS[t].map(l => <Badge key={l} tone={t}>{l}</Badge>)}
              </div>
              <div className="text-[12px] text-[color:var(--text-disabled)] mt-2">було: {WAS[t]}</div>
            </div>
          </div>
        );
      })}

      <div className="mt-8 grid grid-cols-2 gap-8 max-w-[900px]">
        <div className="bg-white border border-[color:var(--border-default)] rounded-lg p-4">
          <h3 className="text-[14px] font-bold text-[color:var(--text-primary)] mb-2">Кроки шкали</h3>
          <p className="text-[12px] text-[color:var(--text-tertiary)] mb-3">
            Ти назвала шкали, але не кроки. Я запропонувала{' '}
            <code>-100</code> / <code>-800</code> скрізь — одне правило без
            винятків — і ти лишила <code>-800</code> (11 груд.). Питання закрите.
          </p>
          <p className="text-[12px] text-[color:var(--text-tertiary)]">
            Найсильніше правило видно на сірому: текст помітно темніший за
            <code> #62748e</code>, який ці бейджі мали раніше.
          </p>
          <div className="flex items-center gap-3 mt-3">
            <Badge tone="neutral">INACTIVE</Badge>
            <code className="text-[12px] text-[color:var(--text-tertiary)]">slate-700 #314158</code>
          </div>
        </div>

        <div className="bg-white border border-[color:var(--border-default)] rounded-lg p-4">
          <h3 className="text-[14px] font-bold text-[color:var(--text-primary)] mb-2">
            Двоє, що вирішились окремо
          </h3>
          <ul className="text-[12px] text-[color:var(--text-tertiary)] space-y-2">
            <li>
              <b>PAYG</b> не був у списку тонів. Лишився у warning — той самий
              бурштиновий, що мав до міграції.
            </li>
            <li>
              <b>Ролі</b> (Admin, Manager, Viewer, Custom) і <b>тип ролі</b> —
              це класифікація, не стан, тож усі читаються нейтрально.
              Кольорової різниці між ролями більше немає.
            </li>
          </ul>
          <p className="text-[12px] text-[color:var(--text-disabled)] mt-3">Яна, 11 груд.: лишити як є.</p>
        </div>
      </div>

      <div className="mt-6 bg-white border border-[color:var(--border-default)] rounded-lg p-4 max-w-[900px]">
        <h3 className="text-[14px] font-bold text-[color:var(--text-primary)] mb-2">Регістр</h3>
        <p className="text-[12px] text-[color:var(--text-tertiary)]">
          Підписи великими літерами, і це робить сам компонент. У даних стан
          подекуди записаний по-різному — <code>ACTIVE</code> на Team проти{' '}
          <code>Active</code> на Benefits — але на екрані різниці вже немає.
        </p>
      </div>

      <p className="text-[12px] text-[color:var(--text-tertiary)] mt-6 max-w-[760px]">
        <b>Entitlement і Discount більше не бейджі</b> — у таблиці Orders це
        звичайний текст у клітинці, як ти просила.
      </p>
    </div>
  );
}
