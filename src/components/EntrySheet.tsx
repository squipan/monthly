import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowLeftRight, ArrowRight, CheckCircle2, Trash2, X } from 'lucide-react';
import {
  DEBT_DIRECTIONS,
  formatYen,
  PARTY_META,
  RAKUTEN_MIN_BALANCE,
  todayISOForMonth,
} from '../constants';
import {
  getCategoryChipLabel,
  getPartyLabel,
  STRINGS,
  type Lang,
} from '../lib/i18n';
import type {
  Balances,
  BalanceTx,
  Category,
  Contribution,
  Debt,
  DiningEntry,
  Expense,
  HouseholdSettings,
  PartyId,
  PersonId,
  RakutenEntry,
  SheetMode,
} from '../types';
import { CategoryIcon } from './CategoryIcon';

interface Props {
  mode: SheetMode | null;
  year: number;
  month: number;
  lang: Lang;
  categories: Category[];
  settings: HouseholdSettings;
  balances: Balances;
  onClose: () => void;
  onSaveExpense: (
    data: Omit<Expense, 'id' | 'linkedDebtId' | 'createdAt' | 'createdBy'>,
    existing?: Expense,
  ) => Promise<void>;
  onDeleteExpense: (expense: Expense) => void;
  onSaveContribution: (
    data: Omit<Contribution, 'id' | 'createdAt' | 'createdBy'>,
    existing?: Contribution,
  ) => Promise<void>;
  onSaveBulkContributions: (
    targetYear: number,
    months: number[],
    who: PersonId,
    totalAmount: number,
    note: string,
  ) => Promise<void>;
  onDeleteContribution: (contrib: Contribution) => void;
  onSaveDebt: (
    data: Omit<Debt, 'id' | 'settled' | 'settledAt' | 'settledYear' | 'sourceExpenseId' | 'createdAt' | 'createdBy'>,
    existing?: Debt,
  ) => Promise<void>;
  onDeleteDebt: (debt: Debt) => void;
  onSaveRakuten: (
    year: number,
    month: number,
    amount: number,
    note: string,
    previousAmount: number,
  ) => Promise<void>;
  onDeleteRakuten: (entry: RakutenEntry) => void;
  onSaveDining: (
    data: Omit<DiningEntry, 'id' | 'createdAt' | 'createdBy'>,
    existing?: DiningEntry,
  ) => Promise<void>;
  onDeleteDining: (entry: DiningEntry) => void;
  onSaveBalance: (account: 'rakutenBank' | 'cash', amount: number) => Promise<void>;
  onSaveBalanceTx: (
    tx: Omit<BalanceTx, 'id' | 'createdAt' | 'createdBy'>,
  ) => Promise<void>;
}

