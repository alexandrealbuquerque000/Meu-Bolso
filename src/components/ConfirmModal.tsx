import React from 'react';
import type { ConfirmDialogConfig } from '../types';

interface ConfirmModalProps {
  config: ConfirmDialogConfig | null;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ config, onClose }) => {
  if (!config) return null;

  return (
    <div
      id="confirm-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-slide-up text-center">
        <div id="confirm-emoji" className="text-4xl">
          {config.emoji}
        </div>
        <h3 id="confirm-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
          {config.title}
        </h3>
        <p
          id="confirm-message"
          className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
        >
          {config.message}
        </p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
          <button
            type="button"
            id="confirm-cancel-btn"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            Cancelar
          </button>
          {config.onSecondary && config.secondaryLabel && (
            <button
              type="button"
              id="confirm-secondary-btn"
              onClick={async () => {
                const cb = config.onSecondary;
                onClose();
                if (cb) await cb();
              }}
              className="flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold bg-amber-600 hover:bg-amber-500 text-white shadow-md transition"
            >
              {config.secondaryLabel}
            </button>
          )}
          <button
            type="button"
            id="confirm-action-btn"
            onClick={async () => {
              const cb = config.onConfirm;
              onClose();
              await cb();
            }}
            className="flex-1 py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition"
          >
            {config.confirmLabel || 'Sim, Confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
};
