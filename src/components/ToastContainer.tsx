import React from 'react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts }) => {
  return (
    <div
      id="toast-container"
      className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 pointer-events-none max-w-xs sm:max-w-sm"
    >
      {toasts.map((toast) => {
        const bg = toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white';
        return (
          <div
            key={toast.id}
            role="status"
            className={`${bg} px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold flex items-center gap-2 animate-slide-up pointer-events-auto`}
          >
            {toast.message}
          </div>
        );
      })}
    </div>
  );
};
