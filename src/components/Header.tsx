import React from 'react';
import { MONTH_NAMES } from '../utils/finance';

interface HeaderProps {
  year: number;
  month: number;
  hideValues: boolean;
  isDark: boolean;
  backupDotColor: string;
  onTogglePrivacy: () => void;
  onToggleTheme: () => void;
  onOpenAnnual: () => void;
  onOpenPdf: () => void;
  onOpenBackup: () => void;
  onOpenHelp: () => void;
  onChangeMonth: (delta: number) => void;
  onJumpToCurrentMonth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  year,
  month,
  hideValues,
  isDark,
  backupDotColor,
  onTogglePrivacy,
  onToggleTheme,
  onOpenAnnual,
  onOpenPdf,
  onOpenBackup,
  onOpenHelp,
  onChangeMonth,
  onJumpToCurrentMonth,
}) => {
  const today = new Date();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth() + 1;
  const monthName = MONTH_NAMES[month - 1];

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 space-y-2.5">
        {/* Linha 1: Marca à esquerda + Botões de Privacidade e Tema à direita */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 text-lg sm:text-xl shrink-0">
              💰
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                Meu Bolso
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                Controle fácil de salário e gastos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onTogglePrivacy}
              aria-label="Esconder ou mostrar valores"
              className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition flex items-center justify-center text-lg"
              title="Esconder / Mostrar valores"
            >
              <span id="privacy-icon">{hideValues ? '🙈' : '👁️'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Mudar cor da tela"
              className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition flex items-center justify-center text-lg"
              title="Claro / Escuro"
            >
              <span id="theme-icon">{isDark ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>

        {/* Linha 2: Barra de Ferramentas Uniforme */}
        <nav aria-label="Menu rápido" className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={onOpenAnnual}
            className="min-h-[40px] px-2 py-2 rounded-xl text-xs font-extrabold bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-500/30 active:scale-95 transition flex items-center justify-center gap-1.5"
            title="Ver resumo do ano inteiro"
          >
            <span>📅</span>
            <span>Ano</span>
          </button>
          <button
            type="button"
            onClick={onOpenPdf}
            className="min-h-[40px] px-2 py-2 rounded-xl text-xs font-extrabold bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-500/30 active:scale-95 transition flex items-center justify-center gap-1.5"
            title="Baixar relatório em PDF"
          >
            <span>📄</span>
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={onOpenBackup}
            className="min-h-[40px] px-2 py-2 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition flex items-center justify-center gap-1.5"
            title="Backup local e resetar dados"
          >
            <span>💾</span>
            <span>Backup</span>
            <span id="backup-status-dot" className={`w-2 h-2 rounded-full ${backupDotColor} shrink-0`} />
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="min-h-[40px] px-2 py-2 rounded-xl text-xs font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30 active:scale-95 transition flex items-center justify-center gap-1.5"
            title="Como usar"
          >
            <span>❓</span>
            <span>Ajuda</span>
          </button>
        </nav>

        {/* Linha 3: Seletor de Mês com Setas Grandes e Botão Rápido "Hoje" */}
        <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onChangeMonth(-1)}
            aria-label="Mês anterior"
            className="w-11 h-11 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 transition flex items-center justify-center shrink-0"
            title="Mês anterior"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex items-center justify-center gap-2 px-2 min-w-0">
            <span
              id="current-month-label"
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white capitalize truncate"
            >
              {monthName} {year}
            </span>
            {!isCurrentMonth && (
              <button
                type="button"
                id="btn-jump-today"
                onClick={onJumpToCurrentMonth}
                className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 transition shrink-0"
                title="Voltar para o mês atual"
              >
                Hoje
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => onChangeMonth(1)}
            aria-label="Próximo mês"
            className="w-11 h-11 rounded-xl hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 active:scale-95 transition flex items-center justify-center shrink-0"
            title="Próximo mês"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
