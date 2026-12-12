import React from 'react';
import type { GeneratedPdfResult } from '../utils/pdf';
import { MONTH_NAMES } from '../utils/finance';

interface PdfModalProps {
  isOpen: boolean;
  year: number;
  month: number;
  monthItemsCount: number;
  yearItemsCount: number;
  pdfReady: GeneratedPdfResult | null;
  onClose: () => void;
  onGenerateMonthly: () => void;
  onGenerateAnnual: () => void;
}

export const PdfModal: React.FC<PdfModalProps> = ({
  isOpen,
  year,
  month,
  monthItemsCount,
  yearItemsCount,
  pdfReady,
  onClose,
  onGenerateMonthly,
  onGenerateAnnual,
}) => {
  if (!isOpen) return null;

  const monthName = MONTH_NAMES[month - 1];

  return (
    <div
      id="pdf-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Relatório em PDF"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">📄</span>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Relatório em PDF
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Escolha se deseja gerar o PDF do mês ou do ano inteiro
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

        {/* Barra de PDF Gerado (fallback para Google Sites iframe) */}
        {pdfReady && (
          <div
            id="pdf-ready-box"
            className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                id="pdf-ready-title"
                className="text-xs font-extrabold text-sky-900 dark:text-sky-200"
              >
                ✅ {pdfReady.titleLabel} pronto!
              </span>
            </div>
            <p className="text-[11px] text-sky-800/80 dark:text-sky-300/80 leading-relaxed">
              Se o download não iniciou automaticamente no Google Sites, use os botões abaixo:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                id="pdf-open-tab-link"
                href={pdfReady.url}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-sky-600 hover:bg-sky-500 text-white transition flex items-center justify-center gap-1.5 text-center"
              >
                <span>👁️</span>
                <span>Abrir PDF em Nova Aba</span>
              </a>
              <a
                id="pdf-manual-dl-link"
                href={pdfReady.url}
                download={pdfReady.filename}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-xl text-xs font-extrabold bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-700 hover:bg-sky-50 transition flex items-center justify-center gap-1.5 text-center"
              >
                <span>⬇️</span>
                <span>Baixar Arquivo PDF</span>
              </a>
            </div>
          </div>
        )}

        {/* Opção 1: PDF Mensal */}
        <div className="p-4 sm:p-5 rounded-3xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              1. Relatório do Mês
            </span>
            <span
              id="pdf-month-badge"
              className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white"
            >
              {monthName} {year}
            </span>
          </div>
          <p
            id="pdf-month-preview"
            className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            Este mês possui {monthItemsCount} anotação(ões). O PDF vai mostrar quanto entrou, quanto
            saiu, investimentos e a lista completa.
          </p>
          <button
            type="button"
            onClick={onGenerateMonthly}
            className="w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2"
          >
            <span>📥</span>
            <span>Gerar e Baixar PDF do Mês</span>
          </button>
        </div>

        {/* Opção 2: PDF Anual */}
        <div className="p-4 sm:p-5 rounded-3xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              2. Relatório Anual Completo
            </span>
            <span
              id="pdf-year-badge"
              className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white"
            >
              Ano {year}
            </span>
          </div>
          <p
            id="pdf-year-preview"
            className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            Este ano possui {yearItemsCount} anotação(ões) no total. O PDF anual mostra todos os
            meses de Janeiro a Dezembro e o resumo por categoria.
          </p>
          <button
            type="button"
            onClick={onGenerateAnnual}
            className="w-full py-3.5 px-4 rounded-2xl text-sm font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-2"
          >
            <span>📥</span>
            <span>Gerar e Baixar PDF Anual</span>
          </button>
        </div>
      </div>
    </div>
  );
};
