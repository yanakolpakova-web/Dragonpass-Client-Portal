import type { ReactNode } from 'react';
import { AppProvider } from '../../store';
import { EnvironmentProvider } from '../../contexts/EnvironmentContext';
import { ScopeProvider } from '../../contexts/ScopeContext';

interface DocFrameProps {
  environment?: 'test' | 'production';
  children: ReactNode;
}

export function DocFrame({ environment = 'production', children }: DocFrameProps) {
  return (
    <EnvironmentProvider defaultEnvironment={environment} skipStorage>
      <AppProvider>
        <ScopeProvider>{children}</ScopeProvider>
      </AppProvider>
    </EnvironmentProvider>
  );
}
