'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ToastContainer() {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 flex flex-col gap-2 md:max-w-sm md:w-full pointer-events-none">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let colorClass = 'border-emerald-200 dark:border-emerald-500/30 bg-white/95 dark:bg-slate-900/95 text-emerald-600 dark:text-emerald-400';
        if (toast.type === 'error') {
          Icon = AlertCircle;
          colorClass = 'border-rose-200 dark:border-rose-500/30 bg-white/95 dark:bg-slate-900/95 text-rose-600 dark:text-rose-400';
        } else if (toast.type === 'info') {
          Icon = Info;
          colorClass = 'border-brand-200 dark:border-brand-500/30 bg-white/95 dark:bg-slate-900/95 text-brand-600 dark:text-brand-400';
        } else if (toast.type === 'warning') {
          Icon = AlertCircle;
          colorClass = 'border-amber-200 dark:border-amber-500/30 bg-white/95 dark:bg-slate-900/95 text-amber-600 dark:text-amber-400';
        }

        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-xl backdrop-blur-md animate-fade-in transition-all',
              colorClass
            )}
          >
            <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-slate-900 dark:text-white">{toast.title}</h4>
              {toast.message && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
