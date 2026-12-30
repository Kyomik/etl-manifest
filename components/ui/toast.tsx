"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useSyncExternalStore } from "react";

type ToastTone = "success" | "error";

type ToastProps = {
  tone: ToastTone;
  message: string;
  duration?: number;
  onDismiss?: () => void;
};

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function Toast({ tone, message, duration = 5000, onDismiss }: ToastProps) {
  const mounted = useSyncExternalStore(subscribeToHydration, getClientSnapshot, getServerSnapshot);
  const success = tone === "success";

  useEffect(() => {
    const timeout = window.setTimeout(() => onDismiss?.(), duration);
    return () => window.clearTimeout(timeout);
  }, [duration, message, onDismiss]);

  if (!mounted) return null;

  return createPortal(
    <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-end sm:inset-x-auto sm:right-6 sm:max-w-md">
      <div
        role={success ? "status" : "alert"}
        aria-live={success ? "polite" : "assertive"}
        aria-atomic="true"
        className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-[0_16px_45px_rgba(24,33,43,0.18)] ${success ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-800"}`}
      >
        {success ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}
        <span className="min-w-0 flex-1 leading-5">{message}</span>
        {onDismiss && <button type="button" aria-label="Tutup notifikasi" onClick={onDismiss} className="-mr-1 -mt-1 rounded-full p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"><X className="size-4" /></button>}
      </div>
    </div>,
    document.body,
  );
}
