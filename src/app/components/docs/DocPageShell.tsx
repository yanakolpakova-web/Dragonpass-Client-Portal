import type { ReactNode } from 'react';
import { TopBar } from '../TopBar';
import { IconNav } from '../IconNav';
import { TestModeBanner } from '../shared/TestModeBanner';
import { Toasts } from '../shared/Toasts';

interface DocPageShellProps {
  activeView: string;
  onNavigate: (id: string) => void;
  children: ReactNode;
}

export function DocPageShell({ activeView, onNavigate, children }: DocPageShellProps) {
  return (
    <div className="flex flex-col overflow-hidden bg-[color:var(--surface-page)]" style={{ width: 1440, height: 900 }}>
      <TopBar />
      <TestModeBanner />
      <div className="flex flex-1 overflow-hidden">
        <IconNav activeView={activeView} onNavigate={onNavigate} />
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden w-full">
            {children}
          </div>
        </main>
      </div>
      <Toasts />
    </div>
  );
}
