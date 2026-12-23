import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ComponentRef, ReactNode } from 'react';
import { Button as AntButton } from 'antd';
import type { ButtonProps as AntButtonProps } from 'antd';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { cn } from './cn';

// `color` is dropped along with `type`: the HTML attribute is a plain string,
// while Ant's prop of the same name is its own union of colour names, so
// passing ours straight through does not type-check.
interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'color'> {
  /**
   * Which glyph, as the Phosphor component itself — `Trash`, not `<Trash />`.
   * Any icon in the library. The button sizes it and leaves its colour alone,
   * so it is whatever colour the button is, in every state.
   */
  icon: PhosphorIcon;
  /**
   * What the button does, in words. Required: there is no label to read it
   * from, and without one the button announces nothing.
   */
  'aria-label': string;
  /**
   * Two shapes, each in two tones. `outlined` is the bordered square — the
   * dashboard's Share, Export, Edit, Delete. `text` is the borderless one
   * that lives on a white surface — the rail, the top bar, a row's own
   * actions. `destructiveOutlined` and `destructiveText` are those same two
   * shapes in red (D60). The bordered one keeps its neutral border and
   * carries the red in the glyph alone (D61).
   *
   * There is still no filled icon button, destructive or not: a 36px red
   * square with no word on it is a warning sign, not a control (D54).
   */
  variant?: Variant;
  loading?: boolean;
  /**
   * A mark in the top-right corner — `<PaidCornerMark />` on a paid action.
   * It sits inside the button, so a click on the mark is a click on the
   * control it marks (D178).
   */
  mark?: ReactNode;
}

type Variant = 'outlined' | 'text' | 'destructiveOutlined' | 'destructiveText';

// The destructive pair is the same two Ant types with `danger`, so the red and
// the way it moves come from the theme rather than from here (D60).
const ANT: Record<Variant, Pick<AntButtonProps, 'type' | 'danger'>> = {
  outlined: { type: 'default' },
  // Ant's `text`, not `link`: it is the one that brings a hover surface, which
  // the theme points at the nav's own (D59).
  text: { type: 'text' },
  // Not `danger`: Ant's danger outlined turns the border red too, and the
  // bordered destructive keeps the neutral border (D61). The glyph's red
  // comes from `icon-destructive` in antd-overrides.css instead.
  destructiveOutlined: { type: 'default' },
  destructiveText: { type: 'text', danger: true },
};

/**
 * A button that is only an icon. Its own component rather than a Button
 * variant (D59): the square is fixed at 36×36, so it has none of the Button's
 * horizontal padding, and none of its booleans — there is nothing to turn on
 * or off, only which glyph it carries.
 */
export const IconButton = forwardRef<ComponentRef<typeof AntButton>, IconButtonProps>(function IconButton({
  icon: Icon,
  variant = 'outlined',
  loading = false,
  mark,
  className = '',
  ...props
}, ref) {
  return (
    <AntButton
      ref={ref}
      {...ANT[variant]}
      loading={loading}
      className={cn(
        // A fixed square: the same 36px every control on the row is, and the
        // same 36px across. `p-0` because there is no label for padding to
        // sit beside — the glyph is centred in the square instead.
        // `relative` is what the corner mark is placed against.
        'relative inline-flex h-9 w-9 shrink-0 items-center justify-center p-0',
        variant === 'destructiveOutlined' && 'icon-destructive',
        className,
      )}
      {...props}
    >
      {/* No colour and no size class: 16px is the standalone-icon size, and
          Phosphor draws in `currentColor`, so the glyph follows the button
          through hover, press and disabled on its own. */}
      {loading ? null : <Icon size={16} />}
      {mark}
    </AntButton>
  );
});
