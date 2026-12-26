import { ArrowRight, Check, Info, Plus, Sparkles } from 'lucide-react';
import { formatYen, PARTY_META } from '../constants';
import { computePairNet, getDebtViewForYear } from '../lib/finance';
import type { Debt, HouseholdSettings, PartyId } from '../types';

interface Props {
  year: number;
  debts: Debt[];
  settings: HouseholdSettings;
  onAddDebt: (defaultFrom?: PartyId, defaultTo?: PartyId) => void;
  onEditDebt: (debt: Debt) => void;
  onToggleSettle: (debt: Debt) => void;
}

export function DebtsTab({
  year,
  debts,
  settings,
  onAddDebt,
  onEditDebt,
  onToggleSettle,
}: Props) {
  const { carriedUnpaid, carriedSettledHere, own, activeUpToYear } =
    getDebtViewForYear(debts, year);

  const pairs: Array<{ a: PartyId; b: PartyId }> = [
    { a: 'wallet', b: 'd' },
    { a: 'wallet', b: 's' },
    { a: 'd', b: 's' },
  ];

  const displayDebts = [...carriedUnpaid, ...own, ...carriedSettledHere];

  return (
    <div className="animate-fade-up space-y-5">
      {/* Carry-over Notice */}
      {carriedUnpaid.length > 0 && (
        <div className="rounded-2xl bg-honey-soft border border-[#F0DFB8] px-4 py-3 flex items-start gap-2.5 text-xs text-ink">
          <Info className="w-4 h-4 text-honey shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>
              {carriedUnpaid.length} unpaid debt{carriedUnpaid.length > 1 ? 's' : ''}
            </strong>{' '}
            carried over from previous year(s). Mark them settled anytime once paid back.
          </p>
        </div>
      )}

      {/* 3-Pair Net Balance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {pairs.map(({ a, b }) => {
          const net = computePairNet(activeUpToYear, a, b);
          const from = net >= 0 ? a : b;
          const to = net >= 0 ? b : a;
          const abs = Math.abs(net);
          const fromMeta = PARTY_META[from];
          const toMeta = PARTY_META[to];

          return (
            <button
              key={`${a}-${b}`}
              type="button"
              onClick={() => onAddDebt(from, to)}
              className="text-left kakeibo-card rounded-[24px] p-4 space-y-2 hover:border-line-strong transition cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft">
                <span style={{ color: abs === 0 ? undefined : fromMeta.color }}>
                  {settings.names[from]}
                </span>
                <ArrowRight className="w-3 h-3 text-ink-muted" />
                <span style={{ color: abs === 0 ? undefined : toMeta.color }}>
                  {settings.names[to]}
                </span>
              </div>
              <div
                className={`text-xl font-bold tabular-nums tracking-tight ${
                  abs === 0 ? 'text-sage' : 'text-ink'
                }`}
              >
                {abs === 0 ? '¥0' : formatYen(abs)}
              </div>
              <div className="text-[11px] text-ink-muted">
                {abs === 0
                  ? 'All clear'
                  : `${settings.names[from]} owes ${settings.names[to]}`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Section Header */}
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Debt Ledger ({displayDebts.length})
        </h3>
        <button
          type="button"
          onClick={() => onAddDebt()}
          className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-95 transition cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Debt
        </button>
      </div>

      {/* Debt List */}
      {displayDebts.length === 0 ? (
        <div className="rounded-[28px] bg-paper/70 border border-dashed border-line-strong p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-sage-soft text-sage flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-ink">
              Completely clear in {year}
            </p>
            <p className="text-xs text-ink-soft max-w-xs mx-auto">
              Zero unpaid debts between {settings.names.d}, {settings.names.s}, and {settings.names.wallet}. Any unpaid debts carry over to {year + 1}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddDebt()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Debt
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayDebts.map((debt) => {
            const isCarried = debt.year < year;
            const fromMeta = PARTY_META[debt.from];
            return (
              <div
                key={debt.id}
                className={`kakeibo-card rounded-[22px] p-3.5 flex items-center gap-3 transition ${
                  debt.settled ? 'opacity-60 bg-cream/60' : ''
                }`}
              >
                {/* Settle Toggle Circle */}
                <button
                  type="button"
                  onClick={() => onToggleSettle(debt)}
                  aria-label={debt.settled ? 'Mark unpaid' : 'Mark settled'}
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
                    debt.settled
                      ? 'bg-sage border-sage text-white'
                      : 'border-line-strong hover:border-sage bg-paper'
                  }`}
                >
                  {debt.settled && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                </button>

                {/* Debt details */}
                <button
                  type="button"
                  onClick={() => onEditDebt(debt)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-sm font-semibold inline-flex items-center gap-1 ${
                        debt.settled ? 'line-through text-ink-soft' : 'text-ink'
                      }`}
                    >
                      <span style={debt.settled ? undefined : { color: fromMeta.color }}>
                        {settings.names[debt.from]}
                      </span>
                      <ArrowRight className="w-3 h-3 text-ink-muted" />
                      <span>{settings.names[debt.to]}</span>
                    </span>

                    {isCarried && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-honey-soft text-honey">
                        From {debt.year}
                      </span>
                    )}
                    {debt.sourceExpenseId && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-iris-soft text-iris">
                        Auto bill
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-soft truncate mt-0.5">
                    {debt.note || 'Shared balance'} · {debt.date}
                  </div>
                </button>

                {/* Amount */}
                <div className="text-right shrink-0">
                  <div
                    className={`text-sm font-bold tabular-nums ${
                      debt.settled ? 'line-through text-ink-soft' : 'text-ink'
                    }`}
                  >
                    {formatYen(debt.amount)}
                  </div>
                  <div className="text-[10px] font-medium text-ink-muted mt-0.5">
                    {debt.settled ? 'Settled' : 'Unpaid'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
