import React from 'react';
import type { Entry } from '../types';
import { computeAnnualSummary, formatBRL } from '../utils/finance';

interface AnnualModalProps {
  isOpen: boolean;
  year: number;
  entries: Entry[];
  hideValues: boolean;
  onClose: () => void;
  onSelectMonth: (month: number) => void;
  onGenerateAnnualPdf: () => void;
}

export const AnnualModal: React.FC<AnnualModalProps> = ({
  isOpen,
  year,
  entries,
  hideValues,
  onClose,
  onSelectMonth,
  onGenerateAnnualPdf,
}) => {
  if (!isOpen) return null;

  const { totalInc, totalExp, totalCredit, totalInv, yearBalance, byMonth } = computeAnnualSummary(
    entries,
    year
  );

  return (
    <div
      id="annual-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Resumo do Ano de ${year}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              📅 Resumo do Ano de{' '}
              <span id="annual-modal-year" className="text-indigo-600 dark:text-indigo-400">
                {year}
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toque em qualquer mês abaixo para abrir os detalhes dele
            </p>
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

        {/* Cartões Consolidados do Ano */}
        <div id="annual-kpis" className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
            <span className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Entrou no Ano
            </span>
            <span className="block text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatBRL(totalInc, hideValues)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/50">
            <span className="block text-[11px] font-bold text-rose-700 dark:text-rose-300">
              Gastos no Ano
            </span>
            <span className="block text-sm sm:text-base font-extrabold text-rose-600 dark:text-rose-400 mt-1">
              {formatBRL(totalExp, hideValues)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-800/50">
            <span className="block text-[11px] font-bold text-purple-700 dark:text-purple-300">
              Cartão no Ano
            </span>
            <span className="block text-sm sm:text-base font-extrabold text-purple-600 dark:text-purple-400 mt-1">
              {formatBRL(totalCredit, hideValues)}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200/70 dark:border-cyan-800/50">
            <span className="block text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
              Investido no Ano
            </span>
            <span className="block text-sm sm:text-base font-extrabold text-cyan-600 dark:text-cyan-400 mt-1">
              {formatBRL(totalInv, hideValues)}
            </span>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/50">
            <span className="block text-[11px] font-bold text-sky-700 dark:text-sky-300">
              Sobrou no Ano
            </span>
            <span
              className={`block text-sm sm:text-base font-extrabold mt-1 ${
                yearBalance < 0 ? 'text-rose-600' : 'text-sky-600 dark:text-sky-400'
              }`}
            >
              {formatBRL(yearBalance, hideValues)}
            </span>
          </div>
        </div>

        {/* Tabela Visual Mês a Mês */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-extrabold uppercase">
                <tr>
                  <th className="py-3 px-4">Mês</th>
                  <th className="py-3 px-3 text-emerald-600 dark:text-emerald-400">Entrou</th>
                  <th className="py-3 px-3 text-rose-600 dark:text-rose-400">Gastos</th>
                  <th className="py-3 px-3 text-purple-600 dark:text-purple-400">Cartão</th>
                  <th className="py-3 px-3 text-cyan-600 dark:text-cyan-400">Investido</th>
                  <th className="py-3 px-4 text-right">Sobrou</th>
                </tr>
              </thead>
              <tbody
                id="annual-months-tbody"
                className="divide-y divide-slate-100 dark:divide-slate-800"
              >
                {byMonth.map((m) => {
                  const sobra = m.income - m.expense - m.invested;
                  const hasData = m.income > 0 || m.expense > 0 || m.invested > 0;
                  return (
                    <tr
                      key={m.month}
                      onClick={() => {
                        onSelectMonth(m.month);
                        onClose();
                      }}
                      className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60 transition ${
                        !hasData ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="py-2.5 px-4 font-extrabold text-slate-800 dark:text-slate-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectMonth(m.month);
                            onClose();
                          }}
                          className="text-left hover:underline"
                        >
                          {m.name}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatBRL(m.income, hideValues)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-rose-600 dark:text-rose-400">
                        {formatBRL(m.expense, hideValues)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-purple-600 dark:text-purple-400">
                        {formatBRL(m.credit, hideValues)}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-cyan-600 dark:text-cyan-400">
                        {formatBRL(m.invested, hideValues)}
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-extrabold ${
                          sobra < 0 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {formatBRL(sobra, hideValues)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={onGenerateAnnualPdf}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition flex items-center justify-center gap-2"
          >
            <span>📄</span>
            <span>Baixar PDF deste Ano</span>
          </button>
        </div>
      </div>
    </div>
  );
};
