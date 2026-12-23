import type { ReactNode } from 'react';
import { Drawer as AntDrawer } from 'antd';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /**
   * The panel's width in pixels — what `w-[Npx] sm:max-w-[Npx]` used to say.
   * Ant calls it `size`, since the same prop is the height of a top or bottom
   * drawer; `width` is deprecated in 6 and warns.
   */
  width: number;
  /**
   * The header block. Unlike the dialogs, this goes to Ant rather than into
   * `children`: a Drawer draws no close button of its own outside a header, so
   * a header in the body would mean hand-rolling the X back. `placement: end`
   * puts it on the right, where the sheets had it.
   */
  header: ReactNode;
  children: ReactNode;
}

export function Drawer({ open, onClose, width, header, children }: DrawerProps) {
  return (
    <AntDrawer
      open={open}
      onClose={onClose}
      placement="right"
      size={width}
      title={header}
      closable={{ placement: 'end' }}
      destroyOnHidden
    >
      {children}
    </AntDrawer>
  );
}
