import { DEFAULT_SETTINGS } from '../constants';
import type { Contribution, Debt, Expense, HouseholdSettings, RakutenEntry } from '../types';

const STORAGE_KEY = 'd_s_kakeibo_local_v1';

export interface LocalSnapshot {
  expenses: Expense[];
  contributions: Contribution[];
  debts: Debt[];
  rakuten: RakutenEntry[];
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
        settings: DEFAULT_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
    return {
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      contributions: Array.isArray(parsed.contributions) ? parsed.contributions : [],
      debts: Array.isArray(parsed.debts) ? parsed.debts : [],
      rakuten: Array.isArray(parsed.rakuten) ? parsed.rakuten : [],
      settings: {
        names: { ...DEFAULT_SETTINGS.names, ...(parsed.settings?.names || {}) },
        customCategories: Array.isArray(parsed.settings?.customCategories)
          ? parsed.settings.customCategories
          : [],
        defaultDeposits: {
          ...DEFAULT_SETTINGS.defaultDeposits,
          ...(parsed.settings?.defaultDeposits || {}),
        },
      },
    };
  } catch {
    return {
      expenses: [],
      contributions: [],
      debts: [],
      rakuten: [],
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
