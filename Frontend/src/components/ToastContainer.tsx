import React from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useKnowledge();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`p-4 rounded-2xl bg-slate-900 shadow-2xl border flex items-center justify-between gap-3 text-xs animate-slideUp ${
              isSuccess
                ? 'border-emerald-800/80 text-white'
                : isError
                ? 'border-rose-800/80 text-white'
                : 'border-sky-800/80 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              {isSuccess && <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0" />}
              {isError && <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" />}
              {!isSuccess && !isError && <Info className="w-4.5 h-4.5 text-sky-400 shrink-0" />}
              <span className="leading-relaxed font-semibold">{toast.text}</span>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
