export type PartyId = 'd' | 's' | 'wallet';
export type PersonId = 'd' | 's';
export type TabId = 'expenses' | 'wallet' | 'debts' | 'rakuten' | 'dining';

export type CategoryIconName =
  | 'zap'
  | 'droplets'
  | 'wifi'
  | 'shopping-basket'
  | 'package'
  | 'paw'
  | 'car'
  | 'credit-card'
  | 'home'
  | 'utensils'
  | 'heart'
  | 'sparkles';

export interface Category {
  id: string;
  name: string;
  jp?: string;
  color: string;
  bg: string;
  icon: CategoryIconName;
  necessary: boolean;
  recurring?: boolean;
  isCustom?: boolean;
}

export interface Expense {
  id: string;
  year: number;
  month: number; // 0..11
  categoryId: string;
  amount: number; // integer JPY
  paidBy: PartyId;
  isNecessary: boolean;
  date: string; // YYYY-MM-DD
  note: string;
  linkedDebtId: string | null;
  createdAt: number;
  createdBy: string;
}

export interface Contribution {
  id: string;
  year: number;
  month: number; // 0..11
  who: PersonId;
  amount: number; // integer JPY
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
  createdBy: string;
}

export interface Debt {
  id: string;
  year: number; // origin year; unpaid debts carry forward to subsequent years
  from: PartyId;
  to: PartyId;
  amount: number; // integer JPY
  date: string; // YYYY-MM-DD
  note: string;
  settled: boolean;
  settledAt: number | null;
  settledYear: number | null;
  sourceExpenseId: string | null;
  createdAt: number;
  createdBy: string;
}

export interface RakutenEntry {
  id: string; // e.g. "2027-01"
  year: number;
  month: number; // 0..11
  amount: number; // integer JPY
  note: string;
  updatedAt: number;
  updatedBy: string;
}

export interface DiningEntry {
  id: string;
  year: number;
  month: number; // 0..11
  amount: number; // integer JPY
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: number;
  createdBy: string;
}

export type DiningMonthAction = 'carry' | 'cashout';

export interface DiningMonthMeta {
  id: string; // e.g. "2027-01"
  year: number;
  month: number; // 0..11
  action: DiningMonthAction;
  updatedAt: number;
  updatedBy: string;
}

export interface Balances {
  rakutenBank: number;
  cash: number;
  updatedAt: number;
  updatedBy: string;
}

export interface HouseholdSettings {
  names: {
    d: string;
    s: string;
    wallet: string;
  };
  customCategories: Category[];
  defaultDeposits: {
    d: number;
    s: number;
  };
  diningMonthlyBudget: number;
}

export type SheetMode =
  | { type: 'expense'; item?: Expense }
  | { type: 'contribution'; item?: Contribution }
  | { type: 'debt'; item?: Debt; defaultFrom?: PartyId; defaultTo?: PartyId }
  | { type: 'rakuten'; month: number; item?: RakutenEntry }
  | { type: 'dining'; item?: DiningEntry }
  | { type: 'balance'; account: 'rakutenBank' | 'cash' };
