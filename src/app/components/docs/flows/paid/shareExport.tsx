import { useEffect } from 'react';
import type { Dashboard, DateRange } from '../../../../types';
import { ShareDashboardFields, SHARE_SUBTITLE, shareTitle } from '../../../analytics/ShareDashboardModal';
import { SharedSnapshotView } from '../../../share/SharedSnapshotPage';
import { EXPORT_SUBTITLE, ExportOptionsBody, ExportReadyTray } from '../../../exports/ExportFlow';
import { ExportTasksPanel } from '../../../settings/tabs/SettingsExportsTab';
import { ExportsProvider, useExports } from '../../../../contexts/ExportsContext';
import { DocFrame } from '../../DocFrame';
import { Code, Heading, ModalSpecimen, noop, Overline, Sheet, Text } from './kit';

const OVERVIEW = { id: 'sys-overview', name: 'Overview' } as Dashboard;

export function ShareModal() {
  return (
    <Sheet
      title="Share: what an entitled tenant gets"
      note="A free or expired tenant meets the paywall on this click. On a trial or a subscription the same click opens this dialog."
    >
      <div className="flex gap-14">
        <div>
          <Overline>Trial or subscribed</Overline>
          {/* The fields read the dashboard's own range, so they need the store. */}
          <DocFrame>
            <ModalSpecimen title={shareTitle(OVERVIEW.name)} subtitle={SHARE_SUBTITLE}>
              <ShareDashboardFields dashboard={OVERVIEW} onClose={noop} preview />
            </ModalSpecimen>
          </DocFrame>
        </div>
        <div className="w-[640px] space-y-6">
          <div>
            <Heading>The range is the dialog’s own</Heading>
            <Text className="mt-2">
              It opens on what the dashboard shows, and changing it here does not re-filter the page behind. The sharer
              and the reader are two audiences.
            </Text>
          </div>
          <div>
            <Heading>The sharer sets how long the link lives</Heading>
            <Text className="mt-2">
              7 days, 30 days or Never, with 30 days chosen at first. It is a separate clock from the trial. Whether a
              lapsed plan cuts a live link short is for the team to configure.
            </Text>
          </div>
          <div>
            <Heading>Copy sits beside the link</Heading>
            <Text className="mt-2">
              It acts on the link, and the footer acts on the dialog. Copying leaves the dialog open, so a second link
              with other terms can be copied without opening it again.
            </Text>
          </div>
          <div>
            <Heading>Open shared link is the primary</Heading>
            <Text className="mt-2">
              It is how the sharer checks what the other side will see, before anyone else does. It opens in a new tab.
              The page it leads to is on the next frame.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

const LAST_WEEK: DateRange = { label: 'Last 7 Days', value: '7d' };

/** The page the link opens, not a drawing of it. */
export function SharedSnapshot({ expires }: { expires: string | null }) {
  return (
    <DocFrame>
      <div className="overflow-hidden" style={{ width: 1440, height: 900 }}>
        <SharedSnapshotView link={{ dashboardId: 'sys-overview', range: LAST_WEEK, expires }} />
      </div>
    </DocFrame>
  );
}

export function ExportModal() {
  return (
    <Sheet
      title="Export: two questions"
      note="Every export in the product opens this one dialog: a widget, a dashboard, Orders, a benefit’s activity and its memberships. Only the title changes, and it names what is being exported."
    >
      <div className="flex gap-14">
        <div>
          <Overline>Any export</Overline>
          <ModalSpecimen title="Export GMV" subtitle={EXPORT_SUBTITLE}>
            <ExportOptionsBody onCancel={noop} onConfirm={noop} />
          </ModalSpecimen>
        </div>
        <div className="w-[640px] space-y-6">
          <div>
            <Heading>Nothing else to decide</Heading>
            <Text className="mt-2">
              The file type and the formatting are the only choices that change the file. The rows, the period and the
              columns come from the thing the tenant pressed Export on.
            </Text>
          </div>
          <div>
            <Heading>Formatting is on at first</Heading>
            <Text className="mt-2">
              Most people open the file to read it. Unticked, dates and amounts come out raw for a spreadsheet to work
              on, and the line under the checkbox shows what each choice produces.
            </Text>
          </div>
          <div>
            <Heading>It says where the file goes</Heading>
            <Text className="mt-2">Nothing is downloaded here. The file is prepared and appears in Export Management.</Text>
          </div>
          <div>
            <Heading>It comes after the paywall</Heading>
            <Text className="mt-2">
              A free tenant meets the paywall first. When their trial starts, this dialog opens by itself, because it is
              the action they clicked.
            </Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function TrayDemo() {
  const { request, requestExport, confirmExport } = useExports();
  useEffect(() => {
    requestExport({ title: 'Export GMV', taskLabel: 'GMV Metric' });
  }, [requestExport]);
  useEffect(() => {
    if (request) confirmExport({ format: 'csv', formatted: true });
  }, [request, confirmExport]);
  return <ExportReadyTray className="absolute bottom-6 right-6" />;
}

export function ExportTray() {
  return (
    <Sheet
      title="Where an export ends up"
      note="Export makes a task, so the answer is a file and not a message. It waits in the corner until it is dismissed, names the file and offers the one place to get it."
    >
      <div className="flex gap-14">
        <div>
          <Overline note="bottom right corner">Any page</Overline>
          <div className="relative h-[420px] w-[640px] overflow-hidden rounded-lg border border-[color:var(--border-default)] bg-[color:var(--surface-page)]">
            <ExportsProvider>
              <TrayDemo />
            </ExportsProvider>
          </div>
        </div>
        <div className="w-[640px] space-y-6">
          <div>
            <Heading>Why not a toast</Heading>
            <Text className="mt-2">
              A toast removes itself after three seconds, often before the file is ready, and it cannot hold the way to
              the file.
            </Text>
          </div>
          <div>
            <Heading>It finishes in place</Heading>
            <Text className="mt-2">
              It opens on Preparing your export and turns into Export ready. Nobody has to watch it: the file is in
              Export Management either way.
            </Text>
          </div>
          <div>
            <Heading>One name in both places</Heading>
            <Text className="mt-2">
              The tray shows the name Export Management lists, with the chosen extension, so the row is easy to
              recognise.
            </Text>
          </div>
          <div>
            <Heading>In the prototype it sits higher</Heading>
            <Text className="mt-2">The Dev Docs button holds that corner. In the product the corner is free.</Text>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

export function ExportTable() {
  return (
    <Sheet
      title="Export Management: the list every export lands in"
      note="Settings → Export Management, free for everyone. When the columns do not fit, the task name and the download stay at the edges and the rest scrolls between them."
    >
      <div className="flex items-start gap-8">
        <div className="w-[840px] shrink-0">
          <Overline>With exports</Overline>
          <ExportsProvider>
            <ExportTasksPanel />
          </ExportsProvider>
        </div>
        <div className="w-[488px]">
          <Overline>Nothing exported yet</Overline>
          <ExportsProvider initialTasks={[]}>
            <ExportTasksPanel />
          </ExportsProvider>
          <div className="mt-6 space-y-5">
            <div>
              <Heading>What a row answers</Heading>
              <Text className="mt-1.5">
                Is the file ready, is it the right data, what type is it, and until when can it be downloaded. Past that
                date the cell reads Expired and the download is off.
              </Text>
            </div>
            <div>
              <Heading>The name is cut in the middle</Heading>
              <Text className="mt-1.5">
                Names end in a time and an extension, which is what tells two exports of the same thing apart, so the end
                always stays visible.
              </Text>
            </div>
            <div>
              <Heading>No search on an empty page</Heading>
              <Text className="mt-1.5">
                With no rows there is nothing to search or page through. <Code>EmptyState</Code> says where exports come
                from instead.
              </Text>
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
