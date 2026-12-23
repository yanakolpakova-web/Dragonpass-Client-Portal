import { useState, type ReactNode } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import { Dropdown } from 'antd';
import { Button } from './Button';
import { CONTROL_OPEN } from './fieldStyles';
import { cn } from './cn';

export interface DropdownOption {
  value: string;
  /** The row's text, and the trigger's unless `trigger` says otherwise. */
  label: string;
  /** What the row draws, where it is more than the label — a glyph, a badge. */
  menuLabel?: ReactNode;
  /** A short form for the trigger: `EN` in the header, `English` in the menu. */
  trigger?: string;
}

interface DropdownButtonProps {
  /** The control's name. A filter wears it until it is set; a picker never does. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  /** A leading glyph on the trigger. The caller computes it, so it may follow the selection. */
  icon?: ReactNode;
  /**
   * Whether the control can go back to having no value.
   *
   * It is the one thing that tells the two uses apart, so it decides the whole
   * shape. **A filter clears** (`true`, the default): the menu opens with an
   * `Any status` row, and the trigger says `Status` until something is chosen,
   * then `Status: Failed` — it has to name itself, since an unset filter shows
   * no value to be named by. **A picker does not** (`false`): there is always
   * a language and always a channel, so the trigger simply shows the one that
   * is chosen and the menu has nothing to clear.
   */
  clearable?: boolean;
  /** Which edge the menu lines up with. The header's right-hand controls need `right`. */
  align?: 'left' | 'right';
  className?: string;
  title?: string;
  /**
   * Controlled open state. Left out, the control opens and closes itself.
   * The header passes it because a usability test can put a control out of
   * scope, where it stays on screen but does not open (D102).
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * A button that opens a menu — the filters on every list, and the channel and
 * language pickers in the header.
 *
 * It was `FilterSelect` until D127, which was the wrong name twice over: the
 * header's pickers are not filters, and the thing it is not is a `Select` —
 * a field in a form, filling a width, with a label above it. This one hugs
 * its label and sits in a row of controls.
 *
 * The trigger is our own outline button, so it takes the control height and
 * the border states from the theme like everything beside it; the menu is
 * Ant's, so it takes the 320px cap from `--dp-menu-max-h` and draws the
 * chosen row on `surface.selected` without the caller passing anything.
 */
export function DropdownButton({
  label,
  value,
  onChange,
  options,
  icon,
  clearable = true,
  align = 'left',
  className = '',
  title,
  open: openProp,
  onOpenChange,
}: DropdownButtonProps) {
  const [openState, setOpenState] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : openState;
  const setOpen = (v: boolean) => {
    if (!controlled) setOpenState(v);
    onOpenChange?.(v);
  };
  const selected = options.find(o => o.value === value && o.value !== '');
  const rows: DropdownOption[] = clearable
    ? [{ value: '', label: `Any ${label.toLowerCase()}` }, ...options]
    : options;

  const triggerText = clearable
    ? selected
      ? `${label}: ${selected.trigger ?? selected.label}`
      : label
    : selected?.trigger ?? selected?.label ?? label;

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      trigger={['click']}
      placement={align === 'right' ? 'bottomRight' : 'bottomLeft'}
      menu={{
        selectedKeys: value ? [value] : clearable ? [''] : [],
        items: rows.map(o => ({ key: o.value, label: o.menuLabel ?? o.label })),
        onClick: ({ key }) => {
          onChange(key);
          setOpen(false);
        },
      }}
    >
      <Button
        variant="outlined"
        title={title}
        className={cn(
          'whitespace-nowrap',
          // Weight alone says "this one is set" — never a colour. A colour
          // here is a utility of equal weight to Ant's, so it would pin the
          // label and stop it moving on hover while the border still moved.
          (selected || !clearable) && 'font-medium',
          open && CONTROL_OPEN,
          className,
        )}
      >
        {icon}
        {triggerText}
        <CaretDown
          size={14}
          // No colour: the chevron is part of the control, so it travels with
          // the label through hover, press and open, like every other icon on
          // a button (D63).
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </Button>
    </Dropdown>
  );
}
