import { useEffect } from 'react';
import { CalendarDots, Eye, LinkBreak } from '@phosphor-icons/react';
import { DragonpassLogo } from '../brand/DragonpassLogo';
import { DashboardCanvas } from '../DashboardCanvas';
import { useApp } from '../../store';
import { dateRangeLabel } from '../../timeSeries';
import { expiryLabel, hasExpired } from './sharedLink';
import type { SharedLink } from './sharedLink';

/**
 * What a share link opens, for someone who has no account here.
 *
 * It is not the portal with things taken away: there is no rail, no top bar,
 * no project or environment switcher and no account block, because none of
 * them mean anything to a viewer with nothing to navigate to. One dashboard,
 * the period it was shared for, and the date the link stops working.
 *
 * It carries no PRO marks either. A mark says what *this tenant* may do, and
 * the person reading a snapshot is not a tenant.
 */
export function SharedSnapshotView({ link }: { link: SharedLink }) {
  const { state, dispatch } = useApp();
  const dashboard = state.dashboards.find(d => d.id === link.dashboardId);

  // The sharer's period, not whatever this browser last had: the link is the
  // only thing that says what this page shows.
  useEffect(() => {
    dispatch({ type: 'SET_FILTER_SCOPE', payload: null });
    dispatch({ type: 'SET_DATE_RANGE', payload: link.range });
  }, [link.dashboardId]);

  if (hasExpired(link.expires)) {
    return (
      <DeadLink
        title="This link has expired"
        body={`It stopped working on ${expiryLabel(link.expires!)}. Ask whoever shared it to send a new one.`}
      />
    );
  }

  if (!dashboard) {
    return (
      <DeadLink
        title="This link is no longer available"
        body="The dashboard it pointed to has been deleted or the link was mistyped. Ask whoever shared it to send a new one."
      />
    );
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[color:var(--surface-page)]">
      <SnapshotBar />

      <div className="flex-1 overflow-auto">
        <div className="mx-auto w-full max-w-[1280px]">
          <div className="px-6 pt-6">
            <h1 className="font-bold text-[24px] text-[color:var(--text-primary)]">{dashboard.name}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[color:var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDots size={14} className="text-[color:var(--text-tertiary)]" />
                {dateRangeLabel(link.range)}
              </span>
              <span className="text-[color:var(--text-tertiary)]">·</span>
              <span>{dashboard.description}</span>
            </div>
          </div>

          {/* The same widgets the account sees, with nothing to act on them. */}
          <DashboardCanvas widgetIds={dashboard.widgets} layout={dashboard.layout} readOnly />

          <p className="px-6 pb-8 text-[12px] text-[color:var(--text-tertiary)]">
            {link.expires
              ? `This link expires on ${expiryLabel(link.expires)}.`
              : 'This link does not expire.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Everything the viewer gets instead of a top bar. The pill is dropped on a
 * dead link: there is nothing there to be view-only about.
 */
function SnapshotBar({ pill = true }: { pill?: boolean }) {
  return (
    <header className="shrink-0 h-14 bg-[color:var(--surface-default)] border-b border-[color:var(--border-default)] px-6 flex items-center justify-between">
      <DragonpassLogo className="h-[18px] w-auto" />
      {pill && (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[color:var(--badge-neutral-bg)] text-[12px] font-semibold text-[color:var(--text-secondary)]">
          <Eye size={12} />
          VIEW ONLY
        </span>
      )}
    </header>
  );
}

/**
 * An expired or broken link, on the same bar: the viewer should still be able
 * to see where they landed. It offers no way in — there is nothing here they
 * could sign in to — so it names the one person who can help, the sharer.
 */
function DeadLink({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-[color:var(--surface-page)]">
      <SnapshotBar pill={false} />
      <div className="flex-1 flex items-start justify-center px-6 pt-[18vh]">
        <div className="w-full max-w-[420px] text-center">
          <span className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-[color:var(--surface-default)] border border-[color:var(--border-default)]">
            <LinkBreak size={20} className="text-[color:var(--icon-secondary)]" />
          </span>
          <h1 className="mt-4 font-bold text-[20px] text-[color:var(--text-primary)]">{title}</h1>
          <p className="mt-2 text-[14px] text-[color:var(--text-secondary)] leading-relaxed">{body}</p>
        </div>
      </div>
    </div>
  );
}

/** The view at the size the browser gives it. The deck draws it at 1440x900. */
export function SharedSnapshotPage({ link }: { link: SharedLink }) {
  return (
    <div className="h-screen w-screen overflow-hidden">
      <SharedSnapshotView link={link} />
    </div>
  );
}
