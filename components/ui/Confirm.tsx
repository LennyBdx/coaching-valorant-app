'use client';

import { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { useToast } from '@/components/ui/Toast';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** May reject: the dialog then stays open and the error is announced. */
  onConfirm: () => void | Promise<void>;
}

export function Confirm({ open, onClose, title, message, confirmLabel, cancelLabel = 'Cancel', onConfirm }: Props) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  async function run() {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      toast('It did not work. Try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p className="text-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn btn-md btn-secondary">{cancelLabel}</button>
        <button type="button" onClick={run} disabled={busy} className="btn btn-md btn-danger">{confirmLabel}</button>
      </div>
    </Dialog>
  );
}
