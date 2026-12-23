import { Switch as AntSwitch } from 'antd';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** What a screen reader announces, where no visible label sits beside it. */
  'aria-label'?: string;
}

/**
 * A setting that is on or off and takes effect at once — a usage alert, a
 * channel. It is **not** a choice between two things: that is
 * `SegmentedToggle`, which names both sides.
 *
 * Ant's underneath, so the track takes `colorPrimary` from the theme and the
 * disabled, focus and hover states come with it. The one it replaced was a
 * `<button>` with two hand-written fills and no `role`, so a screen reader
 * read it as a button with no name and no state (D128).
 *
 * **A paid switch carries no crown of its own.** There is no label beside it
 * for a pill to sit against, so the mark goes on the section heading and the
 * switch calls `runPaid` (D101) — four marks in one card would read as four
 * separate paid things.
 */
export function Switch({ checked, onChange, disabled, 'aria-label': ariaLabel }: SwitchProps) {
  return (
    <AntSwitch checked={checked} onChange={onChange} disabled={disabled} aria-label={ariaLabel} />
  );
}
