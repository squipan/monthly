import type { Contribution, Debt, Expense, PartyId } from '../types';

export interface DebtView {
  /** Unpaid debts created in earlier years that carry into this year */
  carriedUnpaid: Debt[];
  /** Debts created in this year */
  own: Debt[];
  /** Earlier-year debts that were settled during this year */
  carriedSettledHere: Debt[];
  /** All unpaid debts active up through this year (used for net balances) */
  activeUpToYear: Debt[];
}

export function getDebtViewForYear(debts: Debt[], year: number): DebtView {
  const carriedUnpaid = debts
    .filter((d) => d.year < year && !d.settled)
    .sort((a, b) => b.date.localeCompare(a.date));

  const carriedSettledHere = debts
    .filter((d) => d.year < year && d.settled && d.settledYear === year)
    .sort((a, b) => (b.settledAt ?? 0) - (a.settledAt ?? 0));

  const own = debts
    .filter((d) => d.year === year)
    .sort((a, b) => {
      if (a.settled !== b.settled) return a.settled ? 1 : -1;
      return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
    });

  const activeUpToYear = [...carriedUnpaid, ...own.filter((d) => !d.settled)];

  return { carriedUnpaid, own, carriedSettledHere, activeUpToYear };
}

/**
 * Positive return value => `a` owes `b`.
 * Negative return value => `b` owes `a`.
 */
export function computePairNet(activeDebts: Debt[], a: PartyId, b: PartyId): number {
  let net = 0;
  for (const d of activeDebts) {
    if (d.from === a && d.to === b) net += d.amount;
    else if (d.from === b && d.to === a) net -= d.amount;
  }
  return net;
}

export interface WalletSummary {
  totalContributions: number;
  dTotal: number;
  sTotal: number;
  walletExpenses: number;
  settledOutToPeople: number;
  settledInFromPeople: number;
  balance: number;
  /** Running balance across all years up to the selected year */
  cumulativeBalance: number;
}

export function computeWalletSummary(
  contributions: Contribution[],
  expenses: Expense[],
  debts: Debt[],
  year: number,
): WalletSummary {
  const yContribs = contributions.filter((c) => c.year === year);
  const dTotal = yContribs
    .filter((c) => c.who === 'd')
    .reduce((sum, c) => sum + c.amount, 0);
  const sTotal = yContribs
    .filter((c) => c.who === 's')
    .reduce((sum, c) => sum + c.amount, 0);
  const totalContributions = dTotal + sTotal;

  const walletExpenses = expenses
    .filter((e) => e.year === year && e.paidBy === 'wallet')
    .reduce((sum, e) => sum + e.amount, 0);

  // When a debt involving the wallet is settled in this year, cash moves in/out of the wallet
  const settledInYear = debts.filter((d) => d.settled && (d.settledYear ?? d.year) === year);
  const settledOutToPeople = settledInYear
    .filter((d) => d.from === 'wallet')
    .reduce((sum, d) => sum + d.amount, 0);
  const settledInFromPeople = settledInYear
    .filter((d) => d.to === 'wallet')
    .reduce((sum, d) => sum + d.amount, 0);

  const balance =
    totalContributions - walletExpenses - settledOutToPeople + settledInFromPeople;

  // Cumulative balance up through this year
  const cumContribs = contributions
    .filter((c) => c.year <= year)
    .reduce((sum, c) => sum + c.amount, 0);
  const cumExp = expenses
    .filter((e) => e.year <= year && e.paidBy === 'wallet')
    .reduce((sum, e) => sum + e.amount, 0);
  const cumSettled = debts.filter((d) => d.settled && (d.settledYear ?? d.year) <= year);
  const cumOut = cumSettled
    .filter((d) => d.from === 'wallet')
    .reduce((sum, d) => sum + d.amount, 0);
  const cumIn = cumSettled
    .filter((d) => d.to === 'wallet')
    .reduce((sum, d) => sum + d.amount, 0);

  return {
    totalContributions,
    dTotal,
    sTotal,
    walletExpenses,
    settledOutToPeople,
    settledInFromPeople,
    balance,
    cumulativeBalance: cumContribs - cumExp - cumOut + cumIn,
  };
}
