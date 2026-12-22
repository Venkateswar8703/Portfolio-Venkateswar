"use client";

import { ReactNode, useEffect, useRef } from "react";
import { X } from "lucide-react";

export function Modal({
  children,
  close,
  label,
}: {
  children: ReactNode;
  close: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const original = document.documentElement.style.overflow;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = original;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={label}
    >
      <div className="sheet-inner">
        <button aria-label="Close dialog" className="round sheet-close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
