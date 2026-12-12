import React, { useEffect, useRef, useState } from 'react';
import type {
  Entry,
  EntryType,
  ExpenseCategoryId,
  InstallmentAmountMode,
  PaymentMethod,
} from '../types';
import {
  addMonthsToIsoDate,
  EXPENSE_CATEGORIES,
  formatAmountToInput,
  formatBRL,
  formatCurrencyInputFromDigits,
  getDefaultDateForSelectedMonth,
  MONTH_NAMES,
  parseCurrencyString,
  QUICK_SUGGESTIONS,
} from '../utils/finance';

export interface EntryModalInitialConfig {
  mode: 'create' | 'edit';
  type: EntryType;
  category: ExpenseCategoryId;
  paymentMethod: PaymentMethod;
  presetDescription?: string;
  editEntry?: Entry;
}

interface EntryModalProps {
  isOpen: boolean;
  config: EntryModalInitialConfig | null;
  selectedYear: number;
  selectedMonth: number;
  onClose: () => void;
  onSaveNew: (params: {
    type: EntryType;
    typedAmount: number;
    description: string;
    category: ExpenseCategoryId;
    paymentMethod: PaymentMethod;
    date: string;
    paid: boolean;
    fixed: boolean;
    installmentCount: number;
    installmentAmountMode: InstallmentAmountMode;
  }) => void;
  onSaveEdit: (updated: Entry) => void;
  onShowToast: (message: string, type?: 'success' | 'error') => void;
}

