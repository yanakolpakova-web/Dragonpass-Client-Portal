import type { ReactNode } from 'react';
import { Modal as AntModal } from 'antd';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** `MODAL_SM` or `MODAL_LG` — never a number of its own (D132). */
  width: number;
  /**
   * The accessible name. The headers here are rich — an icon, a title and a
   * description — so Ant's own `title` cannot carry them; this labels the
   * dialog for a screen reader while the header stays in `children`.
   */
  label: string;
  children: ReactNode;
}

/**
 * Every dialog in the product. Ant's Modal brings the overlay, the portal, the
 * close button, focus handling and Escape; the body is the call site's own
 * markup, unchanged from what shadcn's DialogContent wrapped.
 *
 * `footer={null}` and `title={null}` on purpose: no dialog here uses Ant's
 * built-in pair. Each lays out its own buttons, which is why they differ -
 * a destructive confirm does not look like a form's Save.
 */
/**
 * **Two widths, and nothing between them** (D132). A dialog that picks its own
 * number gives the product ten of them, which is what it had: 420, 440, 448,
 * 460, 480, 520, 560, 620, 640, 680. Both are multiples of 8.
 *
 * `MODAL_SM` is a dialog that says one thing: a confirmation, a paywall, a
 * record opened for reading, a share sheet.
 *
 * `MODAL_LG` is one you work in: a form, an upload, anything holding a table
 * or a chart.
 */
export const MODAL_SM = 480;
export const MODAL_LG = 640;

export function Modal({ open, onClose, width, label, children }: ModalProps) {
  return (
    <AntModal
      open={open}
      onCancel={onClose}
      width={width}
      footer={null}
      title={null}
      centered
      destroyOnHidden
      aria-label={label}
      styles={{ body: { padding: 0 } }}
    >
      {children}
    </AntModal>
  );
}