export function EntrySheet({
  mode,
  year,
  month,
  lang,
  categories,
  settings,
  balances,
  onClose,
  onSaveExpense,
  onDeleteExpense,
  onSaveContribution,
  onSaveBulkContributions,
  onDeleteContribution,
  onSaveDebt,
  onDeleteDebt,
  onSaveRakuten,
  onDeleteRakuten,
  onSaveDining,
  onDeleteDining,
  onSaveBalance,
  onSaveBalanceTx,
}: Props) {
  const t = STRINGS[lang];
  const [busy, setBusy] = useState(false);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const [vpStyle, setVpStyle] = useState<{ top: number; height: number } | null>(null);

  // Expense form state
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'groceries');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISOForMonth(year, month));
  const [note, setNote] = useState('');

  // Contribution form state
  const [who, setWho] = useState<PersonId>('d');
  const [selectedMonths, setSelectedMonths] = useState<number[]>([month]);
  const [amountTouched, setAmountTouched] = useState(false);

  // Debt form state (default: Wallet → S)
  const [from, setFrom] = useState<PartyId>('wallet');
  const [to, setTo] = useState<PartyId>('s');

  // Dining person state (default: S)
  const [diningWho, setDiningWho] = useState<PersonId>('s');

  // Balance transfer direction (default: Cash → Rakuten Bank)
  const [transferDir, setTransferDir] = useState<'cash-to-bank' | 'bank-to-cash'>(
    'cash-to-bank',
  );

  useEffect(() => {
    if (!mode) return;
    setBusy(false);

    if (mode.type === 'expense') {
      if (mode.item) {
        setCategoryId(mode.item.categoryId);
        setAmount(String(mode.item.amount));
        setDate(mode.item.date);
        setNote(mode.item.note);
      } else {
        const defCat = categories.find((c) => c.id === 'groceries') || categories[0];
        setCategoryId(defCat.id);
        setAmount('');
        setDate(todayISOForMonth(year, month));
        setNote('');
      }
    } else if (mode.type === 'contribution') {
      if (mode.item) {
        setWho(mode.item.who);
        setSelectedMonths([mode.item.month]);
        setAmount(String(mode.item.amount));
        setAmountTouched(true);
        setDate(mode.item.date);
        setNote(mode.item.note);
      } else {
        setWho('d');
        setSelectedMonths([month]);
        setAmount(settings.defaultDeposits.d > 0 ? String(settings.defaultDeposits.d) : '');
        setAmountTouched(false);
        setDate(todayISOForMonth(year, month));
        setNote(t.monthlyDepositDefault);
      }
    } else if (mode.type === 'debt') {
      if (mode.item) {
        setFrom(mode.item.from);
        setTo(mode.item.to);
        setAmount(String(mode.item.amount));
        setDate(mode.item.date);
        setNote(mode.item.note);
      } else {
        setFrom(mode.defaultFrom || 'wallet');
        setTo(mode.defaultTo || 's');
        setAmount('');
        setDate(todayISOForMonth(year, month));
        setNote('');
      }
    } else if (mode.type === 'rakuten') {
      setAmount(mode.item && mode.item.amount > 0 ? String(mode.item.amount) : '');
      setNote(mode.item?.note || '');
    } else if (mode.type === 'dining') {
      if (mode.item) {
        setDiningWho(mode.item.who || 's');
        setAmount(String(mode.item.amount));
        setDate(mode.item.date);
        setNote(mode.item.note);
      } else {
        setDiningWho(mode.defaultWho || 's');
        setAmount('');
        setDate(todayISOForMonth(year, month));
        setNote('');
      }
    } else if (mode.type === 'balance') {
      const val = balances[mode.account] || 0;
      setAmount(val > 0 ? String(val) : '0');
    } else if (mode.type === 'balanceTx') {
      setAmount('');
      setNote('');
      setTransferDir('cash-to-bank');
    }
  }, [mode, year, month, categories, settings.defaultDeposits, balances]);

  useEffect(() => {
    if (!mode) {
      setVpStyle(null);
      return;
    }

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (!vv) {
        setVpStyle(null);
        return;
      }
      setVpStyle({ top: vv.offsetTop, height: vv.height });
    };

    syncViewport();
    vv?.addEventListener('resize', syncViewport);
    vv?.addEventListener('scroll', syncViewport);

    // Only auto-focus on desktop mice/trackpads so iPhone doesn't jump open the keyboard
    const isDesktopPointer = window.matchMedia?.('(pointer: fine)').matches;
    if (isDesktopPointer && mode.type !== 'balance') {
      const id = window.setTimeout(() => amountInputRef.current?.focus(), 60);
      return () => {
        window.clearTimeout(id);
        vv?.removeEventListener('resize', syncViewport);
        vv?.removeEventListener('scroll', syncViewport);
      };
    }

    return () => {
      vv?.removeEventListener('resize', syncViewport);
      vv?.removeEventListener('scroll', syncViewport);
    };
  }, [mode]);

  if (!mode) return null;

  const parseDateParts = (iso: string) => {
    const [y, m] = iso.split('-').map((n) => parseInt(n, 10));
    return {
      year: Number.isFinite(y) ? y : year,
      month: Number.isFinite(m) ? Math.max(0, Math.min(11, m - 1)) : month,
    };
  };

  const handleSelectCategory = (cat: Category) => {
    setCategoryId(cat.id);
  };

  const handleSelectWho = (person: PersonId) => {
    setWho(person);
    if (mode.type === 'contribution' && !mode.item && !amountTouched) {
      const def = settings.defaultDeposits[person] || 0;
      setAmount(def > 0 ? String(def * selectedMonths.length) : '');
    }
  };

  const handleToggleMonth = (m: number) => {
    if (mode.type !== 'contribution') return;
    if (mode.item) {
      // Editing an existing deposit -> single month move
      setSelectedMonths([m]);
      return;
    }
    setSelectedMonths((prev) => {
      const exists = prev.includes(m);
      if (exists && prev.length === 1) return prev; // keep at least 1 month selected
      const next = exists ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b);
      if (!amountTouched) {
        const def = settings.defaultDeposits[who] || 0;
        if (def > 0) setAmount(String(def * next.length));
      }
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Math.round(parseFloat(amount));
    if (mode.type === 'balance') {
      if (!Number.isFinite(numericAmount) || numericAmount < 0) return;
    } else if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return;
    }

    setBusy(true);
    try {
      const parts = parseDateParts(date);
      if (mode.type === 'expense') {
        const selectedCat = categories.find((c) => c.id === categoryId);
        await onSaveExpense(
          {
            year: parts.year,
            month: parts.month,
            categoryId,
            amount: numericAmount,
            paidBy: 'wallet',
            isNecessary: selectedCat?.necessary ?? true,
            date,
            note,
          },
          mode.item,
        );
      } else if (mode.type === 'contribution') {
        if (mode.item) {
          const targetMonth = selectedMonths[0] ?? mode.item.month;
          await onSaveContribution(
            {
              year: mode.item.year,
              month: targetMonth,
              who,
              amount: numericAmount,
              date: `${mode.item.year}-${String(targetMonth + 1).padStart(2, '0')}-01`,
              note,
            },
            mode.item,
          );
        } else {
          await onSaveBulkContributions(year, selectedMonths, who, numericAmount, note);
        }
      } else if (mode.type === 'debt') {
        await onSaveDebt(
          {
            year: parts.year,
            from,
            to,
            amount: numericAmount,
            date,
            note,
          },
          mode.item,
        );
      } else if (mode.type === 'rakuten') {
        await onSaveRakuten(year, mode.month, numericAmount, note, mode.item?.amount ?? 0);
      } else if (mode.type === 'dining') {
        await onSaveDining(
          {
            year: parts.year,
            month: parts.month,
            who: diningWho,
            amount: numericAmount,
            date,
            note,
          },
          mode.item,
        );
      } else if (mode.type === 'balanceTx') {
        if (mode.txType === 'deposit') {
          await onSaveBalanceTx({
            type: 'deposit',
            to: 'rakutenBank',
            amount: numericAmount,
            note,
          });
        } else {
          await onSaveBalanceTx({
            type: 'transfer',
            from: transferDir === 'cash-to-bank' ? 'cash' : 'rakutenBank',
            to: transferDir === 'cash-to-bank' ? 'rakutenBank' : 'cash',
            amount: numericAmount,
            note,
          });
        }
      } else {
        await onSaveBalance(mode.account, numericAmount);
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const partyLabel = (id: PartyId) => getPartyLabel(id, settings.names, lang);

  const isEditing =
    mode.type === 'balance' || mode.type === 'balanceTx' ? false : Boolean(mode.item);
  const title =
    mode.type === 'expense'
      ? isEditing
        ? t.editExpense
        : t.addExpenseTitle(t.monthsFull[month])
      : mode.type === 'contribution'
        ? isEditing
          ? t.editDeposit
          : t.addDepositTitle
        : mode.type === 'rakuten'
          ? t.rakutenSheetTitle(t.monthsFull[mode.month], year)
          : mode.type === 'dining'
            ? isEditing
              ? t.editDining
              : t.addDiningTitle(t.monthsFull[month])
            : mode.type === 'balance'
              ? mode.account === 'rakutenBank'
                ? t.rakutenBankLabel
                : t.cashLabel
              : mode.type === 'balanceTx'
                ? mode.txType === 'deposit'
                  ? t.bankDepositTitle
                  : t.transferTitle
                : isEditing
                  ? t.editDebt
                  : t.addDebtTitle;

  return (
    <div
      style={vpStyle ? { top: `${vpStyle.top}px`, height: `${vpStyle.height}px` } : undefined}
      className="fixed inset-x-0 top-0 h-dvh z-50 flex items-center justify-center bg-ink/25 backdrop-blur-sm p-3 sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-md max-h-full overflow-y-auto rounded-[28px] sm:rounded-[32px] bg-paper border border-line shadow-2xl"
      >
        {/* Header */}
        <div className="sticky top-0 bg-paper/95 backdrop-blur-md px-5 pt-4 pb-3 flex items-center justify-between border-b border-line/70 z-10">
          <h2 className="text-base font-bold text-ink">{title}</h2>
          <div className="flex items-center gap-1.5">
            {isEditing && mode.type !== 'balance' && mode.type !== 'balanceTx' && mode.item && (
              <button
                type="button"
                aria-label="Delete entry"
                onClick={() => {
                  onClose();
                  if (mode.type === 'expense' && mode.item) onDeleteExpense(mode.item);
                  if (mode.type === 'contribution' && mode.item) onDeleteContribution(mode.item);
                  if (mode.type === 'debt' && mode.item) onDeleteDebt(mode.item);
                  if (mode.type === 'rakuten' && mode.item) onDeleteRakuten(mode.item);
                  if (mode.type === 'dining' && mode.item) onDeleteDining(mode.item);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-rose hover:bg-rose-soft transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full flex items-center justify-center text-ink-soft hover:bg-cream-deep transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Amount Hero Input */}
          <div className="rounded-3xl bg-cream border border-line px-4 py-3.5 text-center">
            <label className="text-[11px] font-semibold uppercase tracking-widest text-ink-muted">
              {t.amountJpy}
            </label>
            <div className="flex items-center justify-center gap-1 mt-1">
              <span className="text-2xl font-semibold text-ink-muted">¥</span>
              <input
                ref={amountInputRef}
                type="number"
                inputMode="numeric"
                required
                min={mode.type === 'balance' ? 0 : 1}
                step={1}
                placeholder="0"
                value={amount}
                onFocus={(e) => {
                  if (mode.type === 'balance') e.target.select();
                }}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setAmountTouched(true);
                }}
                className="w-44 bg-transparent text-center text-4xl font-bold tracking-tight tabular-nums text-ink focus:outline-none placeholder:text-line-strong"
              />
            </div>
          </div>

          {/* EXPENSE FIELDS */}
          {mode.type === 'expense' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-ink-soft">{t.category}</label>
              <div className="grid grid-cols-4 gap-2">
                {categories.map((cat) => {
                  const selected = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl border transition cursor-pointer ${
                        selected
                          ? 'bg-cream border-sage shadow-sm ring-1 ring-sage/30'
                          : 'bg-paper border-line hover:bg-cream/60'
                      }`}
                    >
                      <CategoryIcon category={cat} size="sm" />
                      <span className="text-[11px] font-medium text-ink leading-tight text-center line-clamp-1 w-full">
                        {getCategoryChipLabel(cat, lang)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* CONTRIBUTION FIELDS */}
          {mode.type === 'contribution' && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-ink-soft">{t.whoContributed}</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['d', 's'] as PersonId[]).map((p) => {
                    const selected = who === p;
                    const meta = PARTY_META[p];
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleSelectWho(p)}
                        className="py-3 px-3 rounded-2xl text-sm font-semibold border transition cursor-pointer flex flex-col items-center gap-0.5"
                        style={
                          selected
                            ? {
                                backgroundColor: meta.bg,
                                color: meta.color,
                                borderColor: meta.dot,
                              }
                            : {
                                backgroundColor: 'var(--color-paper)',
                                color: 'var(--color-ink-soft)',
                                borderColor: 'var(--color-line)',
                              }
                        }
                      >
                        <span>{partyLabel(p)}</span>
                        {settings.defaultDeposits[p] > 0 && (
                          <span className="text-[11px] opacity-75 tabular-nums font-normal">
                            {t.usuallyAmount(`¥${settings.defaultDeposits[p].toLocaleString('en-US')}`)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Month(s) Multi-select Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-ink-soft">
                    {mode.item ? t.forMonthLabel : t.forMonthsLabel} ({mode.item ? mode.item.year : year})
                  </label>
                  {!mode.item && (
                    <span className="text-[11px] text-ink-muted">{t.selectMonthsHint}</span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {t.months.map((label, idx) => {
                    const selected = selectedMonths.includes(idx);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleToggleMonth(idx)}
                        className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                          selected
                            ? 'bg-sage text-white border-sage shadow-sm'
                            : 'bg-paper text-ink-soft border-line hover:bg-cream'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Equal-Split Preview */}
                {(() => {
                  const total = Math.round(parseFloat(amount));
                  if (!Number.isFinite(total) || total <= 0 || selectedMonths.length === 0) {
                    return null;
                  }
                  const sorted = [...selectedMonths].sort((a, b) => a - b);
                  const labels = sorted.map((m) => t.months[m]).join(', ');
                  const base = Math.floor(total / sorted.length);
                  const rem = total - base * sorted.length;
                  const text =
                    sorted.length === 1
                      ? t.depositSinglePreview(formatYen(total), labels)
                      : rem === 0
                        ? t.depositSplitPreview(formatYen(base), sorted.length, labels)
                        : t.depositSplitRemainder(
                            formatYen(base + rem),
                            formatYen(base),
                            sorted.length,
                            labels,
                          );
                  return (
                    <div className="rounded-xl bg-sage-soft text-sage px-3 py-2 text-[11px] font-medium tabular-nums">
                      {text}
                    </div>
                  );
                })()}
              </div>
            </>
          )}

          {/* DEBT FIELDS */}
          {mode.type === 'debt' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-ink-soft">
                {t.whoOwesWhom}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DEBT_DIRECTIONS.map((dir) => {
                  const selected = from === dir.from && to === dir.to;
                  return (
                    <button
                      key={`${dir.from}-${dir.to}`}
                      type="button"
                      onClick={() => {
                        setFrom(dir.from);
                        setTo(dir.to);
                      }}
                      className={`py-2.5 px-2.5 rounded-2xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        selected
                          ? 'bg-iris-soft text-iris border-iris/50 shadow-sm'
                          : 'bg-paper text-ink-soft border-line hover:bg-cream'
                      }`}
                    >
                      <span>{partyLabel(dir.from)}</span>
                      <ArrowRight className="w-3 h-3 opacity-65 shrink-0" />
                      <span>{partyLabel(dir.to)}</span>
                    </button>
                  );
                })}
              </div>
              {mode.item?.sourceExpenseId && (
                <p className="text-[11px] text-ink-muted px-1">
                  {t.linkedExpenseHint}
                </p>
              )}
            </div>
          )}

          {/* DINING WHO TOGGLE (S left, D right) */}
          {mode.type === 'dining' && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-ink-soft">{t.diningWhoLabel}</label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['s', 'd'] as PersonId[]).map((p) => {
                  const selected = diningWho === p;
                  const meta = PARTY_META[p];
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setDiningWho(p)}
                      className="py-2.5 px-3 rounded-2xl text-sm font-semibold border transition cursor-pointer"
                      style={
                        selected
                          ? {
                              backgroundColor: meta.bg,
                              color: meta.color,
                              borderColor: meta.dot,
                            }
                          : {
                              backgroundColor: 'var(--color-paper)',
                              color: 'var(--color-ink-soft)',
                              borderColor: 'var(--color-line)',
                            }
                      }
                    >
                      {partyLabel(p)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TRANSFER DIRECTION TOGGLE */}
          {mode.type === 'balanceTx' && mode.txType === 'transfer' && (
            <button
              type="button"
              onClick={() =>
                setTransferDir((prev) =>
                  prev === 'cash-to-bank' ? 'bank-to-cash' : 'cash-to-bank',
                )
              }
              className="w-full py-3 px-4 rounded-2xl bg-sage-soft border border-sage-border text-sage text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition cursor-pointer"
            >
              <span>
                {transferDir === 'cash-to-bank' ? t.cashToBank : t.bankToCash}
              </span>
              <ArrowLeftRight className="w-4 h-4 shrink-0 opacity-75" />
            </button>
          )}

          {/* Date + Note (Note only for Rakuten, Deposit, BalanceTx) */}
          {mode.type === 'rakuten' ? (
            <div className="space-y-3">
              {/* Live Rakuten Bank ¥1,000,000 projection */}
              {(() => {
                const parsed = Math.round(parseFloat(amount));
                if (!Number.isFinite(parsed) || parsed <= 0) return null;
                const prev = mode.item?.amount || 0;
                const after = (balances.rakutenBank || 0) + prev - parsed;
                const isLow = after < RAKUTEN_MIN_BALANCE;
                const diff = RAKUTEN_MIN_BALANCE - after;
                return isLow ? (
                  <div className="rounded-2xl bg-honey-soft border border-honey-border px-3.5 py-2.5 flex items-start gap-2 text-xs text-ink">
                    <AlertTriangle className="w-4 h-4 text-honey shrink-0 mt-0.5" />
                    <span className="tabular-nums font-medium leading-relaxed">
                      {t.rakutenProjectedLow(formatYen(after), formatYen(diff))}
                    </span>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-sage-soft/75 border border-sage-border px-3.5 py-2 flex items-center gap-2 text-xs text-sage font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">
                      {t.rakutenProjectedSafe(formatYen(after))}
                    </span>
                  </div>
                );
              })()}

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink-soft">{t.note}</span>
                <input
                  type="text"
                  placeholder={t.rakutenNotePlaceholder}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-sage placeholder:text-ink-muted"
                />
              </label>
              <p className="text-[11px] text-ink-muted px-1">
                {t.rakutenAutoDeductHint}
              </p>
            </div>
          ) : mode.type === 'balanceTx' ? (
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink-soft">{t.note}</span>
                <input
                  type="text"
                  placeholder={
                    mode.txType === 'deposit'
                      ? t.bankDepositNotePlaceholder
                      : t.transferNotePlaceholder
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-sage placeholder:text-ink-muted"
                />
              </label>
              <p className="text-[11px] text-ink-muted px-1 text-center">
                {mode.txType === 'deposit'
                  ? t.bankDepositHint
                  : t.transferHint(
                      transferDir === 'cash-to-bank' ? t.cashLabel : t.rakutenBankLabel,
                      transferDir === 'cash-to-bank' ? t.rakutenBankLabel : t.cashLabel,
                    )}
              </p>
            </div>
          ) : mode.type === 'balance' ? (
            <p className="text-[11px] text-ink-muted px-1 text-center">
              {t.balanceStandaloneHint}
            </p>
          ) : mode.type === 'contribution' ? (
            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink-soft">{t.note}</span>
                <input
                  type="text"
                  placeholder={t.notePlaceholderDeposit}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-sage placeholder:text-ink-muted"
                />
              </label>
              <p className="text-[11px] text-ink-muted px-1">{t.autoCashHint}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink-soft">{t.date}</span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink tabular-nums focus:outline-none focus:border-sage"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-ink-soft">{t.note}</span>
                <input
                  type="text"
                  placeholder={
                    mode.type === 'expense'
                      ? t.notePlaceholderExpense
                      : mode.type === 'dining'
                        ? t.diningNotePlaceholder
                        : t.notePlaceholderDebt
                  }
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-2xl border border-line bg-cream px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-sage placeholder:text-ink-muted"
                />
              </label>
            </div>
          )}

          {mode.type === 'dining' && (
            <p className="text-[11px] text-ink-muted px-1 -mt-2">
              {t.diningStandaloneHint}
            </p>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={busy || amount === ''}
              className="w-full py-3.5 rounded-2xl bg-sage text-white text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.99] transition cursor-pointer disabled:opacity-50"
            >
              {busy
                ? t.saving
                : mode.type === 'rakuten'
                  ? t.saveRakuten
                  : mode.type === 'balance'
                    ? t.saveBalance
                    : mode.type === 'balanceTx'
                      ? mode.txType === 'deposit'
                        ? t.saveBankDeposit
                        : t.saveTransfer
                      : isEditing
                        ? t.saveChanges
                        : mode.type === 'expense'
                          ? t.addExpense
                          : mode.type === 'contribution'
                            ? t.addDeposit
                            : mode.type === 'dining'
                              ? t.addDining
                              : t.addDebt}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
