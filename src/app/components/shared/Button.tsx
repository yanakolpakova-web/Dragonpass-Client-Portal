import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ComponentRef, ReactNode } from 'react';
import { Button as AntButton } from 'antd';
import type { ButtonProps as AntButtonProps } from 'antd';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { cn } from './cn';

// `color` is dropped along with `type`: the HTML attribute is a plain string,
// while Ant's prop of the same name is its own union of colour names, so
// passing ours straight through does not type-check.
interface BaseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'color'> {
  /**
   * Which glyph, as the Phosphor component itself — `DownloadSimple`, not
   * `<DownloadSimple />`. The button sizes it and leaves its colour alone, so the
   * icon is whatever colour the label is, in every state.
   */
  icon?: PhosphorIcon;
  /** Show the icon before the label. */
  iconLeft?: boolean;
  /** Show the icon after the label. */
  iconRight?: boolean;
  /**
   * The button is working. It keeps its label and its width, swaps a left
   * icon for the spinner, and stops responding — Ant disables it while it
   * spins, without greying it out.
   */
  loading?: boolean;
  children: ReactNode;
  className?: string;
  htmlType?: 'button' | 'submit' | 'reset';
}

/**
 * Five variants. `destructive` and `destructiveText` are the same two shapes
 * as `primary` and `text`, in red: a dialog's Delete, and a destructive line
 * in a menu. There is deliberately no outlined destructive — a red border
 * around a neutral label says less than a red label does, and three ways to
 * say "this deletes something" is two too many.
 */
type Variant = 'primary' | 'outlined' | 'text' | 'destructive' | 'destructiveText';

interface ButtonProps extends BaseProps {
  variant?: Variant;
}

// Surface, border, hover, press and focus all come from the theme. What is
// left here is the shape of each variant and the gap between an icon and its
// label, which Ant does not add for plain children.
const SHAPE = {
  primary: 'px-4 gap-2',
  outlined: 'px-3 gap-1.5',
  text: 'gap-1.5 px-0',
  destructive: 'px-4 gap-2',
  destructiveText: 'gap-1.5 px-0',
} as const;

// A destructive button is the same Ant button with `danger` on it, so its red
// comes from the theme's error tokens rather than from anything written here.
// Typed as one shape rather than `as const`: a union of object literals
// cannot be spread into Ant's props without TypeScript losing the narrowing.
type AntShape = Pick<AntButtonProps, 'type' | 'danger'>;

const ANT: Record<Variant, AntShape> = {
  primary: { type: 'primary' },
  outlined: { type: 'default' },
  text: { type: 'link' },
  destructive: { type: 'primary', danger: true },
  destructiveText: { type: 'link', danger: true },
};

// The ref is forwarded, and it is not a nicety: Ant's Dropdown, Tooltip and
// Popover reach for their trigger's DOM node, and when they cannot get one
// they silently wrap the child in a `<span>` and copy its className onto it.
// That span has no border-radius, so an open filter's ring was drawn twice —
// once correctly on the button, once as a square around it (Yana, 18 Dec).
export const Button = forwardRef<ComponentRef<typeof AntButton>, ButtonProps>(function Button({
  variant = 'primary',
  icon: Icon,
  iconLeft = false,
  iconRight = false,
  loading = false,
  children,
  className = '',
  htmlType,
  ...props
}, ref) {
  // While it spins, Ant draws the spinner where a left icon would go. Ours
  // steps aside rather than sitting next to it — two glyphs on the left is
  // one too many, and the spinner is saying the more important thing.
  const showLeft = Boolean(Icon) && iconLeft && !loading;
  const showRight = Boolean(Icon) && iconRight;

  return (
    <AntButton
      ref={ref}
      {...ANT[variant]}
      loading={loading}
      htmlType={htmlType}
      className={cn(
        // The button hugs whatever it holds and never breaks across two lines:
        // `w-auto` so it is as wide as its contents, `whitespace-nowrap` so a
        // long label widens the button instead of wrapping inside it.
        'inline-flex w-auto items-center justify-center whitespace-nowrap',
        SHAPE[variant],
        className,
      )}
      {...props}
    >
      {/* No colour on the icon, on purpose: Phosphor draws in `currentColor`, so
          the glyph follows the label through hover, press and disabled without
          anything here having to know those colours. `shrink-0` keeps it from
          being squeezed when the label is long. */}
      {showLeft && Icon && <Icon size={14} className="shrink-0" />}
      {children}
      {showRight && Icon && <Icon size={14} className="shrink-0" />}
    </AntButton>
  );
});
