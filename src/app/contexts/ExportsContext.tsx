import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { EXPORT_TASKS, expiryFrom } from '../components/settings/exportTasks';
import type { ExportTask } from '../components/settings/exportTasks';

export type ExportFormat = 'csv' | 'xls';

export interface ExportRequest {
  /** The modal's title: the action, named after what it acts on. */
  title: string;
  /** Goes into the task name, the way Export Management lists it. */
  taskLabel: string;
}

export interface ExportOptions {
  format: ExportFormat;
  formatted: boolean;
}

interface ExportsValue {
  tasks: ExportTask[];
  /** The request the options modal is open for, if any. */
  request: ExportRequest | null;
  /** The task the tray is showing, until it is dismissed. */
  tray: ExportTask | null;
  requestExport: (request: ExportRequest) => void;
  cancelRequest: () => void;
  confirmExport: (options: ExportOptions) => void;
  dismissTray: () => void;
}

const ExportsContext = createContext<ExportsValue | null>(null);

const OPERATOR = 'Alex Morgan';

/** 20261208121502 — the stamp the existing task names carry. */
function stamp(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function isoLocal(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/**
 * Export creates a task; it does not hand the browser a file (decision 6).
 * So the record of every export lives here, where both the thing that starts
 * one and the page that lists them can see it: the options modal, the tray
 * that reports the result, and Settings → Export Management.
 */
export function ExportsProvider({
  children,
  // The docs deck frames the list with nothing in it, which no tenant state in
  // the prototype produces on its own.
  initialTasks = EXPORT_TASKS,
}: {
  children: ReactNode;
  initialTasks?: ExportTask[];
}) {
  const [tasks, setTasks] = useState<ExportTask[]>(initialTasks);
  const [request, setRequest] = useState<ExportRequest | null>(null);
  const [trayId, setTrayId] = useState<string | null>(null);

  const confirmExport = useCallback(
    (options: ExportOptions) => {
      if (!request) return;
      const now = new Date();
      const id = `exp-${stamp(now)}`;
      const task: ExportTask = {
        id,
        name: `${request.taskLabel} Export ${stamp(now)}`,
        status: 'processing',
        fileSize: null,
        rows: null,
        submittedAt: isoLocal(now),
        completedAt: null,
        expiresAt: null,
        operator: OPERATOR,
        format: options.format,
        formatted: options.formatted,
      };

      setTasks(prev => [task, ...prev]);
      setTrayId(id);
      setRequest(null);

      // The task is prepared on the server, so the tray opens on the waiting
      // state and finishes there — the tenant never watches a spinner to get
      // their file, they carry on and come back to Export Management.
      setTimeout(() => {
        const done = new Date();
        const completedAt = isoLocal(done);
        setTasks(prev =>
          prev.map(t =>
            t.id === id
              ? {
                  ...t,
                  status: 'success',
                  fileSize: `${(18 + Math.random() * 40).toFixed(2)} KB`,
                  rows: 120 + Math.floor(Math.random() * 3800),
                  completedAt,
                  expiresAt: expiryFrom(completedAt),
                }
              : t,
          ),
        );
      }, 1600);
    },
    [request],
  );

  const value = useMemo<ExportsValue>(
    () => ({
      tasks,
      request,
      tray: tasks.find(t => t.id === trayId) ?? null,
      requestExport: setRequest,
      cancelRequest: () => setRequest(null),
      confirmExport,
      dismissTray: () => setTrayId(null),
    }),
    [tasks, request, trayId, confirmExport],
  );

  return <ExportsContext.Provider value={value}>{children}</ExportsContext.Provider>;
}

export function useExports() {
  const ctx = useContext(ExportsContext);
  if (!ctx) throw new Error('useExports must be used within ExportsProvider');
  return ctx;
}
