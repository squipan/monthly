import type { Category, HouseholdSettings, PartyId } from './types';

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const MONTHS_JP = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月',
] as const;

export const DEFAULT_YEAR = 2027;
export const RAKUTEN_MIN_BALANCE = 1_000_000;

export const DEFAULT_SETTINGS: HouseholdSettings = {
  names: {
    d: 'D',
    s: 'S',
    wallet: 'Wallet',
  },
  customCategories: [],
  defaultDeposits: {
    d: 70000,
    s: 65000,
  },
  diningBudgets: {
    s: 7500,
    d: 7500,
  },
};

export const PARTY_META: Record<
  PartyId,
  { color: string; bg: string; border: string; dot: string }
> = {
  d: {
    color: 'var(--color-sage-ink)',
    bg: 'var(--color-sage-soft)',
    border: 'var(--color-sage-border)',
    dot: 'var(--color-sage)',
  },
  s: {
    color: 'var(--color-peach)',
    bg: 'var(--color-peach-soft)',
    border: 'var(--color-peach-border)',
    dot: 'var(--color-peach)',
  },
  wallet: {
    color: 'var(--color-iris)',
    bg: 'var(--color-iris-soft)',
    border: 'var(--color-iris-border)',
    dot: 'var(--color-iris)',
  },
};

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'electricity',
    name: 'Electricity',
    jp: '電気',
    color: '#C28A2E',
    bg: '#FDF5E4',
    icon: 'zap',
    necessary: true,
    recurring: true,
  },
  {
    id: 'water',
    name: 'Water',
    jp: '水道',
    color: '#4B8FB3',
    bg: '#EBF4FA',
    icon: 'droplets',
    necessary: true,
    recurring: true,
  },
  {
    id: 'internet',
    name: 'Internet',
    jp: 'インターネット',
    color: '#736BB0',
    bg: '#F1EFFA',
    icon: 'wifi',
    necessary: true,
    recurring: true,
  },
  {
    id: 'groceries',
    name: 'Groceries',
    jp: '食費',
    color: '#4F8A68',
    bg: '#EBF5EF',
    icon: 'shopping-basket',
    necessary: true,
    recurring: false,
  },
  {
    id: 'daily',
    name: 'Daily & Other',
    jp: '日用品・その他',
    color: '#916B96',
    bg: '#F5EEF6',
    icon: 'package',
    necessary: true,
    recurring: false,
  },
  {
    id: 'eve',
    name: 'Eve (Dog)',
    jp: 'イヴ',
    color: '#C27284',
    bg: '#FCEEF1',
    icon: 'paw',
    necessary: true,
    recurring: false,
  },
  {
    id: 'car',
    name: 'Car & Tax',
    jp: '車検・自動車税',
    color: '#64707D',
    bg: '#F0F2F5',
    icon: 'car',
    necessary: true,
    recurring: false,
  },
];

export const CUSTOM_CATEGORY_SWATCHES = [
  { color: '#4F8A68', bg: '#EBF5EF' },
  { color: '#C27284', bg: '#FCEEF1' },
  { color: '#4B8FB3', bg: '#EBF4FA' },
  { color: '#C28A2E', bg: '#FDF5E4' },
  { color: '#736BB0', bg: '#F1EFFA' },
  { color: '#916B96', bg: '#F5EEF6' },
  { color: '#C47660', bg: '#FCEFE9' },
  { color: '#64707D', bg: '#F0F2F5' },
];

export const DEBT_DIRECTIONS: Array<{ from: PartyId; to: PartyId }> = [
  { from: 'wallet', to: 's' },
  { from: 'wallet', to: 'd' },
  { from: 's', to: 'wallet' },
  { from: 'd', to: 'wallet' },
  { from: 's', to: 'd' },
  { from: 'd', to: 's' },
];

export function formatYen(amount: number): string {
  const rounded = Math.round(amount || 0);
  const abs = Math.abs(rounded).toLocaleString('en-US');
  return rounded < 0 ? `-¥${abs}` : `¥${abs}`;
}

export function todayISOForMonth(year: number, month: number): string {
  const now = new Date();
  const isSameMonth = now.getFullYear() === year && now.getMonth() === month;
  const day = isSameMonth ? now.getDate() : 1;
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function makeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
