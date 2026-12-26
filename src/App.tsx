import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Cloud,
  CloudOff,
  CreditCard,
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
  todayISOForMonth,
} from './constants';
import { getDebtViewForYear } from './lib/finance';
import {
  getCategoryLabel,
  getPartyLabel,
  loadInitialLang,
  saveLang,
  STRINGS,
  type Lang,
} from './lib/i18n';
import {
  fbDeleteContribution,
  fbDeleteDebt,
  fbDeleteExpense,
  fbDeleteRakuten,
  fbSaveContribution,
  fbSaveDebt,
  fbSaveExpenseWithDebt,
  fbSaveRakuten,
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
  PersonId,
  RakutenEntry,
  SheetMode,
  TabId,
} from './types';
import { AuthScreen } from './components/AuthScreen';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DebtsTab } from './components/DebtsTab';
import { EntrySheet } from './components/EntrySheet';
import { ExpensesTab } from './components/ExpensesTab';
import { LanguageToggle } from './components/LanguageToggle';
import { RakutenTab } from './components/RakutenTab';
import { SettingsSheet } from './components/SettingsSheet';
import { WalletTab } from './components/WalletTab';
import { YearPicker } from './components/YearPicker';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadInitialLang());
  const t = STRINGS[lang];
  const handleChangeLang = (next: Lang) => {
    setLang(next);
    saveLang(next);
  };

  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [localAccepted, setLocalAccepted] = useState(
    () => !isFirebaseConfigured && localStorage.getItem('kakeibo_skip_intro') === '1',
  );

  // Core data state
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [rakuten, setRakuten] = useState<RakutenEntry[]>([]);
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
        onRakuten: setRakuten,
        onSettings: setSettings,
        onError: (err) => setDataError(err.message),
      });
    } else {
      const snap = loadLocalData();
      setExpenses(snap.expenses);
      setContributions(snap.contributions);
      setDebts(snap.debts);
      setRakuten(snap.rakuten);
      setSettings(snap.settings);
    }
  }, [user]);

  // Persist local mode changes
  useEffect(() => {
    if (isFirebaseConfigured) return;
    if (!localAccepted) return;
    saveLocalData({ expenses, contributions, debts, rakuten, settings });
  }, [expenses, contributions, debts, rakuten, settings, localAccepted]);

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
    const catLabel = cat ? getCategoryLabel(cat, lang) : 'Expense';
    const walletLabel = getPartyLabel('wallet', settings.names, lang);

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
      showToast(t.toastExpenseSavedDebt(walletLabel, settings.names[data.paidBy]));
    } else {
      showToast(existing ? t.toastExpenseUpdated : t.toastExpenseAdded);
    }
  };

  const handleDeleteExpense = (expense: Expense) => {
    setConfirmState({
      title: t.delExpenseTitle,
      message: expense.linkedDebtId ? t.delExpenseMsgLinked : t.delExpenseMsg,
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteExpense(expense);
        } else {
          setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
          if (expense.linkedDebtId) {
            setDebts((prev) => prev.filter((d) => d.id !== expense.linkedDebtId));
          }
        }
        showToast(t.toastExpenseDeleted);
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
    showToast(existing ? t.toastDepositUpdated : t.toastDepositAdded);
  };

  const handleSaveBulkContributions = async (
    targetYear: number,
    months: number[],
    who: PersonId,
    totalAmount: number,
    note: string,
  ) => {
    const sorted = [...months].sort((a, b) => a - b);
    if (sorted.length === 0) return;

    const base = Math.floor(totalAmount / sorted.length);
    const rem = totalAmount - base * sorted.length;

    for (let i = 0; i < sorted.length; i++) {
      const m = sorted[i];
      const partAmount = i === 0 ? base + rem : base;
      const payload = {
        year: targetYear,
        month: m,
        who,
        amount: partAmount,
        date: `${targetYear}-${String(m + 1).padStart(2, '0')}-01`,
        note: note.trim() || t.monthlyDepositDefault,
      };
      if (isFirebaseConfigured) {
        await fbSaveContribution(payload, undefined, actorEmail);
      } else {
        const saved: Contribution = {
          ...payload,
          id: makeId('con'),
          createdAt: Date.now() + i,
          createdBy: actorEmail,
        };
        setContributions((prev) => [saved, ...prev]);
      }
    }

    if (targetYear !== year) setYear(targetYear);
    const labels = sorted.map((m) => t.months[m]).join(', ');
    if (sorted.length === 1) {
      showToast(t.toastDepositAdded);
    } else {
      showToast(t.toastBulkDepositSaved(sorted.length, labels));
    }
  };

  const handleDeleteContribution = (contrib: Contribution) => {
    setConfirmState({
      title: t.delDepositTitle,
      message: t.delDepositMsg(settings.names[contrib.who]),
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteContribution(contrib.id);
        } else {
          setContributions((prev) => prev.filter((c) => c.id !== contrib.id));
        }
        showToast(t.toastDepositDeleted);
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
    showToast(existing ? t.toastDebtUpdated : t.toastDebtAdded);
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
    showToast(debt.settled ? t.toastMarkedUnpaid : t.toastMarkedSettled);
  };

  const handleDeleteDebt = (debt: Debt) => {
    setConfirmState({
      title: t.delDebtTitle,
      message: debt.sourceExpenseId ? t.delDebtMsgLinked : t.delDebtMsg,
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteDebt(debt.id);
        } else {
          setDebts((prev) => prev.filter((d) => d.id !== debt.id));
        }
        showToast(t.toastDebtDeleted);
      },
    });
  };

  const handleSaveRakuten = async (
    targetYear: number,
    targetMonth: number,
    amount: number,
    note: string,
  ) => {
    if (isFirebaseConfigured) {
      await fbSaveRakuten(targetYear, targetMonth, amount, note, actorEmail);
    } else {
      const id = `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`;
      const saved: RakutenEntry = {
        id,
        year: targetYear,
        month: targetMonth,
        amount,
        note: note.trim(),
        updatedAt: Date.now(),
        updatedBy: actorEmail,
      };
      setRakuten((prev) => {
        const exists = prev.some((r) => r.id === id);
        return exists ? prev.map((r) => (r.id === id ? saved : r)) : [...prev, saved];
      });
    }
    showToast(t.toastRakutenSaved);
  };

  const handleDeleteRakuten = (entry: RakutenEntry) => {
    setConfirmState({
      title: t.delRakutenTitle,
      message: t.delRakutenMsg(t.monthsFull[entry.month], entry.year),
      action: async () => {
        if (isFirebaseConfigured) {
          await fbDeleteRakuten(entry.id);
        } else {
          setRakuten((prev) => prev.filter((r) => r.id !== entry.id));
        }
        showToast(t.toastRakutenDeleted);
      },
    });
  };

  const handleSaveSettings = async (next: HouseholdSettings) => {
    if (isFirebaseConfigured) {
      await fbSaveSettings(next);
    } else {
      setSettings(next);
    }
    showToast(t.toastSettingsSaved);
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
    const toCopy = templates.filter((tItem) => !existingCatIds.has(tItem.categoryId));
    if (toCopy.length === 0) {
      showToast(t.toastAllBillsCopied(t.months[prevMonth], t.months[month]));
      return;
    }

    for (const item of toCopy) {
      await handleSaveExpense({
        year,
        month,
        categoryId: item.categoryId,
        amount: item.amount,
        paidBy: 'wallet',
        isNecessary: item.isNecessary,
        date: todayISOForMonth(year, month),
        note: item.note,
      });
    }
    showToast(t.toastCopiedBills(toCopy.length, t.months[prevMonth]));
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
        note: t.monthlyDepositDefault,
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
        note: t.monthlyDepositDefault,
      });
      added++;
    }
    if (added > 0) {
      showToast(t.toastPairDeposited(t.months[month]));
    }
  };

  const openQuickAdd = () => {
    if (tab === 'wallet') setSheetMode({ type: 'contribution' });
    else if (tab === 'debts') setSheetMode({ type: 'debt', defaultFrom: 'wallet', defaultTo: 's' });
    else if (tab === 'rakuten') {
      const existing = rakuten.find((r) => r.year === year && r.month === month);
      setSheetMode({ type: 'rakuten', month, item: existing });
    } else setSheetMode({ type: 'expense' });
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
        lang={lang}
        onChangeLang={handleChangeLang}
        onContinueLocal={() => {
          localStorage.setItem('kakeibo_skip_intro', '1');
          setLocalAccepted(true);
        }}
      />
    );
  }

  const navItems: Array<{ id: TabId; label: string; icon: typeof ReceiptText; badge: number }> = [
    { id: 'expenses', label: t.tabExpenses, icon: ReceiptText, badge: 0 },
    { id: 'wallet', label: t.tabWallet, icon: Wallet, badge: 0 },
    { id: 'debts', label: t.tabDebts, icon: ArrowLeftRight, badge: unpaidDebtCount },
    { id: 'rakuten', label: t.tabRakuten, icon: CreditCard, badge: 0 },
  ];

  const pageTitle =
    tab === 'expenses'
      ? t.pageExpenses
      : tab === 'wallet'
        ? t.pageWallet
        : tab === 'rakuten'
          ? t.pageRakuten
          : t.pageDebts;

  return (
    <div className="min-h-dvh ambient-canvas flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 flex-col bg-paper/85 backdrop-blur-md border-r border-line p-5 sticky top-0 h-dvh">
        <div className="flex items-center gap-3 px-1">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sage-soft via-paper to-peach-soft border border-line flex items-center justify-center shadow-sm">
            <span className="text-lg font-bold text-ink">家</span>
          </div>
          <div>
            <div className="text-sm font-bold text-ink leading-tight">{t.appName}</div>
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
            {tab === 'wallet'
              ? t.addDeposit
              : tab === 'debts'
                ? t.addDebt
                : tab === 'rakuten'
                  ? t.addRakuten
                  : t.addExpense}
          </button>

          <div className="flex justify-center">
            <LanguageToggle lang={lang} onChange={handleChangeLang} />
          </div>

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
              {isFirebaseConfigured ? t.cloudSynced : t.localMode}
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
                <span className="md:hidden">{t.appName}</span>
                <span className="hidden md:inline">{pageTitle}</span>
              </h1>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="md:hidden">
                <LanguageToggle lang={lang} onChange={handleChangeLang} compact />
              </div>
              <YearPicker year={year} lang={lang} onChange={setYear} />
              <button
                type="button"
                aria-label={t.settings}
                onClick={() => setSettingsOpen(true)}
                className="md:hidden w-8 h-8 rounded-full bg-cream-deep/90 border border-line flex items-center justify-center text-ink-soft hover:text-ink cursor-pointer"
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
                <span className="truncate">{t.localModeBanner}</span>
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
              lang={lang}
              expenses={expenses}
              categories={categories}
              onSelectMonth={setMonth}
              onAddExpense={() => setSheetMode({ type: 'expense' })}
              onEditExpense={(item) => setSheetMode({ type: 'expense', item })}
              onCopyPreviousMonth={handleCopyPreviousMonth}
            />
          )}

          {tab === 'wallet' && (
            <WalletTab
              year={year}
              lang={lang}
              contributions={contributions}
              expenses={expenses}
              debts={debts}
              settings={settings}
              onAddContribution={() => setSheetMode({ type: 'contribution' })}
              onEditContribution={(item) => setSheetMode({ type: 'contribution', item })}
              onQuickFillBoth={handleQuickFillBoth}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {tab === 'debts' && (
            <DebtsTab
              year={year}
              lang={lang}
              debts={debts}
              settings={settings}
              onAddDebt={(defaultFrom?: PartyId, defaultTo?: PartyId) =>
                setSheetMode({ type: 'debt', defaultFrom, defaultTo })
              }
              onEditDebt={(item) => setSheetMode({ type: 'debt', item })}
              onToggleSettle={handleToggleDebtSettled}
            />
          )}

          {tab === 'rakuten' && (
            <RakutenTab
              year={year}
              lang={lang}
              entries={rakuten}
              onEditMonth={(m, item) => setSheetMode({ type: 'rakuten', month: m, item })}
            />
          )}
        </main>
      </div>

      {/* Mobile iPhone Frosted Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 ios-glass border-t border-line/80 pb-safe">
        <div className="px-2 pt-2 flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-col items-center gap-0.5 px-2 py-1 rounded-2xl transition cursor-pointer min-w-[54px] ${
                  active ? 'text-sage' : 'text-ink-muted'
                }`}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-peach text-white text-[10px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={openQuickAdd}
            aria-label={t.addEntry}
            className="w-11 h-11 rounded-[16px] bg-sage text-white flex items-center justify-center shadow-md shadow-sage/25 active:scale-95 transition cursor-pointer shrink-0 ml-1"
          >
            <Plus className="w-5 h-5" strokeWidth={2.25} />
          </button>
        </div>
      </nav>

      {/* Bottom Sheet for Add / Edit */}
      <EntrySheet
        mode={sheetMode}
        year={year}
        month={month}
        lang={lang}
        categories={categories}
        settings={settings}
        onClose={() => setSheetMode(null)}
        onSaveExpense={handleSaveExpense}
        onDeleteExpense={handleDeleteExpense}
        onSaveContribution={handleSaveContribution}
        onSaveBulkContributions={handleSaveBulkContributions}
        onDeleteContribution={handleDeleteContribution}
        onSaveDebt={handleSaveDebt}
        onDeleteDebt={handleDeleteDebt}
        onSaveRakuten={handleSaveRakuten}
        onDeleteRakuten={handleDeleteRakuten}
      />

      {/* Settings Sheet */}
      <SettingsSheet
        open={settingsOpen}
        lang={lang}
        onChangeLang={handleChangeLang}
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
        confirmLabel={t.deleteBtn}
        cancelLabel={t.cancel}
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
