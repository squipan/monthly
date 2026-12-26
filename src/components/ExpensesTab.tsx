import { Copy, Plus, Sparkles } from 'lucide-react';
import { formatYen, PARTY_META } from '../constants';
import {
  getCategoryChipLabel,
  getCategoryLabel,
  getPartyLabel,
  STRINGS,
  type Lang,
} from '../lib/i18n';
import type { Category, Expense, HouseholdSettings } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  year: number;
  month: number;
  lang: Lang;
  expenses: Expense[];
  categories: Category[];
  settings: HouseholdSettings;
  onSelectMonth: (month: number) => void;
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onCopyPreviousMonth: () => void;
}

export function ExpensesTab({
  year,
  month,
  lang,
  expenses,
  categories,
  settings,
  onSelectMonth,
  onAddExpense,
  onEditExpense,
  onCopyPreviousMonth,
}: Props) {
  const t = STRINGS[lang];
  const monthExpenses = expenses
    .filter((e) => e.year === year && e.month === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  const monthTotal = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const yearTotal = expenses
    .filter((e) => e.year === year)
    .reduce((sum, e) => sum + e.amount, 0);

  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const hasPrevRecurring = expenses.some(
    (e) =>
      e.year === prevYear &&
      e.month === prevMonth &&
      categories.find((c) => c.id === e.categoryId)?.recurring,
  );

  const getCategory = (id: string): Category =>
    categories.find((c) => c.id === id) || categories[0];

  // Category totals for pastel distribution bar
  const totalsByCat = new Map<string, number>();
  for (const e of monthExpenses) {
    totalsByCat.set(e.categoryId, (totalsByCat.get(e.categoryId) || 0) + e.amount);
  }
  const breakdown = [...totalsByCat.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id, total]) => ({ cat: getCategory(id), total }));

  // Indicator dots for months with recorded entries
  const activeMonths = new Set(
    expenses.filter((e) => e.year === year).map((e) => e.month),
  );

  return (
    <div className="animate-fade-up space-y-5">
      {/* Month Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {t.months.map((label, idx) => {
          const active = idx === month;
          const hasData = activeMonths.has(idx);
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelectMonth(idx)}
              className={`relative shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-ink text-white shadow-sm'
                  : 'bg-paper border border-line text-ink-soft hover:text-ink hover:border-line-strong'
              }`}
            >
              {label}
              {hasData && !active && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-sage" />
              )}
            </button>
          );
        })}
      </div>

      {/* Warm Hero Summary Card */}
      <div className="rounded-[28px] kakeibo-hero border border-line bg-gradient-to-br from-[#FFFFFF] via-[#FBFDFB] to-[#F3F7F5] p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-ink-soft flex items-center gap-1.5">
              <span>{lang === 'ja' ? `${year}年 ${t.months[month]}` : `${t.months[month]} ${year}`}</span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-ink mt-1">
              {formatYen(monthTotal)}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] font-medium text-ink-muted">{t.yearTotal(year)}</div>
            <div className="text-sm font-semibold tabular-nums text-ink-soft mt-0.5">
              {formatYen(yearTotal)}
            </div>
          </div>
        </div>

        {/* Soft Category Breakdown Bar */}
        {breakdown.length > 0 ? (
          <div className="space-y-2.5">
            <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-cream-deep gap-0.5 p-0.5">
              {breakdown.map(({ cat, total }) => (
                <div
                  key={cat.id}
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(4, Math.round((total / monthTotal) * 100))}%`,
                    backgroundColor: cat.color,
                  }}
                  title={`${getCategoryLabel(cat, lang)}: ${formatYen(total)}`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1.5">
              {breakdown.slice(0, 5).map(({ cat, total }) => (
                <span
                  key={cat.id}
                  className="inline-flex items-center gap-1.5 text-xs text-ink-soft"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{getCategoryChipLabel(cat, lang)}</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatYen(total)}
                  </span>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-ink-muted bg-cream/80 rounded-2xl px-3.5 py-2.5 border border-line/70">
            <Sparkles className="w-3.5 h-3.5 text-sage shrink-0" />
            <span>{t.freshPage(t.months[month])}</span>
          </div>
        )}
      </div>

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t.expensesCount(monthExpenses.length)}
        </h3>
        <div className="flex items-center gap-2">
          {hasPrevRecurring && (
            <button
              type="button"
              onClick={onCopyPreviousMonth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-deep text-ink-soft text-xs font-medium hover:text-ink transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {t.copyBills(t.months[prevMonth])}
            </button>
          )}
          <button
            type="button"
            onClick={onAddExpense}
            className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addExpense}
          </button>
        </div>
      </div>

      {/* Expense List */}
      {monthExpenses.length === 0 ? (
        <div className="rounded-[28px] bg-paper/70 border border-dashed border-line-strong p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-sage-soft text-sage flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              {t.emptyExpensesTitle(t.months[month], year)}
            </p>
            <p className="text-xs text-ink-soft max-w-xs mx-auto">{t.emptyExpensesBody}</p>
          </div>
          <button
            type="button"
            onClick={onAddExpense}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addFirstExpense}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {monthExpenses.map((item) => {
            const cat = getCategory(item.categoryId);
            const payerMeta = PARTY_META[item.paidBy];
            const showDebtTag = item.paidBy !== 'wallet' && item.isNecessary;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEditExpense(item)}
                className="w-full text-left kakeibo-card rounded-[22px] p-3.5 flex items-center gap-3 hover:border-line-strong active:scale-[0.99] transition cursor-pointer"
              >
                <CategoryIcon category={cat} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-ink truncate">
                      {getCategoryLabel(cat, lang)}
                    </span>
                    {showDebtTag && (
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: payerMeta.bg,
                          color: payerMeta.color,
                        }}
                      >
                        {t.walletDebtBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-soft truncate mt-0.5">
                    {item.note || (lang === 'en' ? cat.jp : cat.name) || t.sharedExpenseFallback} · {getPartyLabel(item.paidBy, settings.names, lang)}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold tabular-nums text-ink">
                    {formatYen(item.amount)}
                  </div>
                  <div className="text-[11px] tabular-nums text-ink-muted mt-0.5">
                    {item.date.slice(5)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
