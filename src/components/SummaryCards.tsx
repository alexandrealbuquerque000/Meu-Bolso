import React from 'react';
import type { MonthMetrics } from '../types';
import { formatBRL } from '../utils/finance';

interface SummaryCardsProps {
  metrics: MonthMetrics;
  hideValues: boolean;
  onOpenCreditQuickModal: () => void;
  onConfirmPayCreditBill: () => void;
  onOpenInvestmentQuickModal: () => void;
  onOpenIncomeModal: () => void;
  onOpenExpenseModal: () => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  metrics,
  hideValues,
  onOpenCreditQuickModal,
  onConfirmPayCreditBill,
  onOpenInvestmentQuickModal,
  onOpenIncomeModal,
  onOpenExpenseModal,
}) => {
  const {
    totalIncome,
    totalOutflow,
    regularExpense,
    monthInvested,
    paidOutflow,
    pendingOutflow,
    pendingCount,
    creditMonthTotal,
    creditMonthPending,
    creditMonthPendingCount,
    futureCreditTotal,
    yearInvested,
    balance,
    investPct,
  } = metrics;

  const expenseSub =
    pendingCount > 0
      ? `${formatBRL(paidOutflow, hideValues)} pagos • ${formatBRL(pendingOutflow, hideValues)} a pagar`
      : monthInvested > 0
        ? `${formatBRL(regularExpense, hideValues)} em contas + ${formatBRL(monthInvested, hideValues)} investidos`
        : totalOutflow > 0
          ? 'Todas as contas anotadas estão pagas ✓'
          : 'Nenhum gasto anotado ainda';

  let balCardClass =
    'bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between';
  let balTextClass =
    'text-2xl sm:text-3xl font-extrabold text-slate-700 dark:text-slate-200 tracking-tight';
  let balEmoji = '👋';
  let balSub = 'Comece anotando seu salário abaixo';

  if (totalIncome === 0 && totalOutflow === 0) {
    // defaults above
  } else if (balance < 0) {
    balCardClass =
      'bg-rose-50/70 dark:bg-rose-950/30 rounded-3xl p-5 border-2 border-rose-500/50 shadow-sm flex flex-col justify-between';
    balTextClass =
      'text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight';
    balEmoji = '🚨';
    balSub = 'Atenção: você gastou mais do que ganhou';
  } else if (totalIncome > 0 && balance <= totalIncome * 0.15) {
    balCardClass =
      'bg-amber-50/70 dark:bg-amber-950/30 rounded-3xl p-5 border-2 border-amber-500/50 shadow-sm flex flex-col justify-between';
    balTextClass =
      'text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400 tracking-tight';
    balEmoji = '⚠️';
    balSub = 'Cuidado, o dinheiro do mês está no finalzinho';
  } else {
    balCardClass =
      'bg-sky-50/70 dark:bg-sky-950/30 rounded-3xl p-5 border-2 border-sky-500/40 shadow-sm flex flex-col justify-between';
    balTextClass =
      'text-2xl sm:text-3xl font-extrabold text-sky-600 dark:text-sky-400 tracking-tight';
    balEmoji = '😊';
    balSub = 'Tudo sob controle! Seu saldo está positivo';
  }

  let creditBadgeText = 'Sem fatura';
  let creditBadgeClass =
    'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  let creditSubText = 'Nenhuma compra no crédito neste mês';
  let showPayBill = false;

  if (creditMonthTotal === 0 && futureCreditTotal === 0) {
    // defaults
  } else if (creditMonthPendingCount > 0) {
    creditBadgeText = `${creditMonthPendingCount} em aberto`;
    creditBadgeClass =
      'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-white';
    const futureNote =
      futureCreditTotal > 0 ? ` • Próx. meses: ${formatBRL(futureCreditTotal, hideValues)}` : '';
    creditSubText = `Falta pagar ${formatBRL(creditMonthPending, hideValues)}${futureNote}`;
    showPayBill = true;
  } else {
    creditBadgeText = creditMonthTotal > 0 ? 'Fatura Paga ✓' : 'Parcelas Futuras';
    creditBadgeClass =
      'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white';
    creditSubText =
      futureCreditTotal > 0
        ? `Parcelado nos próximos meses: ${formatBRL(futureCreditTotal, hideValues)}`
        : 'Fatura deste mês 100% paga ✓';
  }

  const investBadgeText =
    totalIncome > 0
      ? `${investPct}% do salário`
      : monthInvested > 0
        ? 'Guardado ✓'
        : '0% do salário';

  return (
    <>
      {/* 3 Cartões Principais */}
      <section aria-label="Resumo financeiro do mês" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-emerald-500/30 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Quanto Entrou
            </span>
            <span className="text-xl">💵</span>
          </div>
          <p
            id="kpi-income"
            className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tight"
          >
            {formatBRL(totalIncome, hideValues)}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Salário e dinheiro extra do mês
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-rose-500/30 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              Quanto Já Saiu
            </span>
            <span className="text-xl">🧾</span>
          </div>
          <p
            id="kpi-expense"
            className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tight"
          >
            {formatBRL(totalOutflow, hideValues)}
          </p>
          <p id="kpi-expense-sub" className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            {expenseSub}
          </p>
        </div>

        <div id="kpi-balance-card" className={balCardClass}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Quanto Ainda Sobra
            </span>
            <span id="kpi-balance-emoji" className="text-xl">
              {balEmoji}
            </span>
          </div>
          <p id="kpi-balance" className={balTextClass}>
            {formatBRL(balance, hideValues)}
          </p>
          <p id="kpi-balance-sub" className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            {balSub}
          </p>
        </div>
      </section>

      {/* Destaques Especiais: Cartão de Crédito & Investimentos */}
      <section
        aria-label="Cartão de crédito e investimentos"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* Cartão A: Cartão de Crédito */}
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/30 dark:to-indigo-950/20 rounded-3xl p-5 border border-purple-200/80 dark:border-purple-800/50 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 dark:bg-purple-500/20 flex items-center justify-center text-2xl shrink-0">
              💳
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Cartão de Crédito
                </h2>
                <span id="credit-status-badge" className={creditBadgeClass}>
                  {creditBadgeText}
                </span>
              </div>
              <div className="mt-1 space-y-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <p>
                  Fatura deste mês:{' '}
                  <strong
                    id="kpi-credit-month"
                    className="text-purple-700 dark:text-purple-300 font-extrabold"
                  >
                    {formatBRL(creditMonthTotal, hideValues)}
                  </strong>
                </p>
                <p id="kpi-credit-sub" className="text-xs text-slate-500 dark:text-slate-400">
                  {creditSubText}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCreditQuickModal}
              className="flex-1 min-h-[42px] px-3.5 py-2.5 rounded-2xl text-xs font-extrabold bg-purple-600 hover:bg-purple-500 active:scale-95 text-white shadow-sm shadow-purple-600/20 transition flex items-center justify-center gap-1.5"
            >
              <span>💳</span>
              <span>+ Compra no Crédito</span>
            </button>
            {showPayBill && (
              <button
                type="button"
                id="btn-pay-credit-bill"
                onClick={onConfirmPayCreditBill}
                className="min-h-[42px] px-3.5 py-2.5 rounded-2xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-sm transition flex items-center justify-center gap-1.5"
                title="Marcar todas as compras no crédito deste mês como pagas"
              >
                <span>✓</span>
                <span>Pagar Fatura</span>
              </button>
            )}
          </div>
        </div>

        {/* Cartão B: Investimentos & Guardado */}
        <div className="bg-gradient-to-br from-cyan-50 to-sky-50 dark:from-cyan-950/30 dark:to-sky-950/20 rounded-3xl p-5 border border-cyan-200/80 dark:border-cyan-800/50 shadow-sm flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 dark:bg-cyan-500/20 flex items-center justify-center text-2xl shrink-0">
              📈
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Investimentos &amp; Guardado
                </h2>
                <span
                  id="invest-pct-badge"
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cyan-600 text-white"
                >
                  {investBadgeText}
                </span>
              </div>
              <div className="mt-1 space-y-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <p>
                  Guardado no mês:{' '}
                  <strong
                    id="kpi-invest-month"
                    className="text-cyan-700 dark:text-cyan-300 font-extrabold"
                  >
                    {formatBRL(monthInvested, hideValues)}
                  </strong>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Acumulado no ano:{' '}
                  <strong id="kpi-invest-year" className="text-slate-800 dark:text-slate-200 font-bold">
                    {formatBRL(yearInvested, hideValues)}
                  </strong>
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenInvestmentQuickModal}
            className="w-full min-h-[42px] px-3.5 py-2.5 rounded-2xl text-xs font-extrabold bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white shadow-sm shadow-cyan-600/20 transition flex items-center justify-center gap-1.5"
          >
            <span>💰</span>
            <span>+ Guardar / Investir</span>
          </button>
        </div>
      </section>

      {/* Botões Grandes de Ação Rápida */}
      <section aria-label="Ações rápidas" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={onOpenIncomeModal}
          aria-label="Recebi Dinheiro — Anotar salário, adiantamento ou extra"
          className="p-4 sm:p-5 rounded-3xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white shadow-lg shadow-emerald-600/20 transition flex items-center justify-center gap-3 text-left"
        >
          <span className="text-2xl sm:text-3xl" aria-hidden="true">💵</span>
          <div>
            <span className="block text-base sm:text-lg font-extrabold leading-tight">
              Recebi Dinheiro
            </span>
            <span className="block text-xs text-emerald-100 mt-0.5">
              Anotar salário, adiantamento ou extra
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenExpenseModal}
          aria-label="Anotar um Gasto — Registrar conta, compra à vista ou no crédito"
          className="p-4 sm:p-5 rounded-3xl bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white shadow-lg shadow-rose-600/20 transition flex items-center justify-center gap-3 text-left"
        >
          <span className="text-2xl sm:text-3xl" aria-hidden="true">🧾</span>
          <div>
            <span className="block text-base sm:text-lg font-extrabold leading-tight">
              Anotar um Gasto
            </span>
            <span className="block text-xs text-rose-100 mt-0.5">
              Registrar conta, compra à vista ou no crédito
            </span>
          </div>
        </button>
      </section>
    </>
  );
};
