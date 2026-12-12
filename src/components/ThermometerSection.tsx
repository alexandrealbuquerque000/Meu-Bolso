import React from 'react';
import type { MonthMetrics } from '../types';
import { formatBRL } from '../utils/finance';

interface ThermometerSectionProps {
  year: number;
  month: number;
  metrics: MonthMetrics;
  hideValues: boolean;
  onViewPending: () => void;
}

export const ThermometerSection: React.FC<ThermometerSectionProps> = ({
  year,
  month,
  metrics,
  hideValues,
  onViewPending,
}) => {
  const { totalIncome, totalOutflow, monthInvested, pendingCount, pendingOutflow, balance } =
    metrics;

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  let dailyTipText: string | null = null;

  if (isCurrentMonth && balance > 0) {
    const lastDayOfMonth = new Date(year, month, 0).getDate();
    const remainingDays = Math.max(1, lastDayOfMonth - today.getDate() + 1);
    const dailySafe = balance / remainingDays;
    dailyTipText = `💡 Livre por dia: ${formatBRL(dailySafe, hideValues)} (${remainingDays}d restantes)`;
  }

  let widthPct = 0;
  let barColorClass = 'bg-emerald-500';
  let statusText = 'Nenhuma movimentação neste mês ainda';

  if (totalIncome <= 0 && totalOutflow <= 0) {
    widthPct = 0;
    barColorClass = 'bg-emerald-500';
    statusText = 'Nenhuma movimentação neste mês ainda';
  } else if (totalIncome <= 0 && totalOutflow > 0) {
    widthPct = 100;
    barColorClass = 'bg-rose-500';
    statusText = 'Você anotou saídas, mas ainda não anotou seu salário';
  } else {
    const pct = Math.round((totalOutflow / totalIncome) * 100);
    widthPct = Math.min(100, Math.max(0, pct));
    const investNote =
      monthInvested > 0
        ? ` (incluindo ${formatBRL(monthInvested, hideValues)} investidos)`
        : '';

    if (pct > 100) {
      barColorClass = 'bg-rose-500';
      statusText = `Você já usou ${pct}% (passou do valor que ganhou)`;
    } else if (pct >= 85) {
      barColorClass = 'bg-amber-500';
      statusText = `Você já comprometeu ${pct}% do salário${investNote}`;
    } else {
      barColorClass = 'bg-emerald-500';
      statusText = `Você já comprometeu ${pct}% do salário${investNote} — sobra ${100 - pct}%`;
    }
  }

  const labelConta = pendingCount === 1 ? '1 conta marcada' : `${pendingCount} contas marcadas`;

  return (
    <section
      aria-label="Termômetro do salário"
      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
          <span>🌡️</span>
          <span>Termômetro do Salário</span>
        </span>
        {dailyTipText && (
          <span
            id="daily-budget-tip"
            className="px-3 py-1 rounded-full text-[11px] font-bold bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300"
          >
            {dailyTipText}
          </span>
        )}
      </div>

      <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
        <div
          id="thermometer-bar"
          className={`h-full rounded-full ${barColorClass} transition-all duration-500`}
          style={{ width: `${widthPct}%` }}
        />
      </div>

      <p
        id="thermometer-text"
        className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200"
      >
        {statusText}
      </p>

      {pendingCount > 0 && (
        <div
          id="pending-bills-alert"
          className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
            <span>⏳</span>
            <span id="pending-bills-text">
              Você tem {labelConta} como &quot;Falta Pagar&quot; (
              {formatBRL(pendingOutflow, hideValues)}).
            </span>
          </div>
          <button
            type="button"
            onClick={onViewPending}
            className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-white transition shrink-0"
          >
            Ver contas
          </button>
        </div>
      )}
    </section>
  );
};
