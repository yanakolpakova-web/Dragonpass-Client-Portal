import { useEffect } from 'react';
import { notification } from 'antd';
import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';
import { useApp } from '../../store';

export type ToastTone = 'success' | 'error' | 'info';

/**
 * A sentence the product says back after you did something - saved, copied,
 * failed to send. It removes itself after three seconds; if missing it would
 * cost the reader something, it is an `Alert` (D144).
 *
 * There were two of these until D184: this one, on Ant's `notification`, and a
 * hand-drawn one the store raised in the opposite corner. Now there is one,
 * and the store's `SET_TOAST` is shown by it.
 *
 * Ant's own `notification.success(...)` is a static function, and a static
 * function is outside React - it cannot read ConfigProvider, so it renders
 * against Ant's defaults and ignores this product's theme entirely. The
 * supported way round that is `useNotification`, whose api *is* inside the
 * tree; but a hook can only be called from a component, and these toasts are
 * raised from event handlers in a dozen places that are not.
 *
 * So the mounted component hands its api out through this module, and `toast`
 * below is the same call the rest of the app already makes.
 */
let api: ReturnType<typeof notification.useNotification>[0] | null = null;

const GLYPH = { success: CheckCircle, error: WarningCircle, info: Info } as const;

// Ant colours only the icon it draws itself; ours has to be told.
const GLYPH_COLOUR = {
  success: 'text-[color:var(--status-success-text)]',
  error: 'text-[color:var(--status-error-text)]',
  info: 'text-[color:var(--status-info-text)]',
} as const;

interface ToastOptions {
  /** A second line, for what the first one is about: a file name, an address. */
  description?: string;
  /** Seconds on screen. Three, unless it has to stay for a specimen: `false`. */
  duration?: number | false;
}

function show(tone: ToastTone, message: string, options?: ToastOptions) {
  const Glyph = GLYPH[tone];
  api?.[tone]({
    title: message,
    description: options?.description,
    duration: options?.duration ?? 3,
    icon: <Glyph size={16} className={GLYPH_COLOUR[tone]} />,
  });
}

export const toast = {
  success: (message: string, options?: ToastOptions) => show('success', message, options),
  error: (message: string, options?: ToastOptions) => show('error', message, options),
  info: (message: string, options?: ToastOptions) => show('info', message, options),
};

/** Where toasts are drawn. Mount it once, above everything that raises one. */
export function ToastHolder() {
  const [instance, holder] = notification.useNotification({
    // Bottom centre is the only edge with nothing pinned to it: the nav rail
    // holds the bottom left and the Dev Docs launcher the bottom right.
    placement: 'bottom',
    closeIcon: <X size={12} />,
  });
  api = instance;
  return holder;
}

/** The app's one: the holder, plus whatever the store has to say. */
export function Toasts() {
  const { state, dispatch } = useApp();

  useEffect(() => {
    if (!state.toastMessage) return;
    toast[state.toastType](state.toastMessage);
    dispatch({ type: 'SET_TOAST', payload: null });
  }, [state.toastMessage, state.toastType, dispatch]);

  return <ToastHolder />;
}
