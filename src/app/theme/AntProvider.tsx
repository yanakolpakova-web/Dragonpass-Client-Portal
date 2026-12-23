import type { ReactNode } from 'react';
import { ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import { dragonpassTheme } from './antdTheme';
import { IconDefaults } from '../components/shared/IconDefaults';

/**
 * Ant's styles go into a CSS layer named `antd`. The layer's position is not
 * set here - Ant declares it at runtime, which lands it last and highest. The
 * order is pinned instead by the `@layer antd;` line at the top of
 * styles/index.css, which puts it after Tailwind's base and before its
 * utilities. Measured, not assumed: Tailwind's preflight does not strip Ant's
 * components, and a Tailwind class on a ported component still wins.
 *
 * It also carries the icon defaults, so the stroke weight is set once for the
 * app and for Storybook alike rather than twice (D93).
 */
export function AntProvider({ children }: { children: ReactNode }) {
  return (
    <StyleProvider layer>
      <ConfigProvider theme={dragonpassTheme}>
        <IconDefaults>{children}</IconDefaults>
      </ConfigProvider>
    </StyleProvider>
  );
}
