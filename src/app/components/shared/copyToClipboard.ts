import { toast } from './Toasts';

// A clipboard write can be refused — no permission, or a page served over plain
// http — so the outcome is always reported rather than assumed. Pass a
// description only for values that are safe to show again on screen.
export async function copyToClipboard(value: string, message: string, description?: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(message, description ? { description } : undefined);
  } catch {
    toast.error('Could not copy to the clipboard', {
      description: 'Your browser blocked the request. Copy it by hand instead.',
    });
  }
}
