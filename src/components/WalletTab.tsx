import { Plus, SlidersHorizontal, Wallet } from 'lucide-react';
import { formatYen, PARTY_META } from '../constants';
import { computeWalletSummary } from '../lib/finance';
import { getPartyLabel, STRINGS, type Lang } from '../lib/i18n';
import type { Contribution, Debt, Expense, HouseholdSettings } from '../types';
import { PartyPill } from './PartyPill';

interface Props {
  year: number;
  lang: Lang;
  contributions: Contribution[];
  expenses: Expense[];
  debts: Debt[];
  settings: HouseholdSettings;
  onAddContribution: () => void;
  onEditContribution: (item: Contribution) => void;
  onQuickFillBoth: () => void;
  onOpenSettings: () => void;
}

export function WalletTab({
  year,
  lang,
  contributions,
  expenses,
  debts,
  settings,
  onAddContribution,
  onEditContribution,
  onQuickFillBoth,
  onOpenSettings,
}: Props) {
  const t = STRINGS[lang];
  const walletName = getPartyLabel('wallet', settings.names, lang);
  const summary = computeWalletSummary(contributions, expenses, debts, year);
  const yearContribs = contributions
    .filter((c) => c.year === year)
    .sort((a, b) => b.month - a.month || b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  const dPct =
    summary.totalContributions > 0
      ? Math.round((summary.dTotal / summary.totalContributions) * 100)
      : 50;

  // Group contributions by month for clean card display
  const byMonth = new Map<number, Contribution[]>();
  for (const c of yearContribs) {
    const arr = byMonth.get(c.month) || [];
    arr.push(c);
    byMonth.set(c.month, arr);
  }
  const monthKeys = [...byMonth.keys()].sort((a, b) => b - a);

  const hasDefaults =
    settings.defaultDeposits.d > 0 || settings.defaultDeposits.s > 0;

  return (
    <div className="animate-fade-up space-y-5">
      {/* Shared Wallet Hero Card */}
      <div className="rounded-[28px] kakeibo-hero border border-line bg-gradient-to-br from-[#FFFFFF] via-[#F7F8FC] to-[#F3F7F5] p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-ink-soft">
              {t.walletBalanceTitle(walletName, year)}
            </div>
            <div
              className={`text-3xl sm:text-4xl font-bold tracking-tight tabular-nums mt-1 ${
                summary.balance < 0 ? 'text-rose' : 'text-ink'
              }`}
            >
              {formatYen(summary.balance)}
            </div>
            {summary.cumulativeBalance !== summary.balance && (
              <div className="text-[11px] text-ink-muted mt-1 tabular-nums">
                {t.cumulativeThrough(year, formatYen(summary.cumulativeBalance))}
              </div>
            )}
          </div>
          <div className="w-11 h-11 rounded-2xl bg-iris-soft text-iris flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" strokeWidth={1.85} />
          </div>
        </div>

        {/* Clean 3-stat Breakdown */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="rounded-2xl bg-paper/80 border border-line/80 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {t.statDeposits}
            </div>
            <div className="text-xs sm:text-sm font-bold tabular-nums text-ink mt-0.5">
              {formatYen(summary.totalContributions)}
            </div>
          </div>
          <div className="rounded-2xl bg-paper/80 border border-line/80 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {t.statWalletBills}
            </div>
            <div className="text-xs sm:text-sm font-bold tabular-nums text-ink mt-0.5">
              {formatYen(summary.walletExpenses)}
            </div>
          </div>
          <div className="rounded-2xl bg-paper/80 border border-line/80 p-2.5">
            <div className="text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              {t.statSettled}
            </div>
            <div className="text-xs sm:text-sm font-bold tabular-nums text-ink mt-0.5">
              {formatYen(summary.settledInFromPeople - summary.settledOutToPeople)}
            </div>
          </div>
        </div>

        {/* D / S Split Meter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span style={{ color: PARTY_META.d.color }}>
              {settings.names.d}{' '}
              <strong className="tabular-nums">{formatYen(summary.dTotal)}</strong>
              <span className="opacity-70 ml-1">({dPct}%)</span>
            </span>
            <span style={{ color: PARTY_META.s.color }}>
              {settings.names.s}{' '}
              <strong className="tabular-nums">{formatYen(summary.sTotal)}</strong>
              <span className="opacity-70 ml-1">({100 - dPct}%)</span>
            </span>
          </div>
          <div className="flex h-2.5 w-full rounded-full overflow-hidden bg-cream-deep gap-0.5 p-0.5">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${dPct}%`,
                backgroundColor: PARTY_META.d.dot,
              }}
            />
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${100 - dPct}%`,
                backgroundColor: PARTY_META.s.dot,
              }}
            />
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {t.contributionsCount(yearContribs.length)}
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-paper border border-line text-ink-soft text-xs font-medium hover:text-ink hover:border-line-strong transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            {t.editUsual}
          </button>
          {hasDefaults && (
            <button
              type="button"
              onClick={onQuickFillBoth}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-deep text-ink-soft text-xs font-medium hover:text-ink transition cursor-pointer"
            >
              {t.quickPairDeposit}
            </button>
          )}
          <button
            type="button"
            onClick={onAddContribution}
            className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addDeposit}
          </button>
        </div>
      </div>

      {/* Monthly Deposit Groups */}
      {monthKeys.length === 0 ? (
        <div className="rounded-[28px] bg-paper/70 border border-dashed border-line-strong p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-iris-soft text-iris flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">{t.emptyWalletTitle(year)}</p>
            <p className="text-xs text-ink-soft max-w-xs mx-auto">
              {t.emptyWalletBody(settings.names.d, settings.names.s)}
            </p>
          </div>
          <button
            type="button"
            onClick={onAddContribution}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addFirstDeposit}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {monthKeys.map((m) => {
            const list = byMonth.get(m) || [];
            const mTotal = list.reduce((s, c) => s + c.amount, 0);
            return (
              <div
                key={m}
                className="kakeibo-card rounded-[24px] overflow-hidden"
              >
                <div className="px-4 py-2.5 bg-cream/60 border-b border-line flex items-center justify-between">
                  <div className="text-xs font-semibold text-ink">
                    {lang === 'ja' ? `${year}年 ${t.months[m]}` : `${t.months[m]} ${year}`}
                  </div>
                  <div className="text-xs font-bold tabular-nums text-ink">
                    {formatYen(mTotal)}
                  </div>
                </div>
                <div className="divide-y divide-line/70">
                  {list.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onEditContribution(c)}
                      className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-cream/50 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PartyPill party={c.who} label={settings.names[c.who]} />
                        <span className="text-xs text-ink-soft truncate">
                          {c.note || t.monthlyDepositDefault}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold tabular-nums text-ink">
                          {formatYen(c.amount)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
