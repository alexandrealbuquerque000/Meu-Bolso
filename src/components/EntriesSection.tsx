import React from 'react';
import type { Entry, FilterType } from '../types';
import {
  EXPENSE_CATEGORIES,
  filterMonthEntries,
  formatBRL,
  formatShortDate,
  getFutureInstallmentsForEntry,
  MONTH_NAMES,
} from '../utils/finance';

interface EntriesSectionProps {
  month: number;
  monthItems: Entry[];
  allEntries: Entry[];
  totalEntriesCount: number;
  filter: FilterType;
  search: string;
  hideValues: boolean;
  onSetFilter: (filter: FilterType) => void;
  onSetSearch: (search: string) => void;
  onTogglePaid: (id: string) => void;
  onOpenAdvance: (id: string) => void;
  onDuplicate: (id: string) => void;
  onOpenEdit: (id: string) => void;
  onConfirmDelete: (id: string) => void;
  onLoadDemo: () => void;
}

const FILTER_OPTIONS: Array<{ id: FilterType; label: string }> = [
  { id: 'all', label: 'Tudo' },
  { id: 'income', label: '💵 Entradas' },
  { id: 'expense', label: '🧾 Gastos' },
  { id: 'credit', label: '💳 Cartão' },
  { id: 'investimentos', label: '📈 Investimentos' },
  { id: 'pending', label: '⏳ Falta Pagar' },
];

