"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

export function BottomSheet({ open, onClose, title, subtitle, children }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedBackdropRef = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : "Dialog"}
      onClose={() => {
        if (open) onClose();
      }}
      onPointerDown={(e) => {
        pressedBackdropRef.current = e.target === dialogRef.current;
      }}
      onPointerUp={(e) => {
        if (
          !("closedBy" in HTMLDialogElement.prototype) &&
          pressedBackdropRef.current &&
          e.target === dialogRef.current
        ) {
          onClose();
        }
        pressedBackdropRef.current = false;
      }}
      className="fixed inset-0 m-0 w-full max-w-none h-full max-h-none bg-transparent p-0 open:flex flex-col justify-end md:justify-center items-center md:p-4 animate-fade-in"
    >
      <div className="w-full md:max-w-md bg-white rounded-t-[28px] md:rounded-[28px] max-h-[88dvh] flex flex-col shadow-xl animate-slide-up overflow-hidden will-change-transform">
        <div className="md:hidden w-10 h-1 rounded-full bg-slate-300 mx-auto mt-2.5 mb-1 shrink-0" />
        <div className="overflow-y-auto overscroll-contain touch-pan-y no-scrollbar px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]">
          {title && (
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 id={titleId} className="text-base font-bold text-slate-900">
                  {title}
                </h2>
                {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="w-11 h-11 -mr-1 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 active:scale-95 transition shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {children}
        </div>
      </div>
    </dialog>
  );
}
