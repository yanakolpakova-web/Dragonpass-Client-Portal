import { forwardRef, Fragment, type ReactNode } from 'react';

export interface Tab {
  id: string;
  label: string;
}

interface TabsProps {
  tabs: Tab[];
  value: string;
  onChange: (id: string) => void;
  /**
   * Draw a divider after this many tabs — the split between the dashboards
   * that ship with the product and the ones the tenant saved.
   */
  dividerAfter?: number;
  /**
   * Pinned past the strip's end, outside the part that scrolls, so reaching it
   * never depends on how many tabs there are. The `+` on Analytics.
   */
  action?: ReactNode;
  className?: string;
}

/**
 * The strip of tabs above a page's content.
 *
 * Ant's `Tabs` draws its own nav, ink bar and overflow menu, and could carry
 * neither the divider nor an action pinned outside the scrolling strip — so
 * this is its own buttons, and `aria-selected` says which one is open.
 *
 * **The strip is the flex item that shrinks** (`min-w-0 overflow-x-auto`) and
 * the action is `shrink-0`, so with few tabs the action still sits right after
 * the last one rather than against the far edge. The rule underneath is on the
 * wrapper around both, so it runs the full width as one line.
 *
 * **The ref lands on the wrapper**, and the component forwards it (D96): a
 * caller scrolls the open tab back into view through it, and a component that
 * drops a ref leaves that effect dead with nothing to show for it.
 */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { tabs, value, onChange, dividerAfter, action, className = '' },
  ref,
) {
  return (
    <div ref={ref} className={`flex items-stretch border-b border-[color:var(--border-default)] ${className}`}>
      <div
        role="tablist"
        className="no-scrollbar flex min-w-0 justify-start overflow-x-auto -mb-px"
      >
        {tabs.map((tab, i) => (
          <Fragment key={tab.id}>
            {dividerAfter === i && i > 0 && (
              <span aria-hidden className="shrink-0 self-center mx-2 h-4 w-px bg-[color:var(--border-default)]" />
            )}
            <button
              role="tab"
              type="button"
              aria-selected={value === tab.id}
              onClick={() => onChange(tab.id)}
              className={tabTrigger(value === tab.id)}
            >
              {tab.label}
            </button>
          </Fragment>
        ))}
      </div>
      {action}
    </div>
  );
});

/**
 * An open tab is navy with a navy rule under it; the rest are `text.tertiary` and
 * darken on hover. The weight is written on both branches — nothing sets a
 * weight by element any more (D119).
 */
export const tabTrigger = (active: boolean) =>
  `cursor-pointer flex-none whitespace-nowrap border-b-2 focus-visible:outline-none px-4 py-2.5 text-[14px] transition-colors ${
    active
      ? 'border-b-[color:var(--border-pressed)] text-[color:var(--text-primary)] font-semibold'
      : 'border-b-transparent text-[color:var(--text-tertiary)] hover:text-[color:var(--text-primary)] font-medium'
  }`;
