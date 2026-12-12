export type EntryType = 'income' | 'expense';

export type PaymentMethod = 'cash' | 'credit';

export type CategoryId =
  | 'salario'
  | 'casa'
  | 'mercado'
  | 'comida'
  | 'transporte'
  | 'saude'
  | 'lazer'
  | 'investimentos'
  | 'outros';

export type ExpenseCategoryId = Exclude<CategoryId, 'salario'>;

export type FilterType =
  | 'all'
  | 'income'
  | 'expense'
  | 'credit'
  | 'investimentos'
  | 'pending';

export type InstallmentAmountMode = 'total' | 'single';

export interface Entry {
  id: string;
  type: EntryType;
  amount: number;
  description: string;
  category: CategoryId | string;
  paymentMethod: PaymentMethod;
  installmentGroupId?: string | null;
  installmentCurrent?: number;
  installmentTotal?: number;
  date: string;
  paid: boolean;
  fixed: boolean;
}

export interface ExpenseCategory {
  id: ExpenseCategoryId;
  name: string;
  emoji: string;
  color: string;
}

export interface QuickSuggestion {
  label: string;
  desc: string;
  cat?: ExpenseCategoryId;
  fixed: boolean;
}

export interface AppState {
  year: number;
  month: number;
  filter: FilterType;
  entries: Entry[];
  isDemo: boolean;
  hideValues: boolean;
}

export interface BackupPayload {
  app: string;
  updatedAt?: string;
  exportedAt?: string;
  entries: Entry[];
  isDemo?: boolean;
}

export interface MonthMetrics {
  totalIncome: number;
  totalOutflow: number;
  regularExpense: number;
  monthInvested: number;
  paidOutflow: number;
  pendingOutflow: number;
  pendingCount: number;
  creditMonthTotal: number;
  creditMonthPending: number;
  creditMonthPendingCount: number;
  futureCreditTotal: number;
  yearInvested: number;
  balance: number;
  investPct: number;
}

export interface CategorySummary extends ExpenseCategory {
  amount: number;
  pct: number;
}

export interface AnnualMonthRow {
  month: number;
  name: string;
  income: number;
  expense: number;
  credit: number;
  invested: number;
}

export interface AnnualSummary {
  totalInc: number;
  totalExp: number;
  totalCredit: number;
  totalInv: number;
  yearBalance: number;
  byMonth: AnnualMonthRow[];
  catTotals: Record<string, number>;
}

export interface ConfirmDialogConfig {
  emoji: string;
  title: string;
  message: string;
  confirmLabel?: string;
  secondaryLabel?: string;
  onConfirm: () => void | Promise<void>;
  onSecondary?: (() => void | Promise<void>) | null;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error';
}
