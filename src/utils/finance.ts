import type {
  AnnualMonthRow,
  AnnualSummary,
  CategoryId,
  CategorySummary,
  Entry,
  ExpenseCategory,
  ExpenseCategoryId,
  FilterType,
  InstallmentAmountMode,
  MonthMetrics,
  PaymentMethod,
  QuickSuggestion,
} from '../types';

export const MONTH_NAMES: readonly string[] = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  { id: 'casa', name: 'Casa e Contas', emoji: '🏠', color: '#3b82f6' },
  { id: 'mercado', name: 'Supermercado', emoji: '🛒', color: '#10b981' },
  { id: 'comida', name: 'Comida e Lanche', emoji: '🍔', color: '#f59e0b' },
  { id: 'transporte', name: 'Transporte', emoji: '🚗', color: '#6366f1' },
  { id: 'saude', name: 'Saúde e Remédio', emoji: '💊', color: '#ec4899' },
  { id: 'lazer', name: 'Lazer e Passeio', emoji: '🎉', color: '#8b5cf6' },
  { id: 'investimentos', name: 'Investimentos', emoji: '📈', color: '#06b6d4' },
  { id: 'outros', name: 'Outros Gastos', emoji: '📦', color: '#64748b' },
];

export const QUICK_SUGGESTIONS: Record<'income' | 'expense', readonly QuickSuggestion[]> = {
  income: [
    { label: '💼 Salário', desc: 'Salário do Mês', fixed: true },
    { label: '💵 Adiantamento', desc: 'Adiantamento Salarial', fixed: true },
    { label: '⭐ Hora Extra', desc: 'Horas Extras', fixed: false },
    { label: '🤝 Dinheiro Extra', desc: 'Renda Extra', fixed: false },
  ],
  expense: [
    { label: '📈 Poupança / Caixinha', desc: 'Guardar na Poupança / Caixinha', cat: 'investimentos', fixed: true },
    { label: '🏦 Investir CDB / Tesouro', desc: 'Investimento CDB / Tesouro', cat: 'investimentos', fixed: true },
    { label: '🏠 Aluguel', desc: 'Aluguel', cat: 'casa', fixed: true },
    { label: '💡 Conta de Luz', desc: 'Conta de Luz', cat: 'casa', fixed: true },
    { label: '💧 Conta de Água', desc: 'Conta de Água', cat: 'casa', fixed: true },
    { label: '📶 Internet / Celular', desc: 'Internet e Celular', cat: 'casa', fixed: true },
    { label: '🛒 Supermercado', desc: 'Compras de Supermercado', cat: 'mercado', fixed: false },
    { label: '🥖 Padaria / Lanche', desc: 'Padaria e Lanche', cat: 'comida', fixed: false },
    { label: '⛽ Gasolina / Ônibus', desc: 'Transporte / Combustível', cat: 'transporte', fixed: false },
    { label: '💊 Farmácia', desc: 'Farmácia / Remédios', cat: 'saude', fixed: false },
  ],
};

