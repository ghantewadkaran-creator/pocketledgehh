import {AlertTriangle, CheckCircle2, RotateCcw, X} from 'lucide-react';
import type {ToastMessage} from '../types/budget';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({toast, onDismiss}: ToastProps) {
  if (!toast) {
    return null;
  }

  const toneStyles =
    toast.tone === 'success'
      ? 'border-[#22B89A]/35 bg-white text-navy-900 dark:border-[#22B89A]/40 dark:bg-[#191526] dark:text-[#F5F2F8]'
      : toast.tone === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-500/40 dark:bg-[#2A2013] dark:text-[#FDE68A]'
        : 'border-slate-200 bg-white text-navy-900 dark:border-white/15 dark:bg-[#191526] dark:text-[#F5F2F8]';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'warning'
        ? AlertTriangle
        : RotateCcw;

  const iconClass =
    toast.tone === 'success'
      ? 'text-[#0D9488] dark:text-[#5CE1B8]'
      : toast.tone === 'warning'
        ? 'text-amber-600 dark:text-[#FBBF24]'
        : 'text-navy-600 dark:text-[#BEB5CC]';

  const detailClass =
    toast.tone === 'warning'
      ? 'text-amber-900/80 dark:text-[#FDE68A]/80'
      : 'text-navy-600 dark:text-[#BEB5CC]';

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-end">
      <div
        role="status"
        aria-live="polite"
        className={`animate-toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-xl shadow-black/10 dark:shadow-black/45 ${toneStyles}`}
      >
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold leading-snug">{toast.title}</p>
          {toast.detail && (
            <p className={`mt-0.5 text-xs tabular-nums ${detailClass}`}>{toast.detail}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="-mr-1 -mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900 dark:text-[#9A90AC] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
