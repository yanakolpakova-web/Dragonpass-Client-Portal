import { useState } from 'react';
import { ShareNetwork, DownloadSimple } from '@phosphor-icons/react';
import { EnvironmentProvider } from '../app/contexts/EnvironmentContext';
import { SegmentedToggle } from '../app/components/shared/SegmentedToggle';
import { TestModeBanner } from '../app/components/shared/TestModeBanner';
import { TestModeBadge } from '../app/components/shared/TestModeBadge';
import { TrialBadge } from '../app/components/shared/TrialBadge';
import { PaidMark, PaidCornerMark, PaidControl } from '../app/components/shared/PaidMark';
import { TableSkeleton } from '../app/components/shared/Skeleton';
import { CONTROL_BASE } from '../app/components/shared/fieldStyles';

/**
 * The shared components that moved onto Ant, rendered live.
 *
 * Everything here is the real component, imported from where the app imports
 * it — not a copy. If one of them changes, this page changes with it.
 */

function Row({ name, note, children }: { name: string; note: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[190px_1fr] gap-6 items-start py-5 border-b border-[color:var(--border-default)]">
      <div>
        <code className="text-[12px] text-[color:var(--text-primary)]">{name}</code>
        <p className="text-[12px] text-[color:var(--text-disabled)] mt-1 leading-snug">{note}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}

export function SharedCheck() {
  const [grain, setGrain] = useState('daily');
  const [scope, setScope] = useState('all');

  return (
    <div className="mb-14">
      <h2 className="text-[20px] font-bold text-[color:var(--text-primary)] mb-1">Спільні компоненти на Ant</h2>
      <p className="text-[14px] text-[color:var(--text-tertiary)] mb-6 max-w-[760px]">
        Усе нижче — справжні компоненти, імпортовані звідти ж, звідки їх бере
        застосунок. Не копії: якщо щось зміниться в коді, зміниться й тут.
      </p>

      <Row name="SegmentedToggle" note="Ant Segmented. Поверхня, обраний сегмент і кольори тексту — із секції Segmented у темі; рамка в компоненті, бо Ant малює його без рамки.">
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedToggle
            ariaLabel="Grain"
            value={grain}
            onChange={setGrain}
            options={[
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
            ]}
          />
          <SegmentedToggle
            ariaLabel="Scope"
            value={scope}
            onChange={setScope}
            options={[
              { value: 'all', label: 'All', count: 24 },
              { value: 'mine', label: 'Mine', count: 3 },
            ]}
          />
        </div>
        <p className="text-[12px] text-[color:var(--text-disabled)] mt-2">Клікабельні — перемикаються.</p>
      </Row>

      <Row name="TestModeBanner · TestModeBadge" note="Ant Alert з banner, і Tag. Бурштин зі схваленої шкали: amber-100 під amber-800, лінія amber-500.">
        <EnvironmentProvider defaultEnvironment="test" skipStorage>
          <div className="border border-[color:var(--border-default)] rounded-lg overflow-hidden">
            <TestModeBanner />
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-[14px] text-[color:var(--text-primary)] font-bold">Analytics</span>
            <TestModeBadge />
          </div>
        </EnvironmentProvider>
        <p className="text-[12px] text-[color:var(--text-disabled)] mt-2">
          Лінія під банером — тінь, не рамка: будь-який border на banner-Alert тут обчислюється в нуль.
        </p>
      </Row>

      <Row name="TrialBadge" note="Ant Tag, той самий бурштин. tabular-nums, щоб 9 і 67 мали однакову ширину і бейдж не стрибав під час відліку.">
        <div className="flex flex-wrap items-center gap-3">
          <TrialBadge daysLeft={67} />
          <TrialBadge daysLeft={9} />
          <TrialBadge daysLeft={1} />
        </div>
      </Row>

      <Row name="PaidMark" note="Ant Tag, фіолетова шкала: violet-100 під violet-800. Текст був #5d0ec0, якого немає в жодній нашій шкалі.">
        <div className="flex flex-wrap items-center gap-4">
          <PaidMark />
          <PaidMark level="addon" />
          <PaidControl state="free">
            <span className="text-[14px] text-[color:var(--text-primary)]">Export this page</span>
          </PaidControl>
          <span className="relative inline-flex">
            <button className={`${CONTROL_BASE} w-9 h-9 rounded-lg flex items-center justify-center`}>
              <ShareNetwork size={16} className="text-[color:var(--text-secondary)]" />
            </button>
            <PaidCornerMark />
          </span>
          <span className="relative inline-flex">
            <button className={`${CONTROL_BASE} w-9 h-9 rounded-lg flex items-center justify-center`}>
              <DownloadSimple size={16} className="text-[color:var(--text-secondary)]" />
            </button>
            <PaidCornerMark />
          </span>
        </div>
        <p className="text-[12px] text-[color:var(--text-disabled)] mt-2">
          Кутова марка — всередині кнопки, тож вона частина того, у що влучає клік.
        </p>
      </Row>

      <Row name="Skeleton" note="Не переносився: ці скелетони повторюють розмітку кожної сторінки, і загальний Ant Skeleton замінив би це гіршим. Полагоджено інше — Bone не приймав style, тож ширини губились.">
        <div className="max-w-[560px]">
          <TableSkeleton rows={3} cols={5} />
        </div>
        <p className="text-[12px] text-[color:var(--text-disabled)] mt-2">Смужки тепер різної ширини — раніше були всі однакові.</p>
      </Row>

      <Row name="Смужка вкладок" note="Власні кнопки замість shadcn Tabs: Ant Tabs не несе дівайдер між системними й кастомними та + поза смужкою.">
        <p className="text-[12px] text-[color:var(--text-tertiary)]">
          Живе в <code>App.tsx</code> і окремо не виймається — дивитись на
          Аналітиці, рядок Overview · User Engagement · … · │ · +
        </p>
      </Row>
    </div>
  );
}
