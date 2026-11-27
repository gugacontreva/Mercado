import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { AlertModalState } from '../types/market';

interface AlertModalProps {
  alert: AlertModalState | null;
  onClose: () => void;
}

export function AlertModal({ alert, onClose }: AlertModalProps) {
  useEffect(() => {
    if (!alert) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alert, onClose]);

  if (!alert) return null;

  const isError = alert.type === 'error';
  const isSuccess = alert.type === 'success';

  const Icon = isError ? AlertCircle : isSuccess ? CheckCircle2 : Info;

  const badgeStyle = isError
    ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400'
    : isSuccess
    ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400'
    : 'bg-sky-100 text-sky-600 dark:bg-sky-950/70 dark:text-sky-400';

  const buttonStyle = isError
    ? 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500/30'
    : isSuccess
    ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500/30'
    : 'bg-slate-900 hover:bg-slate-800 focus:ring-slate-500/30 dark:bg-slate-700 dark:hover:bg-slate-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alert-modal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${badgeStyle}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <h2
              id="alert-modal-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              {alert.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Fechar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {alert.message}
          </p>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/60">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className={`rounded-xl px-5 py-2 text-sm font-semibold text-white shadow-xs outline-none transition focus:ring-4 ${buttonStyle}`}
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
