import type { ReactElement } from 'react';
import { Dropdown } from 'antd';
import type { Icon } from '@phosphor-icons/react';

export interface ActionMenuItem {
  label: string;
  icon?: Icon;
  onClick: () => void;
  /** Destructive: the red of a destructive control, with a line above it. */
  danger?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  /** The control that opens it — an `IconButton`, or any element that takes a ref. */
  children: ReactElement;
  /** The side it prefers. Ant flips it where there is no room. */
  placement?: 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * A menu of things to do — a row's `⋮`, the account in the rail (D190).
 *
 * Not a `DropdownButton`: that one chooses a value and shows which, this one
 * acts and closes, so no row is ever marked as chosen.
 */
export function ActionMenu({ items, children, placement = 'bottomRight', open, onOpenChange }: ActionMenuProps) {
  return (
    <Dropdown
      trigger={['click']}
      placement={placement}
      open={open}
      onOpenChange={onOpenChange}
      menu={{
        items: items.flatMap((item, i) => [
          ...(item.danger && i > 0 ? [{ type: 'divider' as const }] : []),
          {
            key: item.label,
            label: item.label,
            icon: item.icon && <item.icon size={14} />,
            danger: item.danger,
            onClick: item.onClick,
          },
        ]),
      }}
    >
      {children}
    </Dropdown>
  );
}
