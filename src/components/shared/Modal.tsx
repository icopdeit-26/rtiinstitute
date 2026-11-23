"use client";

import { useEffect, useRef, type ReactNode } from "react";

const activeDialogs = new Set<HTMLDialogElement>();
let originalBodyOverflow = "";

export function Modal({ label, className, onClose, children }: {
  label: string;
  className: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    if (activeDialogs.size === 0) {
      originalBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    activeDialogs.add(dialog);
    return () => {
      if (dialog.open) dialog.close();
      activeDialogs.delete(dialog);
      if (activeDialogs.size === 0) document.body.style.overflow = originalBodyOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none border-0 text-[var(--text-primary)] ${className}`}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {children}
    </dialog>
  );
}
