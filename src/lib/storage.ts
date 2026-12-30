import { DEFAULT_SETTINGS } from '../constants';
import type {
  Balances,
  BalanceTx,
  Contribution,
  Debt,
  DiningEntry,
  DiningMonthMeta,
  Expense,
  HouseholdSettings,
  RakutenEntry,
} from '../types';

const STORAGE_KEY = 'd_s_kakeibo_local_v1';

export const DEFAULT_BALANCES: Balances = {
  rakutenBank: 0,
  cash: 0,
  updatedAt: 0,
  updatedBy: '',
};

export interface LocalSnapshot {
  expenses: Expense[];
  contributions: Contribution[];
  debts: Debt[];
  rakuten: RakutenEntry[];
  dining: DiningEntry[];
  diningMeta: DiningMonthMeta[];
  balances: Balances;
  balanceTxs: BalanceTx[];
  settings: HouseholdSettings;
}

export function loadLocalData(): LocalSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        expenses: [],
        contributions: [],
        debts: [],
        rakuten: [],
        dining: [],
        diningMeta: [],
        balances: DEFAULT_BALANCES,
        balanceTxs: [],
        settings: DEFAULT_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
    const legacyBudget =
      typeof parsed.settings?.diningMonthlyBudget === 'number'
        ? parsed.settings.diningMonthlyBudget
        : 7500;
    return {
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      contributions: Array.isArray(parsed.contributions) ? parsed.contributions : [],
      debts: Array.isArray(parsed.debts) ? parsed.debts : [],
      rakuten: Array.isArray(parsed.rakuten) ? parsed.rakuten : [],
      dining: Array.isArray(parsed.dining)
        ? parsed.dining.map((d) => ({ ...d, who: d.who || 's' }))
        : [],
      diningMeta: Array.isArray(parsed.diningMeta)
        ? parsed.diningMeta.map((m) => ({ ...m, who: m.who || 's' }))
        : [],
      balances: {
        ...DEFAULT_BALANCES,
        ...(parsed.balances || {}),
      },
      balanceTxs: Array.isArray(parsed.balanceTxs) ? parsed.balanceTxs : [],
      settings: {
        names: { ...DEFAULT_SETTINGS.names, ...(parsed.settings?.names || {}) },
        customCategories: Array.isArray(parsed.settings?.customCategories)
          ? parsed.settings.customCategories
          : [],
        defaultDeposits: {
          ...DEFAULT_SETTINGS.defaultDeposits,
          ...(parsed.settings?.defaultDeposits || {}),
        },
        diningBudgets: {
          s: parsed.settings?.diningBudgets?.s ?? legacyBudget,
          d: parsed.settings?.diningBudgets?.d ?? legacyBudget,
        },
      },
    };
  } catch {
    return {
      expenses: [],
      contributions: [],
      debts: [],
      rakuten: [],
      dining: [],
      diningMeta: [],
      balances: DEFAULT_BALANCES,
      balanceTxs: [],
      settings: DEFAULT_SETTINGS,
    };
  }
}

export function saveLocalData(data: LocalSnapshot): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
