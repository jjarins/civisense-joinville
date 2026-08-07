"use client";

import { useEffect } from "react";
import { CheckCircle2, X } from "lucide-react";

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onClose, 5_000);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-toast mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-success/30 bg-surface p-4 text-sm text-primary shadow-raised" role="status" aria-live="polite">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
      <p className="flex-1 font-medium">{message}</p>
      <button type="button" onClick={onClose} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-muted" aria-label="Fechar aviso">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