export const EntriesSection: React.FC<EntriesSectionProps> = ({
  month,
  monthItems,
  allEntries,
  totalEntriesCount,
  filter,
  search,
  hideValues,
  onSetFilter,
  onSetSearch,
  onTogglePaid,
  onOpenAdvance,
  onDuplicate,
  onOpenEdit,
  onConfirmDelete,
  onLoadDemo,
}) => {
  const monthName = MONTH_NAMES[month - 1];
  const filtered = filterMonthEntries(monthItems, filter, search);

  return (
    <section className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            Anotações de{' '}
            <span id="list-month-name" className="text-emerald-600 dark:text-emerald-400">
              {monthName}
            </span>
          </h2>
          <span
            id="list-count-badge"
            className="px-3 py-1 rounded-full text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            {filtered.length === 1 ? '1 item' : `${filtered.length} itens`}
          </span>
        </div>

        {/* Filtros Rápidos */}
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-filter={opt.id}
                onClick={() => onSetFilter(opt.id)}
                className={
                  active
                    ? 'filter-pill px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 text-white dark:bg-emerald-600 dark:text-white shadow-sm transition'
                    : 'filter-pill px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition'
                }
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Campo de Busca com botão de limpar */}
        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
            🔍
          </span>
          <input
            id="search-input"
            type="text"
            value={search}
            onChange={(e) => onSetSearch(e.target.value)}
            aria-label="Procurar anotações"
            placeholder="Procurar conta, mercado, salário..."
            className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium focus:outline-none focus:border-emerald-500 transition"
          />
          {search.trim().length > 0 && (
            <button
              type="button"
              id="btn-clear-search"
              onClick={() => onSetSearch('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-extrabold flex items-center justify-center"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Lista Dinâmica */}
      <div id="entries-list" className="divide-y divide-slate-100 dark:divide-slate-800">
        {monthItems.length === 0 ? (
          <div className="p-8 text-center space-y-4">
            <div className="text-4xl">📝</div>
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                Nenhuma anotação em {monthName} ainda
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Clique em <strong>&quot;Recebi Dinheiro&quot;</strong> para anotar seu salário ou em{' '}
                <strong>&quot;Anotar um Gasto&quot;</strong> para registrar uma conta.
              </p>
            </div>
            {totalEntriesCount === 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onLoadDemo}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  👀 Preencher com um exemplo para ver como fica
                </button>
              </div>
            )}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <div className="text-3xl">🔍</div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
              Nenhuma anotação encontrada nesse filtro
            </p>
            <button
              type="button"
              onClick={() => {
                onSetSearch('');
                onSetFilter('all');
              }}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 underline"
            >
              Mostrar todas as anotações
            </button>
          </div>
        ) : (
          filtered.map((item) => {
            const isIncome = item.type === 'income';
            const isInvest = !isIncome && item.category === 'investimentos';
            const isCredit = !isIncome && item.paymentMethod === 'credit';
            const hasInstallments = isCredit && (item.installmentTotal || 1) > 1;
            const futureCount = hasInstallments
              ? getFutureInstallmentsForEntry(allEntries, item).length
              : 0;

            const cat = isIncome
              ? { emoji: '💼', name: 'Entrada / Salário' }
              : EXPENSE_CATEGORIES.find((c) => c.id === item.category) ||
                EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];

            const amountColor = isIncome
              ? 'text-emerald-600 dark:text-emerald-400'
              : isInvest
                ? 'text-cyan-600 dark:text-cyan-400'
                : isCredit
                  ? 'text-purple-600 dark:text-purple-400'
                  : 'text-slate-900 dark:text-white';

            const sign = isIncome ? '+' : '-';
            const iconBg = isIncome
              ? 'bg-emerald-100 dark:bg-emerald-500/15'
              : isInvest
                ? 'bg-cyan-100 dark:bg-cyan-500/15'
                : isCredit
                  ? 'bg-purple-100 dark:bg-purple-500/15'
                  : 'bg-slate-100 dark:bg-slate-800';

            return (
              <div
                key={item.id}
                className="p-4 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl ${iconBg} flex items-center justify-center text-xl shrink-0`}
                  >
                    {cat.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {item.description}
                      </p>
                      {isCredit && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300">
                          💳{' '}
                          {hasInstallments
                            ? `${item.installmentCurrent}/${item.installmentTotal}x`
                            : 'Crédito'}
                        </span>
                      )}
                      {item.fixed && !hasInstallments && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300">
                          Fixo
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex-wrap">
                      <span>Dia {formatShortDate(item.date)}</span>
                      <span>•</span>
                      <span className="truncate">{cat.name}</span>
                      {futureCount > 0 && (
                        <button
                          type="button"
                          onClick={() => onOpenAdvance(item.id)}
                          className="ml-1 px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold bg-purple-600 hover:bg-purple-500 text-white transition"
                        >
                          ⏩ Adiantar ({futureCount} rest.)
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-3 shrink-0">
                  <div className="text-right">
                    <p className={`text-sm sm:text-base font-extrabold ${amountColor}`}>
                      {sign} {formatBRL(item.amount, hideValues)}
                    </p>
                    <div className="mt-1">
                      {isIncome ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                          ✓ Recebido
                        </span>
                      ) : item.paid ? (
                        <button
                          type="button"
                          onClick={() => onTogglePaid(item.id)}
                          title="Clique para mudar"
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            isInvest
                              ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                          } hover:opacity-80 transition`}
                        >
                          {isInvest ? '✓ Guardado' : '✓ Pago'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onTogglePaid(item.id)}
                          title="Clique quando pagar"
                          className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 hover:bg-amber-200 transition"
                        >
                          {isCredit ? '💳 Fatura Aberta' : '⏳ Falta Pagar'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 sm:gap-1">
                    {!hasInstallments && (
                      <button
                        type="button"
                        onClick={() => onDuplicate(item.id)}
                        aria-label={`Repetir ${item.description}`}
                        title="Repetir este lançamento"
                        className="w-9 h-9 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 transition flex items-center justify-center"
                      >
                        🔁
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenEdit(item.id)}
                      aria-label={`Editar ${item.description}`}
                      title="Editar"
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800 transition flex items-center justify-center"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => onConfirmDelete(item.id)}
                      aria-label={`Apagar ${item.description}`}
                      title="Apagar"
                      className="w-9 h-9 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition flex items-center justify-center"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
