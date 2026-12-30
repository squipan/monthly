import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  setDoc,
  updateDoc,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import { DEFAULT_SETTINGS, makeId } from '../constants';
import type {
  Balances,
  Contribution,
  Debt,
  DiningEntry,
  DiningMonthAction,
  DiningMonthMeta,
  Expense,
  HouseholdSettings,
  RakutenEntry,
} from '../types';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

export const HOUSEHOLD_ID = import.meta.env.VITE_HOUSEHOLD_ID?.trim() || 'd-s';

export const ALLOWED_EMAILS = (import.meta.env.VITE_ALLOWED_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    // Fallback in case multi-tab IndexedDB fails in private browsing
    db = initializeFirestore(app, {});
  }
}

export function isEmailAllowed(email: string | null | undefined): boolean {
  if (ALLOWED_EMAILS.length === 0) return true;
  if (!email) return false;
  return ALLOWED_EMAILS.includes(email.toLowerCase());
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle(): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured.');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  if (!isEmailAllowed(cred.user.email)) {
    await signOut(auth);
    throw new Error('This Google account is not authorized for this household.');
  }
  return cred.user;
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured.');
  if (!isEmailAllowed(email)) {
    throw new Error('This email is not authorized for this household.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signupWithEmail(email: string, password: string): Promise<User> {
  if (!auth) throw new Error('Firebase is not configured.');
  if (!isEmailAllowed(email)) {
    throw new Error('This email is not authorized for this household.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function logoutFirebase(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

function householdCol(
  name: 'expenses' | 'contributions' | 'debts' | 'rakuten' | 'dining' | 'diningMeta',
) {
  if (!db) throw new Error('Firestore not initialized.');
  return collection(db, 'households', HOUSEHOLD_ID, name);
}

function householdDoc(
  name: 'expenses' | 'contributions' | 'debts' | 'rakuten' | 'dining' | 'diningMeta',
  id: string,
) {
  if (!db) throw new Error('Firestore not initialized.');
  return doc(db, 'households', HOUSEHOLD_ID, name, id);
}

function settingsDoc() {
  if (!db) throw new Error('Firestore not initialized.');
  return doc(db, 'households', HOUSEHOLD_ID, 'settings', 'household');
}

function balancesDoc() {
  if (!db) throw new Error('Firestore not initialized.');
  return doc(db, 'households', HOUSEHOLD_ID, 'settings', 'balances');
}

export function subscribeHouseholdData(handlers: {
  onExpenses: (items: Expense[]) => void;
  onContributions: (items: Contribution[]) => void;
  onDebts: (items: Debt[]) => void;
  onRakuten: (items: RakutenEntry[]) => void;
  onDining: (items: DiningEntry[]) => void;
  onDiningMeta: (items: DiningMonthMeta[]) => void;
  onBalances: (balances: Balances) => void;
  onSettings: (settings: HouseholdSettings) => void;
  onError: (err: Error) => void;
}): () => void {
  if (!db) return () => {};

  const unsub1 = onSnapshot(
    householdCol('expenses'),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Expense, 'id'>) }));
      handlers.onExpenses(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub2 = onSnapshot(
    householdCol('contributions'),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Contribution, 'id'>) }));
      handlers.onContributions(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub3 = onSnapshot(
    householdCol('debts'),
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Debt, 'id'>) }));
      handlers.onDebts(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub4 = onSnapshot(
    householdCol('rakuten'),
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<RakutenEntry, 'id'>),
      }));
      handlers.onRakuten(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub5 = onSnapshot(
    householdCol('dining'),
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DiningEntry, 'id'>),
      }));
      handlers.onDining(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub6 = onSnapshot(
    householdCol('diningMeta'),
    (snap) => {
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DiningMonthMeta, 'id'>),
      }));
      handlers.onDiningMeta(items);
    },
    (err) => handlers.onError(err),
  );

  const unsub7 = onSnapshot(
    balancesDoc(),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<Balances>;
        handlers.onBalances({
          rakutenBank: typeof data.rakutenBank === 'number' ? data.rakutenBank : 0,
          cash: typeof data.cash === 'number' ? data.cash : 0,
          updatedAt: data.updatedAt ?? 0,
          updatedBy: data.updatedBy ?? '',
        });
      } else {
        handlers.onBalances({ rakutenBank: 0, cash: 0, updatedAt: 0, updatedBy: '' });
      }
    },
    (err) => handlers.onError(err),
  );

  const unsub8 = onSnapshot(
    settingsDoc(),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<HouseholdSettings>;
        handlers.onSettings({
          names: { ...DEFAULT_SETTINGS.names, ...(data.names || {}) },
          customCategories: data.customCategories || [],
          defaultDeposits: {
            ...DEFAULT_SETTINGS.defaultDeposits,
            ...(data.defaultDeposits || {}),
          },
          diningMonthlyBudget:
            typeof data.diningMonthlyBudget === 'number'
              ? data.diningMonthlyBudget
              : DEFAULT_SETTINGS.diningMonthlyBudget,
        });
      } else {
        handlers.onSettings(DEFAULT_SETTINGS);
      }
    },
    (err) => handlers.onError(err),
  );

  return () => {
    unsub1();
    unsub2();
    unsub3();
    unsub4();
    unsub5();
    unsub6();
    unsub7();
    unsub8();
  };
}

