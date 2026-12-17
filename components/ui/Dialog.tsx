'use client';

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Hides the visible title (it stays available to screen readers). */
  bare?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Native <dialog>: focus trap, Escape and top layer come from the browser. */
export function Dialog({ open, onClose, title, bare, className = 'max-w-md', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>('input, textarea')?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onMouseDown={e => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] overflow-y-auto rounded-panel border border-line bg-panel p-0 text-ink ${open ? 'motion-safe:animate-pop' : ''} ${className}`}
    >
      {open && (
        bare ? (
          <>
            <h2 id={titleId} className="sr-only">{title}</h2>
            {children}
          </>
        ) : (
          <div className="p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id={titleId} className="title text-xl">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="btn btn-icon btn-ghost -mr-2 -mt-1.5">
                <X size={18} aria-hidden />
              </button>
            </div>
            {children}
          </div>
        )
      )}
    </dialog>
  );
}