export const EntryModal: React.FC<EntryModalProps> = ({
  isOpen,
  config,
  selectedYear,
  selectedMonth,
  onClose,
  onSaveNew,
  onSaveEdit,
  onShowToast,
}) => {
  const amountInputRef = useRef<HTMLInputElement>(null);
  const [formType, setFormType] = useState<EntryType>('expense');
  const [amountText, setAmountText] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ExpenseCategoryId>('casa');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [installmentCount, setInstallmentCount] = useState(1);
  const [installmentAmountMode, setInstallmentAmountMode] =
    useState<InstallmentAmountMode>('total');
  const [date, setDate] = useState('');
  const [paid, setPaid] = useState(true);
  const [fixed, setFixed] = useState(false);

  useEffect(() => {
    if (!isOpen || !config) return;
    if (config.mode === 'edit' && config.editEntry) {
      const item = config.editEntry;
      setFormType(item.type);
      setAmountText(formatAmountToInput(item.amount));
      setDescription(item.description);
      setCategory(
        item.category && item.category !== 'salario'
          ? (item.category as ExpenseCategoryId)
          : 'casa'
      );
      setPaymentMethod(item.paymentMethod || 'cash');
      setInstallmentCount(1);
      setInstallmentAmountMode('total');
      setDate(item.date);
      setPaid(Boolean(item.paid));
      setFixed(Boolean(item.fixed));
    } else {
      setFormType(config.type);
      setAmountText('');
      setDescription(config.presetDescription || '');
      setCategory(config.category);
      setPaymentMethod(config.paymentMethod);
      setInstallmentCount(1);
      setInstallmentAmountMode('total');
      setDate(getDefaultDateForSelectedMonth(selectedYear, selectedMonth));
      setPaid(config.type === 'income' ? true : config.paymentMethod !== 'credit');
      setFixed(config.type === 'income' || config.category === 'investimentos');
      setTimeout(() => {
        amountInputRef.current?.focus();
      }, 80);
    }
  }, [isOpen, config, selectedYear, selectedMonth]);

  if (!isOpen || !config) return null;

  const isEditing = config.mode === 'edit' && Boolean(config.editEntry);
  const isCreditMulti = formType === 'expense' && paymentMethod === 'credit' && !isEditing && installmentCount > 1;
  const typedAmount = parseCurrencyString(amountText);

  const modalTitle = isEditing
    ? '✏️ Editar Anotação'
    : formType === 'income'
      ? '💵 Anotar Dinheiro Recebido'
      : paymentMethod === 'credit'
        ? '💳 Compra no Cartão de Crédito'
        : category === 'investimentos'
          ? '📈 Guardar / Investir Dinheiro'
          : '🧾 Anotar um Gasto ou Conta';

  const amountLabel =
    formType === 'income'
      ? 'Qual valor você recebeu? (R$)'
      : isCreditMulti
        ? installmentAmountMode === 'total'
          ? 'Valor TOTAL da compra parcelada (R$)'
          : 'Valor de CADA parcela (R$)'
        : 'Qual foi o valor? (R$)';

  const baseDate = date || getDefaultDateForSelectedMonth(selectedYear, selectedMonth);
  const endDate = addMonthsToIsoDate(baseDate, installmentCount - 1);
  const startM = MONTH_NAMES[parseInt(baseDate.split('-')[1], 10) - 1] || '';
  const endM = MONTH_NAMES[parseInt(endDate.split('-')[1], 10) - 1] || '';
  const endY = endDate.split('-')[0] || '';
  const perInstallment =
    installmentAmountMode === 'total' ? typedAmount / installmentCount : typedAmount;
  const totalPurchase =
    installmentAmountMode === 'total' ? typedAmount : typedAmount * installmentCount;

  const handleFormTypeSwitch = (nextType: EntryType) => {
    setFormType(nextType);
    if (nextType === 'income') {
      setPaid(true);
    } else if (!isEditing) {
      setPaid(paymentMethod !== 'credit');
    }
  };

  const handlePaymentMethodSwitch = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (method === 'credit') {
      if (!isEditing) setPaid(false);
    } else {
      setInstallmentCount(1);
      if (!isEditing) setPaid(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedDesc = description.trim();
    if (typedAmount <= 0) {
      onShowToast('Digite um valor maior que zero.', 'error');
      return;
    }
    if (!trimmedDesc) {
      onShowToast('Escreva o que foi esse valor.', 'error');
      return;
    }

    if (isEditing && config.editEntry) {
      const existing = config.editEntry;
      onSaveEdit({
        ...existing,
        type: formType,
        amount: typedAmount,
        description: trimmedDesc,
        category: formType === 'income' ? 'salario' : category,
        paymentMethod: formType === 'income' ? 'cash' : paymentMethod,
        date,
        paid: formType === 'income' ? true : paid,
        fixed: (existing.installmentTotal || 1) > 1 ? false : fixed,
      });
    } else {
      onSaveNew({
        type: formType,
        typedAmount,
        description: trimmedDesc,
        category,
        paymentMethod,
        date,
        paid: formType === 'income' ? true : paid,
        fixed: isCreditMulti ? false : fixed,
        installmentCount,
        installmentAmountMode,
      });
    }
  };

  const suggestions = QUICK_SUGGESTIONS[formType] || [];

  return (
    <div
      id="entry-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
    >
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4 animate-slide-up max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 id="modal-title" className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {modalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Seletor de Tipo */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              id="btn-type-income"
              onClick={() => handleFormTypeSwitch('income')}
              className={
                formType === 'income'
                  ? 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold bg-emerald-600 text-white shadow-sm transition flex items-center justify-center gap-1.5'
                  : 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 transition flex items-center justify-center gap-1.5'
              }
            >
              <span>💵</span>
              <span>Recebi Dinheiro</span>
            </button>
            <button
              type="button"
              id="btn-type-expense"
              onClick={() => handleFormTypeSwitch('expense')}
              className={
                formType === 'expense'
                  ? 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold bg-rose-600 text-white shadow-sm transition flex items-center justify-center gap-1.5'
                  : 'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 transition flex items-center justify-center gap-1.5'
              }
            >
              <span>🧾</span>
              <span>Gasto / Investir</span>
            </button>
          </div>

          {/* Campo de Valor Grande Estilo Caixa Eletrônico */}
          <div>
            <label
              id="entry-amount-label"
              htmlFor="entry-amount"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              {amountLabel}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-extrabold text-slate-400 pointer-events-none">
                R$
              </span>
              <input
                ref={amountInputRef}
                id="entry-amount"
                type="text"
                inputMode="numeric"
                value={amountText}
                onChange={(e) => setAmountText(formatCurrencyInputFromDigits(e.target.value))}
                placeholder="0,00"
                required
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-2xl font-extrabold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Forma de Pagamento (apenas para gastos/investimentos) */}
          {formType === 'expense' && (
            <div id="payment-method-group" className="space-y-3">
              <div>
                <span className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  Como você pagou?
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    id="btn-pay-cash"
                    onClick={() => handlePaymentMethodSwitch('cash')}
                    className={
                      paymentMethod === 'cash'
                        ? 'py-2.5 px-3 rounded-2xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 text-xs font-extrabold transition flex items-center justify-center gap-1.5'
                        : 'py-2.5 px-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center justify-center gap-1.5'
                    }
                  >
                    <span>💸</span>
                    <span>À Vista / Pix / Débito</span>
                  </button>
                  <button
                    type="button"
                    id="btn-pay-credit"
                    onClick={() => handlePaymentMethodSwitch('credit')}
                    className={
                      paymentMethod === 'credit'
                        ? 'py-2.5 px-3 rounded-2xl border-2 border-purple-500 bg-purple-50 dark:bg-purple-500/15 text-purple-900 dark:text-purple-200 text-xs font-extrabold transition flex items-center justify-center gap-1.5'
                        : 'py-2.5 px-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 text-xs font-bold transition flex items-center justify-center gap-1.5'
                    }
                  >
                    <span>💳</span>
                    <span>Cartão de Crédito</span>
                  </button>
                </div>
              </div>

              {/* Opções de Parcelamento */}
              {paymentMethod === 'credit' && !isEditing && (
                <div
                  id="credit-installments-box"
                  className="p-4 rounded-2xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="installment-count"
                      className="text-xs font-extrabold text-purple-950 dark:text-purple-200"
                    >
                      Parcelar em quantas vezes?
                    </label>
                    <select
                      id="installment-count"
                      value={installmentCount}
                      onChange={(e) => setInstallmentCount(parseInt(e.target.value, 10) || 1)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-purple-300 dark:border-purple-700 text-xs font-extrabold text-purple-900 dark:text-purple-200 focus:outline-none"
                    >
                      <option value={1}>1x (Direto na fatura)</option>
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 24].map((n) => (
                        <option key={n} value={n}>
                          {n}x
                        </option>
                      ))}
                    </select>
                  </div>

                  {installmentCount > 1 && (
                    <div
                      id="installment-amount-mode-row"
                      className="flex flex-wrap items-center gap-2 text-[11px]"
                    >
                      <span className="font-bold text-purple-900 dark:text-purple-300">
                        O valor acima é:
                      </span>
                      <button
                        type="button"
                        id="btn-mode-total"
                        onClick={() => setInstallmentAmountMode('total')}
                        className={
                          installmentAmountMode === 'total'
                            ? 'px-2.5 py-1 rounded-lg font-extrabold bg-purple-600 text-white transition'
                            : 'px-2.5 py-1 rounded-lg font-bold bg-white dark:bg-slate-800 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-700 transition'
                        }
                      >
                        Total da compra
                      </button>
                      <button
                        type="button"
                        id="btn-mode-single"
                        onClick={() => setInstallmentAmountMode('single')}
                        className={
                          installmentAmountMode === 'single'
                            ? 'px-2.5 py-1 rounded-lg font-extrabold bg-purple-600 text-white transition'
                            : 'px-2.5 py-1 rounded-lg font-bold bg-white dark:bg-slate-800 text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-700 transition'
                        }
                      >
                        Valor de 1 parcela
                      </button>
                    </div>
                  )}

                  <p
                    id="installment-preview-text"
                    className="text-xs font-semibold text-purple-900 dark:text-purple-200 leading-relaxed"
                  >
                    {installmentCount > 1 ? (
                      typedAmount > 0 ? (
                        <>
                          Serão lançadas{' '}
                          <strong>
                            {installmentCount} parcelas de {formatBRL(perInstallment, false, true)}
                          </strong>{' '}
                          (Total: {formatBRL(totalPurchase, false, true)}), de{' '}
                          <strong>{startM}</strong> até{' '}
                          <strong>
                            {endM}/{endY}
                          </strong>{' '}
                          automaticamente.
                        </>
                      ) : (
                        <>
                          Digite o valor acima para ver quanto vai ficar cada uma das{' '}
                          <strong>{installmentCount} parcelas</strong>.
                        </>
                      )
                    ) : (
                      'Será lançado 1x na fatura deste mês.'
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Descrição + Sugestões Rápidas */}
          <div>
            <label
              htmlFor="entry-desc"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              O que é esse valor?
            </label>
            <input
              id="entry-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Salário, Mercado, Conta de Luz, Poupança..."
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-emerald-500 transition"
            />
            <div id="quick-suggestions" className="flex flex-wrap gap-1.5 mt-2">
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setDescription(s.desc);
                    if (s.cat) setCategory(s.cat);
                    setFixed(Boolean(s.fixed));
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Escolha de Categoria (apenas gastos/investimentos) */}
          {formType === 'expense' && (
            <div id="category-picker-group">
              <span className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Escolha o tipo:
              </span>
              <div id="category-buttons" className="grid grid-cols-2 gap-2">
                {EXPENSE_CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-cat={cat.id}
                      onClick={() => setCategory(cat.id)}
                      className={
                        isSelected
                          ? 'cat-choice-btn flex items-center gap-2 p-2.5 rounded-2xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 text-left text-xs font-extrabold transition'
                          : 'cat-choice-btn flex items-center gap-2 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 text-left text-xs font-bold transition'
                      }
                    >
                      <span className="text-base">{cat.emoji}</span>
                      <span className="truncate">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Data */}
          <div>
            <label
              htmlFor="entry-date"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Data
            </label>
            <input
              id="entry-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Checkboxes */}
          <div className="space-y-2.5 pt-1">
            {formType === 'expense' && (
              <label
                id="paid-entry-wrapper"
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
              >
                <input
                  id="entry-paid"
                  type="checkbox"
                  checked={paid}
                  onChange={(e) => setPaid(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded-md accent-emerald-600"
                />
                <div>
                  <span
                    id="entry-paid-label"
                    className="block text-xs font-extrabold text-slate-800 dark:text-slate-100"
                  >
                    {paymentMethod === 'credit' ? 'Fatura já está paga' : 'Já está pago'}
                  </span>
                  <span
                    id="entry-paid-hint"
                    className="block text-[11px] text-slate-500 dark:text-slate-400"
                  >
                    {paymentMethod === 'credit'
                      ? 'Deixe desmarcado se você ainda vai pagar a fatura deste mês'
                      : 'Desmarque se for uma conta que você ainda vai pagar'}
                  </span>
                </div>
              </label>
            )}

            {!isCreditMulti && (
              <label
                id="fixed-entry-wrapper"
                className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
              >
                <input
                  id="entry-fixed"
                  type="checkbox"
                  checked={fixed}
                  onChange={(e) => setFixed(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded-md accent-sky-600"
                />
                <div>
                  <span
                    id="entry-fixed-label"
                    className="block text-xs font-extrabold text-slate-800 dark:text-slate-100"
                  >
                    {formType === 'income'
                      ? 'Salário ou Renda Fixa (Repete todo mês)'
                      : 'Repete todo mês (Conta Fixa)'}
                  </span>
                  <span
                    id="entry-fixed-hint"
                    className="block text-[11px] text-slate-500 dark:text-slate-400"
                  >
                    Facilita para copiar automaticamente para o próximo mês
                  </span>
                </div>
              </label>
            )}
          </div>

          {/* Botões */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 px-4 rounded-2xl text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-save-entry"
              className={`flex-[2] py-3.5 px-4 rounded-2xl text-sm font-extrabold text-white shadow-lg transition ${
                formType === 'income'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                  : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
              }`}
            >
              Salvar Anotação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
