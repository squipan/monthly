import { Plus, SlidersHorizontal, Utensils } from 'lucide-react';
import { formatYen } from '../constants';
import { STRINGS, type Lang } from '../lib/i18n';
import type { DiningEntry, DiningMonthAction, DiningMonthMeta } from '../types';

interface Props {
  year: number;
  month: number;
  lang: Lang;
  monthlyBudget: number;
  entries: DiningEntry[];
  metaList: DiningMonthMeta[];
  onSelectMonth: (month: number) => void;
  onAddDining: () => void;
  onEditDining: (entry: DiningEntry) => void;
  onSetMonthAction: (year: number, month: number, action: DiningMonthAction) => void;
  onOpenSettings: () => void;
}

interface MonthCalc {
  spent: number;
  carriedIn: number;
  available: number;
  remaining: number; // available - spent
  action: DiningMonthAction;
}

export function DiningTab({
  year,
  month,
  lang,
  monthlyBudget,
  entries,
  metaList,
  onSelectMonth,
  onAddDining,
  onEditDining,
  onSetMonthAction,
  onOpenSettings,
}: Props) {
  const t = STRINGS[lang];

  const metaByKey = new Map<string, DiningMonthAction>();
  for (const m of metaList) {
    metaByKey.set(`${m.year}-${m.month}`, m.action);
  }

  const spentByKey = new Map<string, number>();
  for (const e of entries) {
    const key = `${e.year}-${e.month}`;
    spentByKey.set(key, (spentByKey.get(key) || 0) + e.amount);
  }

  // Carry-over chain: include prior-year December if marked 'carry'
  const prevYearDecKey = `${year - 1}-11`;
  let prevCarry = 0;
  if (metaByKey.get(prevYearDecKey) === 'carry') {
    const prevDecSpent = spentByKey.get(prevYearDecKey) || 0;
    const prevDecLeft = monthlyBudget - prevDecSpent;
    if (prevDecLeft > 0) prevCarry = prevDecLeft;
  }

  const calcs: MonthCalc[] = [];
  for (let m = 0; m < 12; m++) {
    const key = `${year}-${m}`;
    const spent = spentByKey.get(key) || 0;
    const carriedIn = prevCarry;
    const available = monthlyBudget + carriedIn;
    const remaining = available - spent;
    const action: DiningMonthAction = metaByKey.get(key) || 'cashout';
    calcs.push({ spent, carriedIn, available, remaining, action });
    prevCarry = action === 'carry' && remaining > 0 ? remaining : 0;
  }

  const cur = calcs[month];
  const pct =
    cur.available > 0 ? Math.min(100, Math.round((cur.spent / cur.available) * 100)) : 100;
  const isOver = cur.remaining < 0;
  const isNear = !isOver && cur.available > 0 && cur.spent / cur.available >= 0.8;

  const barColor = isOver ? '#C26759' : isNear ? '#C28A2E' : '#4F7E71';
  const heroBg = isOver
    ? 'from-[#FFFFFF] via-[#FDF6F5] to-[#FBF0ED]'
    : isNear
      ? 'from-[#FFFFFF] via-[#FDFBF5] to-[#FDF5E4]'
      : 'from-[#FFFFFF] via-[#FBFDFB] to-[#F3F7F5]';

  const prevMonthLabel = month === 0 ? `${year - 1} ${t.months[11]}` : t.months[month - 1];
  const nextMonthLabel = month === 11 ? `${year + 1} ${t.months[0]}` : t.months[month + 1];

  const monthEntries = entries
    .filter((e) => e.year === year && e.month === month)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Month Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {t.months.map((label, idx) => {
          const active = idx === month;
          const mc = calcs[idx];
          const hasData = mc.spent > 0;
          const over = mc.remaining < 0;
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
              {!active && (hasData || over) && (
                <span
                  className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                    over ? 'bg-[#C26759]' : 'bg-sage'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Budget Hero Card */}
      <div
        className={`rounded-[28px] kakeibo-hero border border-line bg-gradient-to-br ${heroBg} p-5 sm:p-6 space-y-4`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-ink-soft flex flex-wrap items-center gap-1.5">
              <span>{lang === 'ja' ? `${year}年 ${t.months[month]}` : `${t.months[month]} ${year}`}</span>
              <span>·</span>
              <span>{isOver ? t.diningOverLabel : t.diningLeftLabel}</span>
            </div>
            <div
              className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums mt-1 ${
                isOver ? 'text-[#B95D68]' : 'text-ink'
              }`}
            >
              {formatYen(Math.abs(cur.remaining))}
            </div>
            {cur.carriedIn > 0 && (
              <span className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sage-soft text-sage">
                {t.diningCarriedChip(formatYen(cur.carriedIn), prevMonthLabel)}
              </span>
            )}
          </div>
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isOver
                ? 'bg-rose-soft text-rose'
                : isNear
                  ? 'bg-honey-soft text-honey'
                  : 'bg-sage-soft text-sage'
            }`}
          >
            <Utensils className="w-5 h-5" strokeWidth={1.85} />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-cream-deep overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: barColor }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-ink-soft tabular-nums">
            <span>
              {t.diningSpentLabel}: <strong className="text-ink">{formatYen(cur.spent)}</strong>
            </span>
            <span>
              {t.diningBudgetLabel}: <strong className="text-ink">{formatYen(cur.available)}</strong>
            </span>
          </div>
        </div>

        {/* Carry Over / Cash Out Control (when leftover > 0) */}
        {cur.remaining > 0 && (
          <div className="rounded-2xl bg-paper/80 border border-line/80 p-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink tabular-nums">
                {t.diningLeftoverTitle(formatYen(cur.remaining))}
              </div>
              <div className="text-[11px] text-ink-muted">
                {cur.action === 'carry'
                  ? t.diningCarryHint(nextMonthLabel)
                  : t.diningCashOutHint(nextMonthLabel)}
              </div>
            </div>
            <div className="inline-flex items-center rounded-full bg-cream-deep p-0.5 border border-line text-[11px] font-semibold shrink-0">
              <button
                type="button"
                onClick={() => onSetMonthAction(year, month, 'carry')}
                className={`px-2.5 py-1.5 rounded-full transition cursor-pointer ${
                  cur.action === 'carry'
                    ? 'bg-sage text-white shadow-sm'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {t.diningCarryOver}
              </button>
              <button
                type="button"
                onClick={() => onSetMonthAction(year, month, 'cashout')}
                className={`px-2.5 py-1.5 rounded-full transition cursor-pointer ${
                  cur.action === 'cashout'
                    ? 'bg-paper text-ink shadow-sm'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                {t.diningCashOut}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t.diningEntriesCount(monthEntries.length)}
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft text-xs font-medium hover:text-ink hover:border-line-strong transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            {t.diningEditBudget}
          </button>
          <button
            type="button"
            onClick={onAddDining}
            className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addDining}
          </button>
        </div>
      </div>

      {/* Eating Out Entries */}
      {monthEntries.length === 0 ? (
        <div className="rounded-[28px] bg-paper/70 border border-dashed border-line-strong p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-peach-soft text-peach flex items-center justify-center">
            <Utensils className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              {t.emptyDiningTitle(t.months[month], year)}
            </p>
            <p className="text-xs text-ink-soft max-w-xs mx-auto">{t.emptyDiningBody}</p>
          </div>
          <button
            type="button"
            onClick={onAddDining}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addFirstDining}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {monthEntries.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onEditDining(item)}
              className="w-full text-left kakeibo-card rounded-[22px] p-3.5 flex items-center gap-3 hover:border-line-strong active:scale-[0.99] transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-peach-soft text-peach flex items-center justify-center shrink-0">
                <Utensils className="w-[18px] h-[18px]" strokeWidth={1.85} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-ink truncate">
                  {item.note || t.diningNoteFallback}
                </div>
                <div className="text-xs text-ink-soft tabular-nums mt-0.5">{item.date}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-bold tabular-nums text-ink">
                  {formatYen(item.amount)}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
