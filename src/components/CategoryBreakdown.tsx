import React from 'react';
import type { Entry } from '../types';
import { computeCategoryBreakdown, formatBRL } from '../utils/finance';

interface CategoryBreakdownProps {
  monthItems: Entry[];
  totalExpense: number;
  hideValues: boolean;
}

export const CategoryBreakdown: React.FC<CategoryBreakdownProps> = ({
  monthItems,
  totalExpense,
  hideValues,
}) => {
  const summary = computeCategoryBreakdown(monthItems, totalExpense);
  const size = 180;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div>
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          Para onde foi o dinheiro
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Divisão dos gastos e investimentos do mês
        </p>
      </div>

      <div id="category-chart-wrapper" className="flex items-center justify-center py-2">
        {summary.length === 0 ? (
          <div className="w-40 h-40 rounded-full border-8 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-4">
            <span className="text-2xl mb-1">📊</span>
            <span className="text-[11px] font-bold text-slate-400">
              Sem gastos anotados neste mês
            </span>
          </div>
        ) : (
          <div className="relative flex items-center justify-center">
            <svg width={size} height={size} className="-rotate-90" aria-label="Gráfico de gastos por categoria">
              {summary.map((cat) => {
                const dashLength = (cat.pct / 100) * circumference;
                const dashOffset = -((cumulativePct / 100) * circumference);
                cumulativePct += cat.pct;
                return (
                  <circle
                    key={cat.id}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="transparent"
                    stroke={cat.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${dashLength} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Saídas
              </span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                {formatBRL(totalExpense, hideValues)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div id="category-breakdown-list" className="space-y-3">
        {summary.length === 0 ? (
          <p className="text-xs text-center text-slate-400 py-2">
            Quando você anotar seus gastos ou investimentos, o gráfico aparecerá aqui
            automaticamente.
          </p>
        ) : (
          summary.map((cat) => {
            const pctRounded = Math.round(cat.pct);
            return (
              <div key={cat.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {formatBRL(cat.amount, hideValues)}{' '}
                    <span className="text-slate-400 font-semibold">({pctRounded}%)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pctRounded}%`, backgroundColor: cat.color }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
