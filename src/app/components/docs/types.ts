import type { ReactNode } from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

export interface Frame {
  id: string;
  title: string;
  description: string;
  category?: string;
  render: () => ReactNode;
}

export interface FlowTab {
  id: string;
  label: string;
  icon: PhosphorIcon;
  frames: Frame[];
  /** Kept in the code, left out of the tab strip: out of date, or not for the handoff. */
  hidden?: boolean;
}
