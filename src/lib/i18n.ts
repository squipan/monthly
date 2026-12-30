import type { Category, PartyId } from '../types';

export type Lang = 'en' | 'ja';

const LANG_KEY = 'kakeibo_lang_v1';

export function loadInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ja') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export const STRINGS = {
  en: {
    appName: 'Kakeibo',
    appSubtitle: 'Our cozy shared household ledger — synced across phones & desktops.',
    currencyNote: 'Private household app · All amounts in JPY (¥)',

    // Tabs & nav
    tabExpenses: 'Expenses',
    tabWallet: 'Wallet',
    tabDebts: 'Debts',
    tabRakuten: 'Rakuten',
    tabDining: 'Dining',
    pageExpenses: 'Monthly Expenses',
    pageWallet: 'Shared Wallet',
    pageDebts: 'Debts & Balances',
    pageRakuten: 'Rakuten Card',
    pageDining: 'Eating Out Budget',
    addEntry: 'Add',
    addExpense: 'Add Expense',
    addDeposit: 'Add Deposit',
    addDebt: 'Add Debt',
    addRakuten: 'Log Rakuten',
    addDining: 'Add Dining',
    addExpenseShort: 'Expense',
    addDepositShort: 'Deposit',
    addDebtShort: 'Debt',
    cloudSynced: 'Cloud Synced',
    localMode: 'Local Mode',
    localModeBanner: 'Local Mode — saved in this browser until Firebase keys are added.',
    settings: 'Settings',
    language: 'Language',
    appearance: 'Appearance',
    lightMode: 'Light',
    darkMode: 'Dark',

    // Year picker
    chooseYear: 'Choose Year',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    go: 'Go',
    yearPlaceholder: 'e.g. 2030',

    // Auth
    continueGoogle: 'Continue with Google',
    orWithEmail: 'or with email',
    emailPlaceholder: 'Email address',
    passwordPlaceholder: 'Password',
    signingIn: 'Signing in...',
    signIn: 'Sign In',
    createAccount: 'Create Account',
    toggleToSignup: 'First time here? Create an account',
    toggleToLogin: 'Already have an account? Sign in',
    firebaseNotConnected: 'Firebase not connected yet',
    firebaseLocalDesc:
      'Start using the app right away in Local Mode. When your Firebase project is ready, add the keys to .env.local or GitHub Secrets for live sync across all 4 devices.',
    openLocalMode: 'Open Kakeibo (Local Mode)',

    // Expenses Tab
    yearTotal: (y: number) => `${y} Total`,
    expensesCount: (n: number) => `Expenses (${n})`,
    copyBills: (m: string) => `Copy ${m} bills`,
    freshPage: (m: string) => `A fresh page for ${m}. Log groceries, utilities, or Eve's supplies anytime.`,
    emptyExpensesTitle: (m: string, y: number) => `Nothing recorded for ${m} ${y}`,
    emptyExpensesBody: "Tap + to add electricity, water, internet, groceries, or Eve's necessities.",
    addFirstExpense: 'Add First Expense',
    walletDebtBadge: 'Wallet debt',
    sharedExpenseFallback: 'Shared expense',

    // Wallet Tab
    walletBalanceTitle: (wallet: string, y: number) => `${wallet} Balance · ${y}`,
    cumulativeThrough: (y: number, amt: string) => `Cumulative through ${y}: ${amt}`,
    statDeposits: 'Deposits',
    statWalletBills: 'Wallet bills',
    statSettled: 'Settled',
    contributionsCount: (n: number) => `Contributions (${n})`,
    quickPairDeposit: '+ Quick pair deposit',
    editUsual: 'Edit usual',
    forMonthsLabel: 'For which month(s)?',
    forMonthLabel: 'For which month?',
    selectMonthsHint: 'Tap multiple months for bulk deposits',
    depositSplitPreview: (per: string, count: number, labels: string) =>
      `Splits equally: ${per} × ${count} months (${labels})`,
    depositSplitRemainder: (first: string, per: string, count: number, labels: string) =>
      `Splits: ${first} first month, ${per} for the rest (${count} mo: ${labels})`,
    depositSinglePreview: (amt: string, label: string) => `Will add ${amt} to ${label}`,
    toastBulkDepositSaved: (count: number, labels: string) =>
      `Added deposit to ${count} month${count > 1 ? 's' : ''} (${labels})`,
    depositAmountLabel: (name: string) => `${name} Deposit (¥)`,
    emptyWalletTitle: (y: number) => `No wallet deposits in ${y} yet`,
    emptyWalletBody: (a: string, b: string) =>
      `Record ${a}'s and ${b}'s monthly contributions to track your shared pool.`,
    addFirstDeposit: 'Add First Deposit',
    monthlyDepositDefault: 'Monthly deposit',

    // Debts Tab
    carryOverNotice: (n: number) =>
      `${n} unpaid debt${n > 1 ? 's' : ''} carried over from previous year(s). Mark them settled anytime once paid back.`,
    allClear: 'All clear',
    owes: (from: string, to: string) => `${from} owes ${to}`,
    debtLedgerCount: (n: number) => `Debt Ledger (${n})`,
    emptyDebtsTitle: (y: number) => `Completely clear in ${y}`,
    emptyDebtsBody: (a: string, b: string, w: string, nextY: number) =>
      `Zero unpaid debts between ${a}, ${b}, and ${w}. Any unpaid debts carry over to ${nextY}.`,
    fromYear: (y: number) => `From ${y}`,
    autoBill: 'Auto bill',
    sharedBalanceFallback: 'Shared balance',
    settled: 'Settled',
    unpaid: 'Unpaid',
    markSettled: 'Mark settled',
    markUnpaid: 'Mark unpaid',

    // Entry Sheet
    editExpense: 'Edit Expense',
    addExpenseTitle: (m: string) => `Add Expense · ${m}`,
    editDeposit: 'Edit Deposit',
    addDepositTitle: 'Add Wallet Deposit',
    editDebt: 'Edit Debt',
    addDebtTitle: 'Add Debt',
    amountJpy: 'Amount (JPY)',
    category: 'Category',
    paidBy: 'Paid by',
    necessaryTitle: 'Necessary household expense',
    necessarySub: (w: string, p: string) => `Auto-records a ${w} → ${p} debt`,
    autoDebtHint: (w: string, p: string) => `Will add ${w} → ${p} debt automatically`,
    whoContributed: 'Who contributed?',
    usuallyAmount: (amt: string) => `Usually ${amt}`,
    whoOwesWhom: 'Who owes whom?',
    linkedExpenseHint: 'Linked to an out-of-pocket expense. Edit the expense to update the amount.',
    date: 'Date',
    note: 'Note',
    notePlaceholderExpense: 'e.g. Dog food, Costco',
    notePlaceholderDeposit: 'Monthly deposit',
    notePlaceholderDebt: 'e.g. Covered lunch',
    saving: 'Saving...',
    saveChanges: 'Save Changes',

    // Settings Sheet
    householdSettings: 'Household Settings',
    cloudSyncActive: 'Firebase Cloud Sync Active',
    localModePreview: 'Local Mode (Preview)',
    localModeSub: 'Add Firebase env keys to sync across all 4 devices',
    namesAndDeposits: 'Names & Usual Monthly Deposit',
    partner1: 'Partner 1',
    partner1Deposit: 'Partner 1 Deposit (¥)',
    partner2: 'Partner 2',
    partner2Deposit: 'Partner 2 Deposit (¥)',
    saveNamesDeposits: 'Save Names & Deposits',
    customCategories: 'Custom Expense Categories',
    necessaryShort: 'Necessary (auto-debt)',
    optionalShort: 'Optional',
    newCategoryPlaceholder: 'New category (e.g. Streaming)',
    addBtn: 'Add',
    necessaryLabel: 'Necessary',
    signOut: 'Sign Out',

    // Confirm Dialog
    cancel: 'Cancel',
    deleteBtn: 'Delete',
    delExpenseTitle: 'Delete this expense?',
    delExpenseMsgLinked: 'This will also remove its automatically linked Wallet debt.',
    delExpenseMsg: 'This entry will be removed from both phones and desktops.',
    delDepositTitle: 'Delete this deposit?',
    delDepositMsg: (who: string) => `Remove ${who}'s wallet contribution?`,
    delDebtTitle: 'Delete this debt?',
    delDebtMsgLinked: 'This debt was created from a bill. The bill itself will stay in Expenses.',
    delDebtMsg: 'This entry will be removed permanently.',

    // Toasts
    toastExpenseSavedDebt: (w: string, p: string) => `Saved + added ${w} → ${p} debt`,
    toastExpenseUpdated: 'Expense updated',
    toastExpenseAdded: 'Expense added',
    toastExpenseDeleted: 'Expense deleted',
    toastDepositUpdated: 'Deposit updated',
    toastDepositAdded: 'Deposit added',
    toastDepositDeleted: 'Deposit deleted',
    toastDebtUpdated: 'Debt updated',
    toastDebtAdded: 'Debt added',
    toastDebtDeleted: 'Debt deleted',
    toastMarkedUnpaid: 'Marked unpaid',
    toastMarkedSettled: 'Marked settled',
    toastSettingsSaved: 'Settings saved',
    toastAllBillsCopied: (prev: string, cur: string) => `All ${prev} bills are already in ${cur}`,
    toastCopiedBills: (n: number, prev: string) => `Copied ${n} bill${n > 1 ? 's' : ''} from ${prev}`,
    toastPairDeposited: (m: string) => `Added ${m} deposits for both`,

    // Rakuten Tab
    rakutenHeroTitle: (y: number) => `Rakuten Spending · ${y}`,
    rakutenAverage: 'Monthly avg',
    rakutenLoggedMonths: 'Logged',
    rakutenMonthsUnit: (n: number) => `${n} / 12 mo`,
    rakutenListTitle: 'Monthly Record',
    rakutenHint: 'Tap any month to log or edit',
    rakutenEmptyRow: 'Tap to add',
    rakutenSheetTitle: (m: string, y: number) => `Rakuten · ${m} ${y}`,
    rakutenNotePlaceholder: 'Optional note (e.g. Travel, Amazon)',
    saveRakuten: 'Save Amount',
    delRakutenTitle: 'Clear this month?',
    delRakutenMsg: (m: string, y: number) => `Remove the Rakuten amount for ${m} ${y}?`,
    toastRakutenSaved: 'Rakuten amount saved',
    toastRakutenDeleted: 'Rakuten entry cleared',

    // Balances (inside Rakuten tab)
    balancesTitle: 'Current Balances',
    rakutenBankLabel: 'Rakuten Bank',
    cashLabel: 'Cash on Hand',
    combinedTotal: 'Total available',
    tapToUpdate: 'Tap to adjust',
    saveBalance: 'Save Balance',
    balanceStandaloneHint: 'Direct override to match your real-world balance anytime.',
    toastBalanceSaved: 'Balance updated',
    bankDepositBtn: 'Deposit',
    transferBtn: 'Transfer',
    bankDepositTitle: 'Bank Deposit',
    transferTitle: 'Transfer Money',
    cashToBank: 'Cash → Rakuten Bank',
    bankToCash: 'Rakuten Bank → Cash',
    bankDepositNotePlaceholder: 'e.g. Salary, bonus, refund',
    transferNotePlaceholder: 'e.g. ATM deposit',
    bankDepositHint: 'Adds this amount directly to Rakuten Bank.',
    transferHint: (from: string, to: string) => `Moves this amount from ${from} to ${to}.`,
    saveBankDeposit: 'Add to Bank',
    saveTransfer: 'Transfer',
    recentActivityTitle: 'Bank Deposits & Transfers',
    delBalanceTxTitle: 'Undo this entry?',
    delBalanceTxMsg: 'This will reverse the change on your balance(s).',
    toastBankDepositSaved: 'Added to Rakuten Bank',
    toastTransferSaved: 'Transfer complete',
    toastBalanceTxDeleted: 'Entry undone & balance reversed',
    autoCashHint: 'Automatically adds to Cash on Hand.',
    rakutenGoalOk: '¥1M+ tier safe',
    rakutenGoalLow: (diff: string) => `Below ¥1,000,000 by ${diff}`,
    rakutenProjectedSafe: (after: string) => `Rakuten Bank after payment: ${after}`,
    rakutenProjectedLow: (after: string, diff: string) =>
      `Heads up: drops to ${after} (${diff} below ¥1,000,000)`,
    toastRakutenSavedLow: (after: string) =>
      `Saved — Rakuten Bank is now ${after} (under ¥1M)`,
    rakutenAutoDeductHint: 'Automatically deducted from Rakuten Bank (editing adjusts by the difference).',
    rakutenStandaloneHint: 'Deducts from Rakuten Bank only — does not change Wallet or Debts.',

    // Dining Tab
    diningLeftLabel: 'left',
    diningOverLabel: 'over',
    diningBudgetLabel: 'Budget',
    diningSpentLabel: 'Spent',
    diningCarriedChip: (amt: string, prev: string) => `+${amt} from ${prev}`,
    diningLeftoverTitle: (amt: string) => `${amt} left`,
    diningCarryOver: 'Carry over',
    diningCashOut: 'Cash out',
    diningCarryHint: (next: string) => `Adds to ${next}`,
    diningCashOutHint: (next: string) => `${next} resets`,
    diningEntriesCount: (n: number) => `Eating Out (${n})`,
    diningEditBudget: 'Edit limits',
    diningFilterAll: 'All',
    diningWhoLabel: 'Whose budget?',
    emptyDiningTitle: (m: string, y: number) => `No eating out in ${m} ${y}`,
    emptyDiningBody: 'Log ramen, cafes, or dinners to track each monthly allowance.',
    addFirstDining: 'Log First Meal',
    diningNoteFallback: 'Eating out',
    editDining: 'Edit Meal',
    addDiningTitle: (m: string) => `Add Dining · ${m}`,
    diningNotePlaceholder: 'e.g. Ramen, Cafe, Izakaya',
    diningStandaloneHint: 'Standalone allowance tracker — does not change Wallet or Debts.',
    delDiningTitle: 'Delete this meal?',
    delDiningMsg: 'This entry will be removed from both phones and desktops.',
    toastDiningSaved: 'Dining entry saved',
    toastDiningUpdated: 'Dining entry updated',
    toastDiningDeleted: 'Dining entry deleted',
    toastDiningCarry: (next: string) => `Unspent amount carried over to ${next}`,
    toastDiningCashOut: (next: string) => `Marked cashed out — ${next} starts fresh`,
    diningBudgetForLabel: (name: string) => `${name} Dining Limit (¥)`,

    // Months
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    monthsFull: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
  },

  ja: {
    appName: '家計簿',
    appSubtitle: 'スマホでもPCでもリアルタイム同期できる、ふたりの共有家計簿。',
    currencyNote: 'ふたり専用家計簿 · すべて日本円 (¥)',

    // Tabs & nav
    tabExpenses: '支出',
    tabWallet: '共有財布',
    tabDebts: '貸し借り',
    tabRakuten: '楽天',
    tabDining: '外食',
    pageExpenses: '毎月の支出',
    pageWallet: '共有財布',
    pageDebts: '貸し借り・残高',
    pageRakuten: '楽天カード',
    pageDining: '外食予算',
    addEntry: '追加',
    addExpense: '支出を追加',
    addDeposit: '入金を追加',
    addDebt: '貸し借りを追加',
    addRakuten: '楽天を記録',
    addDining: '外食を追加',
    addExpenseShort: '支出',
    addDepositShort: '入金',
    addDebtShort: '貸し借り',
    cloudSynced: 'クラウド同期中',
    localMode: 'ローカルモード',
    localModeBanner: 'ローカルモード — Firebaseキーを設定するまでこのブラウザに保存されます。',
    settings: '設定',
    language: '言語',
    appearance: 'テーマ',
    lightMode: 'ライト',
    darkMode: 'ダーク',

    // Year picker
    chooseYear: '年を選択',
    prevYear: '前年',
    nextYear: '翌年',
    go: '移動',
    yearPlaceholder: '例: 2030',

    // Auth
    continueGoogle: 'Googleでログイン',
    orWithEmail: 'またはメールで',
    emailPlaceholder: 'メールアドレス',
    passwordPlaceholder: 'パスワード',
    signingIn: 'ログイン中...',
    signIn: 'ログイン',
    createAccount: 'アカウント作成',
    toggleToSignup: '初めての方はこちら（アカウント作成）',
    toggleToLogin: 'すでにアカウントをお持ちの方',
    firebaseNotConnected: 'Firebase未接続',
    firebaseLocalDesc:
      '今はローカルモードですぐに使えます。Firebaseプロジェクトの設定を.env.localまたはGitHub Secretsに追加すると4台で同期できます。',
    openLocalMode: 'ローカルモードで開く',

    // Expenses Tab
    yearTotal: (y: number) => `${y}年 合計`,
    expensesCount: (n: number) => `支出一覧 (${n}件)`,
    copyBills: (m: string) => `${m}の固定費をコピー`,
    freshPage: (m: string) => `${m}はまだ記録がありません。食費や光熱費、イヴの用品などを登録できます。`,
    emptyExpensesTitle: (m: string, y: number) => `${y}年${m}の支出はありません`,
    emptyExpensesBody: '「＋」ボタンから電気・水道・ネット・食費・イヴ用品などを追加しましょう。',
    addFirstExpense: '最初の支出を追加',
    walletDebtBadge: '財布への貸し',
    sharedExpenseFallback: '共有支出',

    // Wallet Tab
    walletBalanceTitle: (wallet: string, y: number) => `${wallet} 残高 · ${y}年`,
    cumulativeThrough: (y: number, amt: string) => `${y}年までの累計残高: ${amt}`,
    statDeposits: '入金合計',
    statWalletBills: '財布払い',
    statSettled: '精算額',
    contributionsCount: (n: number) => `入金履歴 (${n}件)`,
    quickPairDeposit: '+ ふたり分をまとめて入金',
    editUsual: '目安を編集',
    forMonthsLabel: 'どの月の入金？（複数選択OK）',
    forMonthLabel: 'どの月の入金？',
    selectMonthsHint: 'まとめ入金のときは複数月をタップ',
    depositSplitPreview: (per: string, count: number, labels: string) =>
      `均等に分割: ${per} × ${count}ヶ月 (${labels})`,
    depositSplitRemainder: (first: string, per: string, count: number, labels: string) =>
      `分割: 最初の月 ${first} / 残り ${per} (${count}ヶ月: ${labels})`,
    depositSinglePreview: (amt: string, label: string) => `${label} に ${amt} を追加します`,
    toastBulkDepositSaved: (count: number, labels: string) =>
      `${count}ヶ月分 (${labels}) の入金を追加しました`,
    depositAmountLabel: (name: string) => `${name} 入金目安 (¥)`,
    emptyWalletTitle: (y: number) => `${y}年の入金はまだありません`,
    emptyWalletBody: (a: string, b: string) =>
      `${a}と${b}の毎月の入金を記録して、共有財布の残高を管理しましょう。`,
    addFirstDeposit: '最初の入金を追加',
    monthlyDepositDefault: '毎月の入金',

    // Debts Tab
    carryOverNotice: (n: number) =>
      `前年以前からの未精算が ${n}件 繰り越されています。精算が終わったらチェックを入れてください。`,
    allClear: '精算済み',
    owes: (from: string, to: string) => `${from} → ${to} の支払い`,
    debtLedgerCount: (n: number) => `貸し借り一覧 (${n}件)`,
    emptyDebtsTitle: (y: number) => `${y}年はすべてクリアです`,
    emptyDebtsBody: (a: string, b: string, w: string, nextY: number) =>
      `${a}・${b}・${w}の未精算はありません。未精算が出た場合は自動的に${nextY}年へ繰り越されます。`,
    fromYear: (y: number) => `${y}年から`,
    autoBill: '自動作成',
    sharedBalanceFallback: '貸し借り',
    settled: '精算済み',
    unpaid: '未精算',
    markSettled: '精算済みにする',
    markUnpaid: '未精算に戻す',

    // Entry Sheet
    editExpense: '支出を編集',
    addExpenseTitle: (m: string) => `支出を追加 · ${m}`,
    editDeposit: '入金を編集',
    addDepositTitle: '共有財布に入金',
    editDebt: '貸し借りを編集',
    addDebtTitle: '貸し借りを追加',
    amountJpy: '金額 (円)',
    category: 'カテゴリ',
    paidBy: '支払い元',
    necessaryTitle: '必要な共有出費',
    necessarySub: (w: string, p: string) => `自動で「${w} → ${p}」の貸し借りを作成`,
    autoDebtHint: (w: string, p: string) => `「${w} → ${p}」の貸し借りを自動で追加します`,
    whoContributed: '入金した人',
    usuallyAmount: (amt: string) => `いつもの金額 ${amt}`,
    whoOwesWhom: 'どちらからどちらへ？',
    linkedExpenseHint: '支出と連動しています。金額を変更する場合は支出側から編集してください。',
    date: '日付',
    note: 'メモ',
    notePlaceholderExpense: '例: ドッグフード、スーパー',
    notePlaceholderDeposit: '毎月の入金',
    notePlaceholderDebt: '例: ランチ立て替え',
    saving: '保存中...',
    saveChanges: '変更を保存',

    // Settings Sheet
    householdSettings: '家計簿の設定',
    cloudSyncActive: 'Firebase クラウド同期中',
    localModePreview: 'ローカルモード（プレビュー）',
    localModeSub: '4台で同期するにはFirebaseキーを設定してください',
    namesAndDeposits: '表示名・毎月の入金目安',
    partner1: 'メンバー 1',
    partner1Deposit: 'メンバー1 入金目安 (¥)',
    partner2: 'メンバー 2',
    partner2Deposit: 'メンバー2 入金目安 (¥)',
    saveNamesDeposits: '名前と金額を保存',
    customCategories: 'カスタムカテゴリ',
    necessaryShort: '必要出費（自動精算）',
    optionalShort: 'その他',
    newCategoryPlaceholder: '新しいカテゴリ（例: サブスク）',
    addBtn: '追加',
    necessaryLabel: '必要',
    signOut: 'ログアウト',

    // Confirm Dialog
    cancel: 'キャンセル',
    deleteBtn: '削除',
    delExpenseTitle: 'この支出を削除しますか？',
    delExpenseMsgLinked: '連動して自動作成された共有財布の貸し借りも削除されます。',
    delExpenseMsg: 'この記録をスマホとPCの両方から削除します。',
    delDepositTitle: 'この入金を削除しますか？',
    delDepositMsg: (who: string) => `${who}の入金を削除しますか？`,
    delDebtTitle: 'この貸し借りを削除しますか？',
    delDebtMsgLinked: '支出から自動作成された記録です。元の支出データは残ります。',
    delDebtMsg: 'この記録を完全に削除します。',

    // Toasts
    toastExpenseSavedDebt: (w: string, p: string) => `保存しました（${w} → ${p} の貸し借りを追加）`,
    toastExpenseUpdated: '支出を更新しました',
    toastExpenseAdded: '支出を追加しました',
    toastExpenseDeleted: '支出を削除しました',
    toastDepositUpdated: '入金を更新しました',
    toastDepositAdded: '入金を追加しました',
    toastDepositDeleted: '入金を削除しました',
    toastDebtUpdated: '貸し借りを更新しました',
    toastDebtAdded: '貸し借りを追加しました',
    toastDebtDeleted: '貸し借りを削除しました',
    toastMarkedUnpaid: '未精算に戻しました',
    toastMarkedSettled: '精算済みにしました',
    toastSettingsSaved: '設定を保存しました',
    toastAllBillsCopied: (prev: string, cur: string) => `${prev}の固定費はすでに${cur}に入っています`,
    toastCopiedBills: (n: number, prev: string) => `${prev}から固定費を${n}件コピーしました`,
    toastPairDeposited: (m: string) => `${m}のふたり分を入金しました`,

    // Rakuten Tab
    rakutenHeroTitle: (y: number) => `${y}年 楽天カード支出`,
    rakutenAverage: '月平均',
    rakutenLoggedMonths: '記録済み',
    rakutenMonthsUnit: (n: number) => `${n} / 12ヶ月`,
    rakutenListTitle: '月ごとの記録',
    rakutenHint: '各月をタップして入力・編集',
    rakutenEmptyRow: 'タップして入力',
    rakutenSheetTitle: (m: string, y: number) => `楽天 · ${y}年${m}`,
    rakutenNotePlaceholder: 'メモ（例: 旅行、Amazon）',
    saveRakuten: '金額を保存',
    delRakutenTitle: 'この月の記録を消しますか？',
    delRakutenMsg: (m: string, y: number) => `${y}年${m}の楽天の金額を削除しますか？`,
    toastRakutenSaved: '楽天の金額を保存しました',
    toastRakutenDeleted: '楽天の記録を削除しました',

    // Balances (inside Rakuten tab)
    balancesTitle: '現在の残高',
    rakutenBankLabel: '楽天銀行',
    cashLabel: '現金',
    combinedTotal: '合計',
    tapToUpdate: 'タップして調整',
    saveBalance: '残高を保存',
    balanceStandaloneHint: '実際の残高に合わせていつでも直接修正できます。',
    toastBalanceSaved: '残高を更新しました',
    bankDepositBtn: '入金',
    transferBtn: '振替',
    bankDepositTitle: '銀行に入金',
    transferTitle: 'お金を移動',
    cashToBank: '現金 → 楽天銀行',
    bankToCash: '楽天銀行 → 現金',
    bankDepositNotePlaceholder: '例: 給料、ボーナス、返金',
    transferNotePlaceholder: '例: ATM預け入れ',
    bankDepositHint: 'この金額を楽天銀行に加算します。',
    transferHint: (from: string, to: string) => `${from} から ${to} へ移動します。`,
    saveBankDeposit: '銀行に追加',
    saveTransfer: '移動する',
    recentActivityTitle: '入金・振替履歴',
    delBalanceTxTitle: 'この履歴を取り消しますか？',
    delBalanceTxMsg: '残高への反映も元に戻されます。',
    toastBankDepositSaved: '楽天銀行に入金しました',
    toastTransferSaved: '移動しました',
    toastBalanceTxDeleted: '取り消して残高を戻しました',
    autoCashHint: '自動で現金残高に加算されます。',
    rakutenGoalOk: '100万円以上クリア',
    rakutenGoalLow: (diff: string) => `100万円まで あと ${diff}`,
    rakutenProjectedSafe: (after: string) => `支払い後の楽天銀行残高: ${after}`,
    rakutenProjectedLow: (after: string, diff: string) =>
      `注意: 支払い後は ${after}（100万円まであと ${diff}）`,
    toastRakutenSavedLow: (after: string) =>
      `保存しました — 楽天銀行は ${after}（100万円未満）`,
    rakutenAutoDeductHint: '楽天銀行から自動で差し引かれます（編集時は差額のみ調整）。',
    rakutenStandaloneHint: '楽天銀行のみに反映され、共有財布や貸し借りには影響しません。',

    // Dining Tab
    diningLeftLabel: '残り',
    diningOverLabel: '超過',
    diningBudgetLabel: '予算',
    diningSpentLabel: '使用済み',
    diningCarriedChip: (amt: string, prev: string) => `${prev}から +${amt}`,
    diningLeftoverTitle: (amt: string) => `残り ${amt}`,
    diningCarryOver: '繰り越し',
    diningCashOut: '精算',
    diningCarryHint: (next: string) => `${next}に加算`,
    diningCashOutHint: (next: string) => `${next}はリセット`,
    diningEntriesCount: (n: number) => `外食の記録 (${n}件)`,
    diningEditBudget: '上限を編集',
    diningFilterAll: 'すべて',
    diningWhoLabel: 'どちらの予算？',
    emptyDiningTitle: (m: string, y: number) => `${y}年${m}の外食記録はありません`,
    emptyDiningBody: 'ラーメンやカフェなどの外食を記録して、それぞれの残りを確認できます。',
    addFirstDining: '最初の外食を追加',
    diningNoteFallback: '外食',
    editDining: '外食を編集',
    addDiningTitle: (m: string) => `外食を追加 · ${m}`,
    diningNotePlaceholder: '例: ラーメン、カフェ、居酒屋',
    diningStandaloneHint: '外食予算メモ専用です。共有財布の残高や貸し借りには影響しません。',
    delDiningTitle: 'この外食記録を削除しますか？',
    delDiningMsg: 'この記録をスマホとPCの両方から削除します。',
    toastDiningSaved: '外食を追加しました',
    toastDiningUpdated: '外食を更新しました',
    toastDiningDeleted: '外食を削除しました',
    toastDiningCarry: (next: string) => `残りを${next}に繰り越しました`,
    toastDiningCashOut: (next: string) => `精算済みにしました（${next}はリセット）`,
    diningBudgetForLabel: (name: string) => `${name} 外食上限 (¥)`,

    // Months
    months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    monthsFull: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  },
} as const;

export type Dict = (typeof STRINGS)[Lang];

export function getCategoryLabel(cat: Category, lang: Lang): string {
  if (lang === 'ja' && cat.jp) return cat.jp;
  return cat.name;
}

export function getCategoryChipLabel(cat: Category, lang: Lang): string {
  const full = getCategoryLabel(cat, lang);
  if (lang === 'ja') return full.split('・')[0];
  return full.split(' ')[0];
}

export function getPartyLabel(
  id: PartyId,
  names: { d: string; s: string; wallet: string },
  lang: Lang,
): string {
  if (id === 'wallet' && lang === 'ja' && names.wallet === 'Wallet') {
    return '共有財布';
  }
  return names[id];
}
