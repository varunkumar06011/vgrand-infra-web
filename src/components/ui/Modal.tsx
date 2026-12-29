'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** Native dialog: the browser handles focus, Escape and keeping the page behind out of reach. */
export default function Modal({ open, onClose, title, locked = false, children }: {
  open: boolean;
  onClose: () => void;
  title: string;
  /** true while something is being sent: cannot be closed */
  locked?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d || !open) return;
    if (!d.open) d.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      if (d.open) d.close();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); if (!locked) onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget && !locked) onClose(); }}
      className="m-auto max-h-[92dvh] w-[min(520px,calc(100vw-24px))] overflow-y-auto rounded-[3px] bg-haze-50 p-0 text-night shadow-[0_30px_80px_-20px_rgba(18,20,48,0.6)] backdrop:bg-night-900/75"
    >
      <div className="p-6 sm:p-9">
        <button
          type="button"
          onClick={onClose}
          disabled={locked}
          aria-label="Close"
          className="float-right -mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-full border border-night/30 transition-colors hover:bg-night hover:text-white disabled:opacity-40"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
