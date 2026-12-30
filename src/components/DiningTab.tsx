import { useState } from 'react';
import { Plus, SlidersHorizontal, Utensils } from 'lucide-react';
import { formatYen, PARTY_META } from '../constants';
import { STRINGS, type Lang } from '../lib/i18n';
import type {
  DiningEntry,
  DiningMonthAction,
  DiningMonthMeta,
  HouseholdSettings,
  PersonId,
} from '../types';
import { PartyPill } from './PartyPill';

interface Props {
  year: number;
  month: number;
  lang: Lang;
  settings: HouseholdSettings;
  entries: DiningEntry[];
  metaList: DiningMonthMeta[];
  onSelectMonth: (month: number) => void;
  onAddDining: (defaultWho?: PersonId) => void;
  onEditDining: (entry: DiningEntry) => void;
  onSetMonthAction: (
    year: number,
    month: number,
    who: PersonId,
    action: DiningMonthAction,
  ) => void;
  onOpenSettings: () => void;
}

interface MonthCalc {
  spent: number;
  carriedIn: number;
  available: number;
  remaining: number;
  action: DiningMonthAction;
}

export function DiningTab({
  year,
  month,
  lang,
  settings,
  entries,
  metaList,
  onSelectMonth,
  onAddDining,
  onEditDining,
  onSetMonthAction,
  onOpenSettings,
}: Props) {
  const t = STRINGS[lang];
  const [filter, setFilter] = useState<'all' | PersonId>('all');

  const metaByKey = new Map<string, DiningMonthAction>();
  for (const m of metaList) {
    metaByKey.set(`${m.year}-${m.month}-${m.who || 's'}`, m.action);
  }

  const spentByKey = new Map<string, number>();
  for (const e of entries) {
    const key = `${e.year}-${e.month}-${e.who || 's'}`;
    spentByKey.set(key, (spentByKey.get(key) || 0) + e.amount);
  }

  const computePersonYear = (who: PersonId): MonthCalc[] => {
    const base = settings.diningBudgets?.[who] ?? 7500;
    const prevYearDecKey = `${year - 1}-11-${who}`;
    let prevCarry = 0;
    if (metaByKey.get(prevYearDecKey) === 'carry') {
      const prevDecSpent = spentByKey.get(prevYearDecKey) || 0;
      const prevDecLeft = base - prevDecSpent;
      if (prevDecLeft > 0) prevCarry = prevDecLeft;
    }

    const out: MonthCalc[] = [];
    for (let m = 0; m < 12; m++) {
      const key = `${year}-${m}-${who}`;
      const spent = spentByKey.get(key) || 0;
      const carriedIn = prevCarry;
      const available = base + carriedIn;
      const remaining = available - spent;
      const action: DiningMonthAction = metaByKey.get(key) || 'cashout';
      out.push({ spent, carriedIn, available, remaining, action });
      prevCarry = action === 'carry' && remaining > 0 ? remaining : 0;
    }
    return out;
  };

  const sCalcs = computePersonYear('s');
  const dCalcs = computePersonYear('d');

  const prevMonthLabel = month === 0 ? `${year - 1} ${t.months[11]}` : t.months[month - 1];
  const nextMonthLabel = month === 11 ? `${year + 1} ${t.months[0]}` : t.months[month + 1];

  const renderPersonCard = (who: PersonId, calc: MonthCalc) => {
    const isS = who === 's';
    const meta = PARTY_META[who];
    const pct =
      calc.available > 0 ? Math.min(100, Math.round((calc.spent / calc.available) * 100)) : 100;
    const isOver = calc.remaining < 0;
    const isNear = !isOver && calc.available > 0 && calc.spent / calc.available >= 0.8;

    const barColor = isOver ? '#B95D68' : isNear ? '#C28A2E' : meta.dot;
    const cardBg = isS
      ? 'bg-gradient-to-br from-[#FFFFFF] via-[#FFF9F6] to-[#FCEFE9]'
      : 'bg-gradient-to-br from-[#FFFFFF] via-[#F7FBF9] to-[#EBF3F0]';
    const borderColor = isS ? '#F0D5C8' : '#CFE1DB';

    return (
      <div
        key={who}
        className={`rounded-[26px] kakeibo-hero p-4 sm:p-5 space-y-3.5 ${cardBg}`}
        style={{ border: `1px solid ${borderColor}` }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <PartyPill party={who} label={settings.names[who]} size="sm" />
              <span className="text-xs font-medium text-ink-soft">
                {isOver ? t.diningOverLabel : t.diningLeftLabel}
              </span>
              {calc.carriedIn > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-paper/85 text-ink-soft border border-line">
                  {t.diningCarriedChip(formatYen(calc.carriedIn), prevMonthLabel)}
                </span>
              )}
            </div>
            <div
              className={`text-3xl font-bold tracking-tight tabular-nums mt-1.5 ${
                isOver ? 'text-[#B95D68]' : 'text-ink'
              }`}
            >
              {formatYen(Math.abs(calc.remaining))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddDining(who)}
            aria-label={`${t.addDining} (${settings.names[who]})`}
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 border transition active:scale-95 cursor-pointer bg-paper/90 hover:bg-paper"
            style={{ color: meta.color, borderColor }}
          >
            <Plus className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded-full bg-paper/80 border border-line/60 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: barColor }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-ink-soft tabular-nums">
            <span>
              {t.diningSpentLabel}: <strong className="text-ink">{formatYen(calc.spent)}</strong>
            </span>
            <span>
              {t.diningBudgetLabel}: <strong className="text-ink">{formatYen(calc.available)}</strong>
            </span>
          </div>
        </div>

        {/* Carry Over / Cash Out Control */}
        {calc.remaining > 0 && (
          <div className="rounded-2xl bg-paper/75 border border-line/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[11px] text-ink-soft tabular-nums">
              <strong className="text-ink">{t.diningLeftoverTitle(formatYen(calc.remaining))}</strong>{' '}
              · {calc.action === 'carry' ? t.diningCarryHint(nextMonthLabel) : t.diningCashOutHint(nextMonthLabel)}
            </div>
            <div className="inline-flex items-center rounded-full bg-cream-deep/90 p-0.5 border border-line text-[10px] font-semibold shrink-0">
              <button
                type="button"
                onClick={() => onSetMonthAction(year, month, who, 'carry')}
                className="px-2.5 py-1 rounded-full transition cursor-pointer"
                style={
                  calc.action === 'carry'
                    ? { backgroundColor: meta.color, color: '#FFFFFF' }
                    : { color: '#6E665C' }
                }
              >
                {t.diningCarryOver}
              </button>
              <button
                type="button"
                onClick={() => onSetMonthAction(year, month, who, 'cashout')}
                className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
                  calc.action === 'cashout'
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
    );
  };

  const monthEntries = entries
    .filter(
      (e) =>
        e.year === year &&
        e.month === month &&
        (filter === 'all' || (e.who || 's') === filter),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  return (
    <div className="animate-fade-up space-y-5">
      {/* Month Pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {t.months.map((label, idx) => {
          const active = idx === month;
          const sc = sCalcs[idx];
          const dc = dCalcs[idx];
          const hasData = sc.spent > 0 || dc.spent > 0;
          const over = sc.remaining < 0 || dc.remaining < 0;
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
                    over ? 'bg-[#B95D68]' : 'bg-sage'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Stacked Budget Cards: S (Top, Blush Peach) → D (Bottom, Sage Matcha) */}
      <div className="space-y-3">
        {renderPersonCard('s', sCalcs[month])}
        {renderPersonCard('d', dCalcs[month])}
      </div>

      {/* Section Header + All / S / D Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {t.diningEntriesCount(monthEntries.length)}
          </h3>
          <div className="inline-flex items-center rounded-full bg-cream-deep/90 p-0.5 border border-line text-[11px] font-semibold">
            {(['all', 's', 'd'] as const).map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                    active ? 'bg-paper text-ink shadow-sm' : 'text-ink-muted hover:text-ink-soft'
                  }`}
                >
                  {f === 'all' ? t.diningFilterAll : settings.names[f]}
                </button>
              );
            })}
          </div>
        </div>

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
            onClick={() => onAddDining(filter === 'all' ? 's' : filter)}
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
            onClick={() => onAddDining(filter === 'all' ? 's' : filter)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addFirstDining}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {monthEntries.map((item) => {
            const who: PersonId = item.who || 's';
            const meta = PARTY_META[who];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onEditDining(item)}
                className="w-full text-left kakeibo-card rounded-[22px] p-3.5 flex items-center gap-3 hover:border-line-strong active:scale-[0.99] transition cursor-pointer"
              >
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: meta.bg, color: meta.color }}
                >
                  <Utensils className="w-[18px] h-[18px]" strokeWidth={1.85} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-ink truncate">
                      {item.note || t.diningNoteFallback}
                    </span>
                    <PartyPill party={who} label={settings.names[who]} />
                  </div>
                  <div className="text-xs text-ink-soft tabular-nums mt-0.5">{item.date}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold tabular-nums text-ink">
                    {formatYen(item.amount)}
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
