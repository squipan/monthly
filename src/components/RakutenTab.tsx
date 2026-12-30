import { Banknote, CreditCard, Landmark, Plus } from 'lucide-react';
import { formatYen, MONTHS_JP } from '../constants';
import { STRINGS, type Lang } from '../lib/i18n';
import type { Balances, RakutenEntry } from '../types';

interface Props {
  year: number;
  lang: Lang;
  balances: Balances;
  entries: RakutenEntry[];
  onEditBalance: (account: 'rakutenBank' | 'cash') => void;
  onEditMonth: (month: number, existing?: RakutenEntry) => void;
}

export function RakutenTab({
  year,
  lang,
  balances,
  entries,
  onEditBalance,
  onEditMonth,
}: Props) {
  const t = STRINGS[lang];
  const combined = (balances.rakutenBank || 0) + (balances.cash || 0);

  const byMonth = new Map<number, RakutenEntry>();
  for (const e of entries) {
    if (e.year === year) byMonth.set(e.month, e);
  }

  const logged = [...byMonth.values()].filter((e) => e.amount > 0);
  const yearTotal = logged.reduce((sum, e) => sum + e.amount, 0);
  const avg = logged.length > 0 ? Math.round(yearTotal / logged.length) : 0;
  const maxAmount = Math.max(1, ...logged.map((e) => e.amount));

  return (
    <div className="animate-fade-up space-y-5">
      {/* Standalone Current Balances (Rakuten Bank + Cash) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {t.balancesTitle}
          </h3>
          <span className="text-[11px] font-medium text-ink-soft tabular-nums">
            {t.combinedTotal}: <strong className="text-ink">{formatYen(combined)}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onEditBalance('rakutenBank')}
            className="text-left kakeibo-card rounded-[24px] p-4 hover:border-line-strong active:scale-[0.99] transition cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-ink-soft truncate">
                {t.rakutenBankLabel}
              </span>
              <div className="w-7 h-7 rounded-xl bg-[#FBF0ED] text-[#C26759] flex items-center justify-center shrink-0">
                <Landmark className="w-3.5 h-3.5" strokeWidth={2} />
              </div>
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums tracking-tight text-ink">
              {formatYen(balances.rakutenBank || 0)}
            </div>
            <div className="text-[10px] text-ink-muted">{t.tapToUpdate}</div>
          </button>

          <button
            type="button"
            onClick={() => onEditBalance('cash')}
            className="text-left kakeibo-card rounded-[24px] p-4 hover:border-line-strong active:scale-[0.99] transition cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-ink-soft truncate">
                {t.cashLabel}
              </span>
              <div className="w-7 h-7 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                <Banknote className="w-3.5 h-3.5" strokeWidth={2} />
              </div>
            </div>
            <div className="text-lg sm:text-xl font-bold tabular-nums tracking-tight text-ink">
              {formatYen(balances.cash || 0)}
            </div>
            <div className="text-[10px] text-ink-muted">{t.tapToUpdate}</div>
          </button>
        </div>
      </div>

      {/* Warm Rakuten Hero Card */}
      <div className="rounded-[28px] kakeibo-hero border border-line bg-gradient-to-br from-[#FFFFFF] via-[#FDF7F5] to-[#FBF0ED] p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-ink-soft">
              {t.rakutenHeroTitle(year)}
            </div>
            <div className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-ink mt-1">
              {formatYen(yearTotal)}
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-[#FBF0ED] text-[#C26759] border border-[#F0D5C8] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" strokeWidth={1.85} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-2xl bg-paper/85 border border-line/80 p-3">
            <div className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {t.rakutenAverage}
            </div>
            <div className="text-sm sm:text-base font-bold tabular-nums text-ink mt-0.5">
              {formatYen(avg)}
            </div>
          </div>
          <div className="rounded-2xl bg-paper/85 border border-line/80 p-3">
            <div className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {t.rakutenLoggedMonths}
            </div>
            <div className="text-sm sm:text-base font-bold tabular-nums text-ink mt-0.5">
              {t.rakutenMonthsUnit(logged.length)}
            </div>
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t.rakutenListTitle}
        </h3>
        <span className="text-[11px] text-ink-muted">{t.rakutenHint}</span>
      </div>

      {/* Jan–Dec Monthly List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {Array.from({ length: 12 }, (_, m) => {
          const entry = byMonth.get(m);
          const hasValue = Boolean(entry && entry.amount > 0);
          const barWidth = hasValue
            ? Math.max(6, Math.round(((entry?.amount || 0) / maxAmount) * 100))
            : 0;

          return (
            <button
              key={m}
              type="button"
              onClick={() => onEditMonth(m, entry)}
              className="w-full text-left kakeibo-card rounded-[22px] p-3.5 hover:border-line-strong active:scale-[0.99] transition cursor-pointer space-y-2"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 text-xs font-bold tabular-nums ${
                      hasValue
                        ? 'bg-[#FBF0ED] text-[#C26759]'
                        : 'bg-cream-deep/80 text-ink-muted'
                    }`}
                  >
                    {lang === 'ja' ? MONTHS_JP[m] : t.months[m]}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink">
                      {lang === 'ja' ? `${year}年 ${MONTHS_JP[m]}` : `${t.monthsFull[m]}`}
                    </div>
                    <div className="text-xs text-ink-soft truncate mt-0.5">
                      {entry?.note || (hasValue ? 'Rakuten Card' : t.rakutenEmptyRow)}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {hasValue ? (
                    <div className="text-sm font-bold tabular-nums text-ink">
                      {formatYen(entry!.amount)}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted px-2 py-1 rounded-full bg-cream-deep/70">
                      <Plus className="w-3 h-3" />
                      ¥
                    </span>
                  )}
                </div>
              </div>

              {hasValue && (
                <div className="h-1.5 w-full rounded-full bg-cream-deep overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#CF7F72] transition-all duration-300"
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
