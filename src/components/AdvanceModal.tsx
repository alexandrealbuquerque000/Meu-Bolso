import React, { useEffect, useState } from 'react';
import type { Entry } from '../types';
import {
  formatBRL,
  getFutureInstallmentsByGroup,
  MONTH_NAMES,
} from '../utils/finance';

interface AdvanceModalProps {
  entry: Entry | null;
  allEntries: Entry[];
  year: number;
  month: number;
  onClose: () => void;
  onConfirmAdvance: (groupId: string, countToAdvance: number) => void;
}

export const AdvanceModal: React.FC<AdvanceModalProps> = ({
  entry,
  allEntries,
  year,
  month,
  onClose,
  onConfirmAdvance,
}) => {
  const [countToAdvance, setCountToAdvance] = useState(1);

  const futureList =
    entry && entry.installmentGroupId
      ? getFutureInstallmentsByGroup(allEntries, entry.installmentGroupId, year, month)
      : [];

  useEffect(() => {
    setCountToAdvance(1);
  }, [entry?.id]);

  if (!entry || !entry.installmentGroupId || futureList.length === 0) return null;

  const monthName = MONTH_NAMES[month - 1];
  const selectedSlice = futureList.slice(0, countToAdvance);
  const sum = selectedSlice.reduce((acc, i) => acc + i.amount, 0);

  return (
    <div
      id="advance-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Adiantar Parcelas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">⏩</span>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Adiantar Parcelas
              </h3>
              <p
                id="advance-purchase-name"
                className="text-xs font-bold text-purple-600 dark:text-purple-400"
              >
                {entry.description} ({entry.installmentTotal}x)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 space-y-2 text-xs">
          <p
            id="advance-info-text"
            className="text-slate-700 dark:text-slate-200 leading-relaxed"
          >
            Ainda faltam <strong>{futureList.length} parcela(s)</strong> nos próximos meses.
            Escolha quantas você deseja adiantar agora para a fatura de{' '}
            <strong>{monthName}</strong>:
          </p>
        </div>

        <div>
          <label
            htmlFor="advance-count-select"
            className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Quantas parcelas futuras deseja trazer para{' '}
            <strong id="advance-target-month-name">
              {monthName}/{year}
            </strong>
            ?
          </label>
          <select
            id="advance-count-select"
            value={countToAdvance}
            onChange={(e) => setCountToAdvance(parseInt(e.target.value, 10) || 1)}
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-extrabold text-slate-900 dark:text-white focus:outline-none focus:border-purple-500"
          >
            {futureList.map((_, idx) => {
              const qtd = idx + 1;
              const label =
                qtd === futureList.length
                  ? `Adiantar TODAS as ${qtd} parcelas restantes (Quitar)`
                  : qtd === 1
                    ? 'Adiantar 1 parcela (a próxima)'
                    : `Adiantar ${qtd} parcelas`;
              return (
                <option key={qtd} value={qtd}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Valor que será adiantado:
          </span>
          <span
            id="advance-total-preview"
            className="text-base font-extrabold text-purple-600 dark:text-purple-400"
          >
            {formatBRL(sum, false, true)}
          </span>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirmAdvance(entry.installmentGroupId!, countToAdvance)}
            className="flex-[2] py-3 rounded-2xl text-xs sm:text-sm font-extrabold bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/20 transition"
          >
            ⏩ Confirmar Adiantamento
          </button>
        </div>
      </div>
    </div>
  );
};
