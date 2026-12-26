import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Cloud,
  CloudOff,
  Plus,
  ReceiptText,
  Settings,
  Wallet,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_YEAR,
  makeId,
  MONTHS,
  todayISOForMonth,
} from './constants';
import { getDebtViewForYear } from './lib/finance';
import {
  fbDeleteContribution,
  fbDeleteDebt,
  fbDeleteExpense,
  fbSaveContribution,
  fbSaveDebt,
  fbSaveExpenseWithDebt,
  fbSaveSettings,
  fbToggleDebtSettled,
  isEmailAllowed,
  isFirebaseConfigured,
  logoutFirebase,
  subscribeAuth,
  subscribeHouseholdData,
} from './lib/firebase';
import { loadLocalData, saveLocalData } from './lib/storage';
import type {
  Contribution,
  Debt,
  Expense,
  HouseholdSettings,
  PartyId,
  SheetMode,
  TabId,
} from './types';
import { AuthScreen } from './components/AuthScreen';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DebtsTab } from './components/DebtsTab';
import { EntrySheet } from './components/EntrySheet';
import { ExpensesTab } from './components/ExpensesTab';
import { SettingsSheet } from './components/SettingsSheet';
import { WalletTab } from './components/WalletTab';
import { YearPicker } from './components/YearPicker';