export async function fbSaveExpenseWithDebt(
  expense: Omit<Expense, 'id' | 'linkedDebtId' | 'createdAt' | 'createdBy'> & { id?: string },
  existing: Expense | undefined,
  categoryLabel: string,
  userEmail: string,
): Promise<void> {
  if (!db) throw new Error('Firestore not initialized.');
  const batch = writeBatch(db);
  const expId = existing?.id || expense.id || makeId('exp');
  const shouldLinkDebt = expense.paidBy !== 'wallet' && expense.isNecessary;
  let linkedDebtId: string | null = existing?.linkedDebtId ?? null;

  if (shouldLinkDebt) {
    const debtId = linkedDebtId || makeId('debt');
    linkedDebtId = debtId;
    const debtRef = householdDoc('debts', debtId);
    const noteText = expense.note.trim()
      ? `${expense.note.trim()} (${categoryLabel})`
      : `${categoryLabel} bill`;

    if (existing?.linkedDebtId) {
      // Preserve existing settled state and origin metadata when updating a linked debt
      batch.set(
        debtRef,
        {
          year: expense.year,
          from: 'wallet',
          to: expense.paidBy,
          amount: expense.amount,
          date: expense.date,
          note: noteText,
          sourceExpenseId: expId,
        },
        { merge: true },
      );
    } else {
      const debtPayload: Omit<Debt, 'id'> = {
        year: expense.year,
        from: 'wallet',
        to: expense.paidBy,
        amount: expense.amount,
        date: expense.date,
        note: noteText,
        settled: false,
        settledAt: null,
        settledYear: null,
        sourceExpenseId: expId,
        createdAt: existing?.createdAt ?? Date.now(),
        createdBy: existing?.createdBy ?? userEmail,
      };
      batch.set(debtRef, debtPayload);
    }
  } else if (linkedDebtId) {
    batch.delete(householdDoc('debts', linkedDebtId));
    linkedDebtId = null;
  }

  const expPayload: Omit<Expense, 'id'> = {
    year: expense.year,
    month: expense.month,
    categoryId: expense.categoryId,
    amount: expense.amount,
    paidBy: expense.paidBy,
    isNecessary: expense.isNecessary,
    date: expense.date,
    note: expense.note.trim(),
    linkedDebtId,
    createdAt: existing?.createdAt ?? Date.now(),
    createdBy: existing?.createdBy ?? userEmail,
  };
  batch.set(householdDoc('expenses', expId), expPayload);
  await batch.commit();
}

export async function fbDeleteExpense(expense: Expense): Promise<void> {
  if (!db) throw new Error('Firestore not initialized.');
  const batch = writeBatch(db);
  batch.delete(householdDoc('expenses', expense.id));
  if (expense.linkedDebtId) {
    batch.delete(householdDoc('debts', expense.linkedDebtId));
  }
  await batch.commit();
}