export function formatBRL(value: number, hideValues = false, forceShow = false): string {
  if (hideValues && !forceShow) {
    return 'R$ •••••';
  }
  const num = Number(value) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatCurrencyInputFromDigits(rawValue: string): string {
  const digits = rawValue.replace(/\D/g, '');
  if (!digits) return '';
  const cents = parseInt(digits, 10);
  return (cents / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatAmountToInput(amount: number): string {
  return (Number(amount) || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function parseCurrencyString(str: string): number {
  if (!str) return 0;
  const digits = str.replace(/\D/g, '');
  return digits ? parseInt(digits, 10) / 100 : 0;
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

export function getDefaultDateForSelectedMonth(year: number, month: number, today: Date = new Date()): string {
  const m = String(month).padStart(2, '0');
  const day =
    today.getFullYear() === year && today.getMonth() + 1 === month
      ? String(today.getDate()).padStart(2, '0')
      : '05';
  return `${year}-${m}-${day}`;
}

export function addMonthsToIsoDate(isoDate: string, monthsToAdd: number): string {
  const [yStr, mStr, dStr] = isoDate.split('-');
  let year = parseInt(yStr, 10);
  let month = parseInt(mStr, 10) + monthsToAdd;
  const day = parseInt(dStr, 10);

  while (month > 12) {
    month -= 12;
    year++;
  }
  while (month < 1) {
    month += 12;
    year--;
  }

  const maxDayInTargetMonth = new Date(year, month, 0).getDate();
  const safeDay = Math.min(day, maxDayInTargetMonth);
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

export function getMonthEntries(entries: Entry[], year: number, month: number): Entry[] {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return entries
    .filter((item) => item.date && item.date.startsWith(prefix))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getYearEntries(entries: Entry[], year: number): Entry[] {
  const prefix = `${year}-`;
  return entries
    .filter((item) => item.date && item.date.startsWith(prefix))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPreviousYearMonth(year: number, month: number): { year: number; month: number } {
  if (month <= 1) {
    return { year: year - 1, month: 12 };
  }
  return { year, month: month - 1 };
}

export function getNextYearMonth(year: number, month: number): { year: number; month: number } {
  if (month >= 12) {
    return { year: year + 1, month: 1 };
  }
  return { year, month: month + 1 };
}

export function computeMonthMetrics(entries: Entry[], year: number, month: number): MonthMetrics {
  const monthItems = getMonthEntries(entries, year, month);
  const yearItems = getYearEntries(entries, year);

  let totalIncome = 0;
  let totalOutflow = 0;
  let regularExpense = 0;
  let monthInvested = 0;
  let paidOutflow = 0;
  let pendingOutflow = 0;
  let pendingCount = 0;

  let creditMonthTotal = 0;
  let creditMonthPending = 0;
  let creditMonthPendingCount = 0;

  monthItems.forEach((item) => {
    if (item.type === 'income') {
      totalIncome += item.amount;
    } else {
      totalOutflow += item.amount;
      if (item.category === 'investimentos') {
        monthInvested += item.amount;
      } else {
        regularExpense += item.amount;
      }

      if (item.paid) {
        paidOutflow += item.amount;
      } else {
        pendingOutflow += item.amount;
        pendingCount++;
      }

      if (item.paymentMethod === 'credit') {
        creditMonthTotal += item.amount;
        if (!item.paid) {
          creditMonthPending += item.amount;
          creditMonthPendingCount++;
        }
      }
    }
  });

  const currentYmPrefix = `${year}-${String(month).padStart(2, '0')}`;
  const futureCreditTotal = entries
    .filter(
      (i) =>
        i.type === 'expense' &&
        i.paymentMethod === 'credit' &&
        i.date &&
        i.date.slice(0, 7) > currentYmPrefix
    )
    .reduce((acc, i) => acc + i.amount, 0);

  const yearInvested = yearItems
    .filter((i) => i.type === 'expense' && i.category === 'investimentos')
    .reduce((acc, i) => acc + i.amount, 0);

  const balance = totalIncome - totalOutflow;
  const investPct = totalIncome > 0 ? Math.round((monthInvested / totalIncome) * 100) : 0;

  return {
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
  };
}

export function computeCategoryBreakdown(monthItems: Entry[], totalOutflow: number): CategorySummary[] {
  const expenses = monthItems.filter((i) => i.type === 'expense');
  if (expenses.length === 0 || totalOutflow <= 0) return [];

  const totalsByCat: Record<string, number> = {};
  expenses.forEach((e) => {
    const key = e.category || 'outros';
    totalsByCat[key] = (totalsByCat[key] || 0) + e.amount;
  });

  return EXPENSE_CATEGORIES.map((cat) => ({
    ...cat,
    amount: totalsByCat[cat.id] || 0,
    pct: totalOutflow > 0 ? ((totalsByCat[cat.id] || 0) / totalOutflow) * 100 : 0,
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function computeAnnualSummary(entries: Entry[], year: number): AnnualSummary {
  const yearItems = getYearEntries(entries, year);

  let totalInc = 0;
  let totalExp = 0;
  let totalCredit = 0;
  let totalInv = 0;
  const catTotals: Record<string, number> = {};

  const byMonth: AnnualMonthRow[] = Array.from({ length: 12 }, (_, idx) => ({
    month: idx + 1,
    name: MONTH_NAMES[idx],
    income: 0,
    expense: 0,
    credit: 0,
    invested: 0,
  }));

  yearItems.forEach((item) => {
    const mIdx = parseInt(item.date.split('-')[1], 10) - 1;
    if (mIdx < 0 || mIdx > 11) return;
    if (item.type === 'income') {
      totalInc += item.amount;
      byMonth[mIdx].income += item.amount;
    } else if (item.category === 'investimentos') {
      // Cartão conta no total de crédito mesmo quando é investimento.
      if (item.paymentMethod === 'credit') {
        totalCredit += item.amount;
        byMonth[mIdx].credit += item.amount;
      }
      totalInv += item.amount;
      byMonth[mIdx].invested += item.amount;
      catTotals.investimentos = (catTotals.investimentos || 0) + item.amount;
    } else {
      totalExp += item.amount;
      byMonth[mIdx].expense += item.amount;
      const k = item.category || 'outros';
      catTotals[k] = (catTotals[k] || 0) + item.amount;
      if (item.paymentMethod === 'credit') {
        totalCredit += item.amount;
        byMonth[mIdx].credit += item.amount;
      }
    }
  });

  const yearBalance = totalInc - totalExp - totalInv;
  return {
    totalInc,
    totalExp,
    totalCredit,
    totalInv,
    yearBalance,
    byMonth,
    catTotals,
  };
}

export function filterMonthEntries(monthItems: Entry[], filter: FilterType, search: string): Entry[] {
  const normalizedSearch = search.trim().toLowerCase();
  return monthItems.filter((item) => {
    if (filter === 'income' && item.type !== 'income') return false;
    if (filter === 'expense' && (item.type !== 'expense' || item.category === 'investimentos')) return false;
    if (filter === 'credit' && (item.type !== 'expense' || item.paymentMethod !== 'credit')) return false;
    if (filter === 'investimentos' && (item.type !== 'expense' || item.category !== 'investimentos')) return false;
    if (filter === 'pending' && (item.type !== 'expense' || item.paid)) return false;
    if (normalizedSearch) {
      const catObj = EXPENSE_CATEGORIES.find((c) => c.id === item.category);
      const catName = catObj ? catObj.name.toLowerCase() : '';
      return (
        item.description.toLowerCase().includes(normalizedSearch) || catName.includes(normalizedSearch)
      );
    }
    return true;
  });
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export interface CreateEntryParams {
  type: 'income' | 'expense';
  typedAmount: number;
  description: string;
  category: CategoryId | ExpenseCategoryId;
  paymentMethod: PaymentMethod;
  date: string;
  paid: boolean;
  fixed: boolean;
  installmentCount: number;
  installmentAmountMode: InstallmentAmountMode;
}

export function createNewEntries(params: CreateEntryParams): Entry[] {
  const {
    type,
    typedAmount,
    description,
    category,
    paymentMethod,
    date,
    paid,
    fixed,
    installmentCount,
    installmentAmountMode,
  } = params;

  const isCredit = type === 'expense' && paymentMethod === 'credit';
  const instCount = isCredit ? Math.max(1, installmentCount) : 1;

  if (isCredit && instCount > 1) {
    const groupId = generateId('grp');
    // Distribui em centavos inteiros: a soma das parcelas é exatamente o
    // total digitado, sem parcela zerada nem centavo inventado no fim.
    const totalCents = Math.round(typedAmount * 100);
    const baseCents = Math.floor(totalCents / instCount);
    const remainderCents = totalCents - baseCents * instCount;
    const created: Entry[] = [];

    for (let i = 1; i <= instCount; i++) {
      const instDate = addMonthsToIsoDate(date, i - 1);
      const instAmount =
        installmentAmountMode === 'total'
          ? (baseCents + (i > instCount - remainderCents ? 1 : 0)) / 100
          : typedAmount;

      created.push({
        id: `${generateId('id')}_${i}`,
        type: 'expense',
        amount: instAmount,
        description,
        category,
        paymentMethod: 'credit',
        installmentGroupId: groupId,
        installmentCurrent: i,
        installmentTotal: instCount,
        date: instDate,
        paid: i === 1 ? paid : false,
        fixed: false,
      });
    }
    return created;
  }

  return [
    {
      id: generateId('id'),
      type,
      amount: typedAmount,
      description,
      category: type === 'income' ? 'salario' : category,
      paymentMethod: type === 'income' ? 'cash' : paymentMethod,
      installmentGroupId: null,
      installmentCurrent: 1,
      installmentTotal: 1,
      date,
      paid: type === 'income' ? true : paid,
      fixed,
    },
  ];
}

export function getFutureInstallmentsForEntry(entries: Entry[], entry: Entry): Entry[] {
  if (!entry || !entry.installmentGroupId) return [];
  const currentYm = entry.date.slice(0, 7);
  return entries
    .filter(
      (e) =>
        e.installmentGroupId === entry.installmentGroupId &&
        e.id !== entry.id &&
        e.date.slice(0, 7) > currentYm
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function getFutureInstallmentsByGroup(entries: Entry[], groupId: string, year: number, month: number): Entry[] {
  const currentYm = `${year}-${String(month).padStart(2, '0')}`;
  return entries
    .filter((e) => e.installmentGroupId === groupId && e.date.slice(0, 7) > currentYm)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function advanceInstallments(
  entries: Entry[],
  groupId: string,
  year: number,
  month: number,
  countToAdvance: number,
  today: Date = new Date()
): { updatedEntries: Entry[]; movedCount: number } {
  const futureList = getFutureInstallmentsByGroup(entries, groupId, year, month);
  const toMove = futureList.slice(0, countToAdvance);
  const moveIds = new Set(toMove.map((item) => item.id));
  const targetDate = getDefaultDateForSelectedMonth(year, month, today);

  const updatedEntries = entries.map((item) => {
    if (!moveIds.has(item.id)) return item;
    return {
      ...item,
      date: targetDate,
      description: item.description.includes('(Adiantada)')
        ? item.description
        : `${item.description} (Adiantada)`,
    };
  });

  return { updatedEntries, movedCount: toMove.length };
}

export function getPreviousMonthFixedEntries(entries: Entry[], year: number, month: number): Entry[] {
  const prev = getPreviousYearMonth(year, month);
  return getMonthEntries(entries, prev.year, prev.month).filter((i) => i.fixed);
}

export function createFixedCopiesFromPreviousMonth(entries: Entry[], year: number, month: number): Entry[] {
  const prevFixed = getPreviousMonthFixedEntries(entries, year, month);
  if (prevFixed.length === 0) return [];
  const targetPrefix = `${year}-${String(month).padStart(2, '0')}`;

  return prevFixed.map((item, idx) => {
    const dayPart = item.date.split('-')[2] || '05';
    const maxDay = new Date(year, month, 0).getDate();
    const safeDay = String(Math.min(parseInt(dayPart, 10) || 5, maxDay)).padStart(2, '0');
    return {
      ...item,
      id: `${generateId('id')}_fix_${idx}`,
      date: `${targetPrefix}-${safeDay}`,
      paid: item.type === 'income' ? true : false,
    };
  });
}

export function createDemoEntries(year: number, month: number): Entry[] {
  const ym = `${year}-${String(month).padStart(2, '0')}`;
  const nextYm1 = addMonthsToIsoDate(`${ym}-10`, 1).slice(0, 7);
  const nextYm2 = addMonthsToIsoDate(`${ym}-10`, 2).slice(0, 7);
  const demoGroup = 'demo_grp_tv';

  return [
    { id: 'demo_1', type: 'income', amount: 3400.0, description: 'Salário Mensal', category: 'salario', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-05`, paid: true, fixed: true },
    { id: 'demo_2', type: 'income', amount: 350.0, description: 'Serviço Extra', category: 'salario', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-15`, paid: true, fixed: false },
    { id: 'demo_3', type: 'expense', amount: 950.0, description: 'Aluguel da Casa', category: 'casa', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-08`, paid: true, fixed: true },
    { id: 'demo_4', type: 'expense', amount: 145.5, description: 'Conta de Luz', category: 'casa', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-10`, paid: true, fixed: true },
    { id: 'demo_5', type: 'expense', amount: 99.9, description: 'Internet Wi-Fi', category: 'casa', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-12`, paid: false, fixed: true },
    { id: 'demo_6', type: 'expense', amount: 680.4, description: 'Supermercado do Mês', category: 'mercado', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-07`, paid: true, fixed: false },
    { id: 'demo_7', type: 'expense', amount: 350.0, description: 'Guardar na Caixinha / CDB', category: 'investimentos', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-06`, paid: true, fixed: true },
    { id: 'demo_8', type: 'expense', amount: 220.0, description: 'Eletrodoméstico / Celular', category: 'casa', paymentMethod: 'credit', installmentGroupId: demoGroup, installmentCurrent: 1, installmentTotal: 3, date: `${ym}-10`, paid: false, fixed: false },
    { id: 'demo_8_p2', type: 'expense', amount: 220.0, description: 'Eletrodoméstico / Celular', category: 'casa', paymentMethod: 'credit', installmentGroupId: demoGroup, installmentCurrent: 2, installmentTotal: 3, date: `${nextYm1}-10`, paid: false, fixed: false },
    { id: 'demo_8_p3', type: 'expense', amount: 220.0, description: 'Eletrodoméstico / Celular', category: 'casa', paymentMethod: 'credit', installmentGroupId: demoGroup, installmentCurrent: 3, installmentTotal: 3, date: `${nextYm2}-10`, paid: false, fixed: false },
    { id: 'demo_9', type: 'expense', amount: 85.0, description: 'Farmácia', category: 'saude', paymentMethod: 'credit', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-16`, paid: false, fixed: false },
    { id: 'demo_10', type: 'expense', amount: 110.0, description: 'Pizza no Fim de Semana', category: 'lazer', paymentMethod: 'cash', installmentGroupId: null, installmentCurrent: 1, installmentTotal: 1, date: `${ym}-18`, paid: true, fixed: false },
  ];
}

export function cleanPdfText(str: string): string {
  return String(str)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}