export default function App() {
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [localAccepted, setLocalAccepted] = useState(
    () => !isFirebaseConfigured && localStorage.getItem('kakeibo_skip_intro') === '1',
  );

  // Core data state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [settings, setSettings] = useState<HouseholdSettings>(DEFAULT_SETTINGS);
  const [dataError, setDataError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Navigation state
  const [year, setYear] = useState<number>(() => {
    const current = new Date().getFullYear();
    return Math.max(DEFAULT_YEAR, current);
  });
  const [month, setMonth] = useState<number>(() => {
    const now = new Date();
    return now.getFullYear() >= DEFAULT_YEAR ? now.getMonth() : 0;
  });
  const [tab, setTab] = useState<TabId>('expenses');

  // Modals / sheets
  const [sheetMode, setSheetMode] = useState<SheetMode | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    message: string;
    action: () => Promise<void> | void;
  } | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  // Auth listener (Firebase mode)
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeAuth(async (u) => {
      if (u && !isEmailAllowed(u.email)) {
        await logoutFirebase();
        setUser(null);
        setDataError('This account is not authorized for this household.');
      } else {
        setUser(u);
      }
      setAuthReady(true);
    });
  }, []);

  // Data subscription (Firebase or LocalStorage fallback)
  useEffect(() => {
    if (isFirebaseConfigured) {
      if (!user) return;
      return subscribeHouseholdData({
        onExpenses: setExpenses,
        onContributions: setContributions,
        onDebts: setDebts,
        onSettings: setSettings,
        onError: (err) => setDataError(err.message),
      });
    } else {
      const snap = loadLocalData();
      setExpenses(snap.expenses);
      setContributions(snap.contributions);
      setDebts(snap.debts);
      setSettings(snap.settings);
    }
  }, [user]);

  // Persist local mode changes
  useEffect(() => {
    if (isFirebaseConfigured) return;
    if (!localAccepted) return;
    saveLocalData({ expenses, contributions, debts, settings });
  }, [expenses, contributions, debts, settings, localAccepted]);

  const categories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...settings.customCategories],
    [settings.customCategories],
  );

  const unpaidDebtCount = useMemo(
    () => getDebtViewForYear(debts, year).activeUpToYear.length,
    [debts, year],
  );

  const actorEmail = user?.email || 'local@household';

  // ---- CRUD Handlers ----
  const handleSaveExpense = async (
    data: Omit<Expense, 'id' | 'linkedDebtId' | 'createdAt' | 'createdBy'>,
    existing?: Expense,
  ) => {
    const cat = categories.find((c) => c.id === data.categoryId);
    const catLabel = cat?.name || 'Expense';

    if (isFirebaseConfigured) {
      await fbSaveExpenseWithDebt(data, existing, catLabel, actorEmail);
    } else {
      const expId = existing?.id || makeId('exp');
      const shouldLink = data.paidBy !== 'wallet' && data.isNecessary;
      let linkedDebtId = existing?.linkedDebtId ?? null;

      if (shouldLink) {
        const debtId = linkedDebtId || makeId('debt');
        linkedDebtId = debtId;
        const noteText = data.note.trim()
          ? `${data.note.trim()} (${catLabel})`
          : `${catLabel} bill`;

        setDebts((prev) => {
          const found = prev.find((d) => d.id === debtId);
          if (found) {
            return prev.map((d) =>
              d.id === debtId
                ? {
                    ...d,
                    year: data.year,
                    from: 'wallet',
                    to: data.paidBy,
                    amount: data.amount,
                    date: data.date,
                    note: noteText,
                    sourceExpenseId: expId,
                  }
                : d,
            );
          }
          const created: Debt = {
            id: debtId,
            year: data.year,
            from: 'wallet',
            to: data.paidBy,
            amount: data.amount,
            date: data.date,
            note: noteText,
            settled: false,
            settledAt: null,
            settledYear: null,
            sourceExpenseId: expId,
            createdAt: Date.now(),
            createdBy: actorEmail,
          };
          return [created, ...prev];
        });
      } else if (linkedDebtId) {
        const removeId = linkedDebtId;
        setDebts((prev) => prev.filter((d) => d.id !== removeId));
        linkedDebtId = null;
      }

      const savedExp: Expense = {
        ...data,
        id: expId,
        note: data.note.trim(),
        linkedDebtId,
        createdAt: existing?.createdAt ?? Date.now(),
        createdBy: existing?.createdBy ?? actorEmail,
      };
      setExpenses((prev) =>
        existing ? prev.map((e) => (e.id === expId ? savedExp : e)) : [savedExp, ...prev],
      );
    }

    // Keep view on the month/year where user saved
    if (data.year !== year) setYear(data.year);
    if (data.month !== month) setMonth(data.month);

    if (data.paidBy !== 'wallet' && data.isNecessary) {
      showToast(`Saved + added ${settings.names.wallet} → ${settings.names[data.paidBy]} debt`);
    } else {
      showToast(existing ? 'Expense updated' : 'Expense added');
    }
  };

  const handleDeleteExpense = (expense: Expense) => {
    setConfirmState({
      title: 'Delete this expense?',
      message: expense.linkedDebtId
        ? 'This will also remove its automatically linked Wallet debt.'
        : 'This entry will be removed from both phones and desktops.',
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteExpense(expense);
        } else {
          setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
          if (expense.linkedDebtId) {
            setDebts((prev) => prev.filter((d) => d.id !== expense.linkedDebtId));
          }
        }
        showToast('Expense deleted');
      },
    });
  };

  const handleSaveContribution = async (
    data: Omit<Contribution, 'id' | 'createdAt' | 'createdBy'>,
    existing?: Contribution,
  ) => {
    if (isFirebaseConfigured) {
      await fbSaveContribution(data, existing, actorEmail);
    } else {
      const id = existing?.id || makeId('con');
      const saved: Contribution = {
        ...data,
        id,
        note: data.note.trim(),
        createdAt: existing?.createdAt ?? Date.now(),
        createdBy: existing?.createdBy ?? actorEmail,
      };
      setContributions((prev) =>
        existing ? prev.map((c) => (c.id === id ? saved : c)) : [saved, ...prev],
      );
    }
    if (data.year !== year) setYear(data.year);
    showToast(existing ? 'Deposit updated' : 'Deposit added');
  };

  const handleDeleteContribution = (contrib: Contribution) => {
    setConfirmState({
      title: 'Delete this deposit?',
      message: `Remove ${settings.names[contrib.who]}'s wallet contribution?`,
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteContribution(contrib.id);
        } else {
          setContributions((prev) => prev.filter((c) => c.id !== contrib.id));
        }
        showToast('Deposit deleted');
      },
    });
  };

  const handleSaveDebt = async (
    data: Omit<Debt, 'id' | 'settled' | 'settledAt' | 'settledYear' | 'sourceExpenseId' | 'createdAt' | 'createdBy'>,
    existing?: Debt,
  ) => {
    if (isFirebaseConfigured) {
      await fbSaveDebt(data, existing, actorEmail);
    } else {
      const id = existing?.id || makeId('debt');
      const saved: Debt = {
        ...data,
        id,
        note: data.note.trim(),
        settled: existing?.settled ?? false,
        settledAt: existing?.settledAt ?? null,
        settledYear: existing?.settledYear ?? null,
        sourceExpenseId: existing?.sourceExpenseId ?? null,
        createdAt: existing?.createdAt ?? Date.now(),
        createdBy: existing?.createdBy ?? actorEmail,
      };
      setDebts((prev) =>
        existing ? prev.map((d) => (d.id === id ? saved : d)) : [saved, ...prev],
      );
    }
    if (data.year !== year) setYear(data.year);
    showToast(existing ? 'Debt updated' : 'Debt added');
  };

  const handleToggleDebtSettled = async (debt: Debt) => {
    if (isFirebaseConfigured) {
      await fbToggleDebtSettled(debt, year);
    } else {
      setDebts((prev) =>
        prev.map((d) =>
          d.id === debt.id
            ? {
                ...d,
                settled: !d.settled,
                settledAt: !d.settled ? Date.now() : null,
                settledYear: !d.settled ? year : null,
              }
            : d,
        ),
      );
    }
    showToast(debt.settled ? 'Marked unpaid' : 'Marked settled');
  };

  const handleDeleteDebt = (debt: Debt) => {
    setConfirmState({
      title: 'Delete this debt?',
      message: debt.sourceExpenseId
        ? 'This debt was created from a bill. The bill itself will stay in Expenses.'
        : 'This entry will be removed permanently.',
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteDebt(debt.id);
        } else {
          setDebts((prev) => prev.filter((d) => d.id !== debt.id));
        }
        showToast('Debt deleted');
      },
    });
  };

  const handleSaveSettings = async (next: HouseholdSettings) => {
    if (isFirebaseConfigured) {
      await fbSaveSettings(next);
    } else {
      setSettings(next);
    }
    showToast('Settings saved');
  };

  const handleCopyPreviousMonth = async () => {
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const recurringIds = new Set(categories.filter((c) => c.recurring).map((c) => c.id));
    const templates = expenses.filter(
      (e) => e.year === prevYear && e.month === prevMonth && recurringIds.has(e.categoryId),
    );
    if (templates.length === 0) return;

    const existingCatIds = new Set(
      expenses.filter((e) => e.year === year && e.month === month).map((e) => e.categoryId),
    );
    const toCopy = templates.filter((t) => !existingCatIds.has(t.categoryId));
    if (toCopy.length === 0) {
      showToast(`All ${MONTHS[prevMonth]} bills are already in ${MONTHS[month]}`);
      return;
    }

    for (const t of toCopy) {
      await handleSaveExpense({
        year,
        month,
        categoryId: t.categoryId,
        amount: t.amount,
        paidBy: 'wallet',
        isNecessary: t.isNecessary,
        date: todayISOForMonth(year, month),
        note: t.note,
      });
    }
    showToast(`Copied ${toCopy.length} bill${toCopy.length > 1 ? 's' : ''} from ${MONTHS[prevMonth]}`);
  };

  const handleQuickFillBoth = async () => {
    const date = todayISOForMonth(year, month);
    let added = 0;
    if (settings.defaultDeposits.d > 0) {
      await handleSaveContribution({
        year,
        month,
        who: 'd',
        amount: settings.defaultDeposits.d,
        date,
        note: 'Monthly deposit',
      });
      added++;
    }
    if (settings.defaultDeposits.s > 0) {
      await handleSaveContribution({
        year,
        month,
        who: 's',
        amount: settings.defaultDeposits.s,
        date,
        note: 'Monthly deposit',
      });
      added++;
    }
    if (added > 0) {
      showToast(`Added ${MONTHS[month]} deposits for both`);
    }
  };

  const openQuickAdd = () => {
    if (tab === 'wallet') setSheetMode({ type: 'contribution' });
    else if (tab === 'debts') setSheetMode({ type: 'debt' });
    else setSheetMode({ type: 'expense' });
  };

  // Loading state
  if (!authReady) {
    return (
      <div className="min-h-dvh ambient-canvas flex items-center justify-center">
        <div className="w-12 h-12 rounded-2xl bg-paper border border-line flex items-center justify-center shadow-sm animate-pulse">
          <span className="text-xl font-bold text-ink">家</span>
        </div>
      </div>
    );
  }

  // Auth / Local onboarding gate
  if ((isFirebaseConfigured && !user) || (!isFirebaseConfigured && !localAccepted)) {
    return (
      <AuthScreen
        onContinueLocal={() => {
          localStorage.setItem('kakeibo_skip_intro', '1');
          setLocalAccepted(true);
        }}
      />
    );
  }

  const navItems: Array<{ id: TabId; label: string; icon: typeof ReceiptText; badge: number }> = [
    { id: 'expenses', label: 'Expenses', icon: ReceiptText, badge: 0 },
    { id: 'wallet', label: 'Wallet', icon: Wallet, badge: 0 },
    { id: 'debts', label: 'Debts', icon: ArrowLeftRight, badge: unpaidDebtCount },
  ];

  const pageTitle =
    tab === 'expenses'
      ? 'Monthly Expenses'
      : tab === 'wallet'
        ? 'Shared Wallet'
        : 'Debts & Balances';

  return (
    <div className="min-h-dvh ambient-canvas flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col bg-paper/85 backdrop-blur-md border-r border-line p-5 sticky top-0 h-dvh">
        <div className="flex items-center gap-3 px-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sage-soft via-paper to-peach-soft border border-line flex items-center justify-center shadow-sm">
            <span className="text-lg font-bold text-ink">家</span>
          </div>
          <div>
            <div className="text-sm font-bold text-ink leading-tight">Kakeibo</div>
            <div className="text-xs text-ink-soft">
              {settings.names.d} &amp; {settings.names.s}
            </div>
          </div>
        </div>

        <nav className="mt-8 space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-sage-soft text-sage font-semibold'
                    : 'text-ink-soft hover:bg-cream hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.85} />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-peach text-white text-[11px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-3 pt-4 border-t border-line">
          <button
            type="button"
            onClick={openQuickAdd}
            className="w-full py-3 rounded-2xl bg-sage text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add {tab === 'wallet' ? 'Deposit' : tab === 'debts' ? 'Debt' : 'Expense'}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-ink-soft hover:bg-cream transition cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {isFirebaseConfigured ? (
                <Cloud className="w-3.5 h-3.5 text-sage" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-honey" />
              )}
              {isFirebaseConfigured ? 'Cloud Synced' : 'Local Mode'}
            </span>
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (iPhone-style clean header) */}
        <header className="sticky top-0 z-30 ios-glass border-b border-line/70 pt-safe">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="md:hidden text-[11px] font-medium text-ink-muted leading-none mb-0.5">
                {settings.names.d} &amp; {settings.names.s}
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-ink truncate">
                <span className="md:hidden">Kakeibo</span>
                <span className="hidden md:inline">{pageTitle}</span>
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <YearPicker year={year} onChange={setYear} />
              <button
                type="button"
                aria-label="Settings"
                onClick={() => setSettingsOpen(true)}
                className="md:hidden w-9 h-9 rounded-full bg-cream-deep/90 border border-line flex items-center justify-center text-ink-soft hover:text-ink cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Optional Local Mode Notice */}
        {!isFirebaseConfigured && (
          <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-3">
            <div className="rounded-2xl bg-honey-soft/80 border border-[#F0DFB8] px-3.5 py-2 flex items-center justify-between gap-2 text-xs text-ink-soft">
              <span className="flex items-center gap-1.5 min-w-0">
                <CloudOff className="w-3.5 h-3.5 text-honey shrink-0" />
                <span className="truncate">
                  <strong>Local Mode</strong> — saved in this browser until Firebase keys are added.
                </span>
              </span>
            </div>
          </div>
        )}

        {dataError && (
          <div className="max-w-4xl w-full mx-auto px-4 sm:px-6 pt-3">
            <div className="rounded-2xl bg-rose-soft text-rose px-3.5 py-2 text-xs font-medium">
              {dataError}
            </div>
          </div>
        )}

        {/* Active Tab */}
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-4 pb-28 md:pb-12">
          {tab === 'expenses' && (
            <ExpensesTab
              year={year}
              month={month}
              expenses={expenses}
              categories={categories}
              settings={settings}
              onSelectMonth={setMonth}
              onAddExpense={() => setSheetMode({ type: 'expense' })}
              onEditExpense={(item) => setSheetMode({ type: 'expense', item })}
              onCopyPreviousMonth={handleCopyPreviousMonth}
            />
          )}

          {tab === 'wallet' && (
            <WalletTab
              year={year}
              contributions={contributions}
              expenses={expenses}
              debts={debts}
              settings={settings}
              onAddContribution={() => setSheetMode({ type: 'contribution' })}
              onEditContribution={(item) => setSheetMode({ type: 'contribution', item })}
              onQuickFillBoth={handleQuickFillBoth}
            />
          )}

          {tab === 'debts' && (
            <DebtsTab
              year={year}
              debts={debts}
              settings={settings}
              onAddDebt={(defaultFrom?: PartyId, defaultTo?: PartyId) =>
                setSheetMode({ type: 'debt', defaultFrom, defaultTo })
              }
              onEditDebt={(item) => setSheetMode({ type: 'debt', item })}
              onToggleSettle={handleToggleDebtSettled}
            />
          )}
        </main>
      </div>

      {/* Mobile iPhone Frosted Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 ios-glass border-t border-line/80 pb-safe">
        <div className="px-4 pt-2 flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl transition cursor-pointer ${
                  active ? 'text-sage' : 'text-ink-muted'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[11px] font-medium">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute -top-0.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-peach text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={openQuickAdd}
            aria-label="Add entry"
            className="w-12 h-12 rounded-[18px] bg-sage text-white flex items-center justify-center shadow-md shadow-sage/25 active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-6 h-6" strokeWidth={2.25} />
          </button>
        </div>
      </nav>

      {/* Bottom Sheet for Add / Edit */}
      <EntrySheet
        mode={sheetMode}
        year={year}
        month={month}
        categories={categories}
        settings={settings}
        onClose={() => setSheetMode(null)}
        onSaveExpense={handleSaveExpense}
        onDeleteExpense={handleDeleteExpense}
        onSaveContribution={handleSaveContribution}
        onDeleteContribution={handleDeleteContribution}
        onSaveDebt={handleSaveDebt}
        onDeleteDebt={handleDeleteDebt}
      />

      {/* Settings Sheet */}
      <SettingsSheet
        open={settingsOpen}
        settings={settings}
        userEmail={user?.email ?? null}
        onClose={() => setSettingsOpen(false)}
        onSaveSettings={handleSaveSettings}
        onSignOut={async () => {
          await logoutFirebase();
          setSettingsOpen(false);
        }}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          const action = confirmState?.action;
          setConfirmState(null);
          if (action) await action();
        }}
      />

      {/* Soft Floating Toast */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-up pointer-events-none">
          <div className="rounded-full bg-ink text-white text-xs font-medium px-4 py-2 shadow-lg whitespace-nowrap">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}