export async function fbSaveContribution(
  contrib: Omit<Contribution, 'id' | 'createdAt' | 'createdBy'>,
  existing: Contribution | undefined,
  userEmail: string,
): Promise<void> {
  const id = existing?.id || makeId('con');
  const payload: Omit<Contribution, 'id'> = {
    ...contrib,
    note: contrib.note.trim(),
    createdAt: existing?.createdAt ?? Date.now(),
    createdBy: existing?.createdBy ?? userEmail,
  };
  await setDoc(householdDoc('contributions', id), payload);
}

export async function fbDeleteContribution(id: string): Promise<void> {
  await deleteDoc(householdDoc('contributions', id));
}

export async function fbSaveDebt(
  debt: Omit<Debt, 'id' | 'settled' | 'settledAt' | 'settledYear' | 'sourceExpenseId' | 'createdAt' | 'createdBy'>,
  existing: Debt | undefined,
  userEmail: string,
): Promise<void> {
  const id = existing?.id || makeId('debt');
  const payload: Omit<Debt, 'id'> = {
    ...debt,
    note: debt.note.trim(),
    settled: existing?.settled ?? false,
    settledAt: existing?.settledAt ?? null,
    settledYear: existing?.settledYear ?? null,
    sourceExpenseId: existing?.sourceExpenseId ?? null,
    createdAt: existing?.createdAt ?? Date.now(),
    createdBy: existing?.createdBy ?? userEmail,
  };
  await setDoc(householdDoc('debts', id), payload);
}

export async function fbToggleDebtSettled(debt: Debt, currentYear: number): Promise<void> {
  const nextSettled = !debt.settled;
  await updateDoc(householdDoc('debts', debt.id), {
    settled: nextSettled,
    settledAt: nextSettled ? Date.now() : null,
    settledYear: nextSettled ? currentYear : null,
  });
}

export async function fbDeleteDebt(id: string): Promise<void> {
  await deleteDoc(householdDoc('debts', id));
}

export async function fbSaveRakuten(
  year: number,
  month: number,
  amount: number,
  note: string,
  userEmail: string,
): Promise<void> {
  const id = `${year}-${String(month + 1).padStart(2, '0')}`;
  const payload: Omit<RakutenEntry, 'id'> = {
    year,
    month,
    amount,
    note: note.trim(),
    updatedAt: Date.now(),
    updatedBy: userEmail,
  };
  await setDoc(householdDoc('rakuten', id), payload);
}

export async function fbDeleteRakuten(id: string): Promise<void> {
  await deleteDoc(householdDoc('rakuten', id));
}

export async function fbSaveDining(
  data: Omit<DiningEntry, 'id' | 'createdAt' | 'createdBy'>,
  existing: DiningEntry | undefined,
  userEmail: string,
): Promise<void> {
  const id = existing?.id || makeId('din');
  const payload: Omit<DiningEntry, 'id'> = {
    ...data,
    note: data.note.trim(),
    createdAt: existing?.createdAt ?? Date.now(),
    createdBy: existing?.createdBy ?? userEmail,
  };
  await setDoc(householdDoc('dining', id), payload);
}

export async function fbDeleteDining(id: string): Promise<void> {
  await deleteDoc(householdDoc('dining', id));
}

export async function fbSaveDiningMonthAction(
  year: number,
  month: number,
  action: DiningMonthAction,
  userEmail: string,
): Promise<void> {
  const id = `${year}-${String(month + 1).padStart(2, '0')}`;
  const payload: Omit<DiningMonthMeta, 'id'> = {
    year,
    month,
    action,
    updatedAt: Date.now(),
    updatedBy: userEmail,
  };
  await setDoc(householdDoc('diningMeta', id), payload);
}

export async function fbSaveBalances(balances: Balances): Promise<void> {
  await setDoc(balancesDoc(), balances);
}

export async function fbSaveSettings(settings: HouseholdSettings): Promise<void> {
  await setDoc(settingsDoc(), settings, { merge: true });
}
