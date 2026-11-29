// HomeLedger data: the household's November 2026 money, kept in one place.
// Every figure on the site is computed from these records, never typed twice.
// The household edits its own copy: changes are saved in the browser's local
// storage, and a fresh browser starts again from this seed data below.

export const MONTH_LABEL = 'November 2026';
export const MONTH_KEY = '2026-11';

// October 2026, kept only so the Reports page can compare the two months.
export const LAST_MONTH = { income: 5620.0, spent: 3580.4 };

export const CATEGORIES = {
  Housing: { color: '#1d5c43', icon: '⌂' },
  Groceries: { color: '#2e7d52', icon: '◉' },
  Utilities: { color: '#b7791f', icon: '≋' },
  Transport: { color: '#2b6cb0', icon: '➤' },
  'Dining Out': { color: '#c05621', icon: '✦' },
  Entertainment: { color: '#6b46c1', icon: '♪' },
  Health: { color: '#b83280', icon: '+' },
  Kids: { color: '#0e7490', icon: '♥' },
  Shopping: { color: '#4a5568', icon: '▣' },
  Subscriptions: { color: '#718096', icon: '↻' },
  Income: { color: '#1d5c43', icon: '$' },
};

export const BUDGETS = {
  Housing: 1450,
  Groceries: 750,
  Utilities: 280,
  Transport: 220,
  'Dining Out': 180,
  Entertainment: 120,
  Health: 150,
  Kids: 200,
  Shopping: 200,
  Subscriptions: 60,
};

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Paycheck — November salary', category: 'Income', type: 'income', amount: 4800.0 },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Court apartment', category: 'Housing', type: 'expense', amount: 1450.0 },
  { id: 't03', date: '2026-11-02', description: 'Weekly groceries — FreshMart', category: 'Groceries', type: 'expense', amount: 186.4 },
  { id: 't04', date: '2026-11-03', description: 'Electric bill — City Power', category: 'Utilities', type: 'expense', amount: 96.2 },
  { id: 't05', date: '2026-11-04', description: 'Bus pass — monthly', category: 'Transport', type: 'expense', amount: 78.0 },
  { id: 't06', date: '2026-11-05', description: 'Pizza night — Tony’s', category: 'Dining Out', type: 'expense', amount: 42.5 },
  { id: 't07', date: '2026-11-05', description: 'Freelance design work', category: 'Income', type: 'income', amount: 650.0 },
  { id: 't08', date: '2026-11-06', description: 'Kids’ school lunch top-up', category: 'Kids', type: 'expense', amount: 45.0 },
  { id: 't09', date: '2026-11-07', description: 'Netflix + Spotify', category: 'Subscriptions', type: 'expense', amount: 28.98 },
  { id: 't10', date: '2026-11-08', description: 'Pharmacy — vitamins', category: 'Health', type: 'expense', amount: 32.75 },
  { id: 't11', date: '2026-11-09', description: 'Groceries — FreshMart', category: 'Groceries', type: 'expense', amount: 154.1 },
  { id: 't12', date: '2026-11-10', description: 'Petrol — Shell', category: 'Transport', type: 'expense', amount: 52.3 },
  { id: 't13', date: '2026-11-11', description: 'Cinema — family movie night', category: 'Entertainment', type: 'expense', amount: 38.0 },
  { id: 't14', date: '2026-11-12', description: 'New shoes for Mia', category: 'Shopping', type: 'expense', amount: 64.99 },
  { id: 't15', date: '2026-11-12', description: 'Tax refund', category: 'Income', type: 'income', amount: 280.0 },
  { id: 't16', date: '2026-11-13', description: 'Water bill', category: 'Utilities', type: 'expense', amount: 41.6 },
  { id: 't17', date: '2026-11-14', description: 'Takeaway Thai', category: 'Dining Out', type: 'expense', amount: 36.8 },
  { id: 't18', date: '2026-11-15', description: 'Groceries — FreshMart', category: 'Groceries', type: 'expense', amount: 172.25 },
  { id: 't19', date: '2026-11-16', description: 'Internet bill', category: 'Utilities', type: 'expense', amount: 59.0 },
  { id: 't20', date: '2026-11-17', description: 'Gym membership', category: 'Health', type: 'expense', amount: 35.0 },
  { id: 't21', date: '2026-11-18', description: 'Kids’ books', category: 'Kids', type: 'expense', amount: 27.4 },
  { id: 't22', date: '2026-11-19', description: 'Coffee & cake — Corner Café', category: 'Dining Out', type: 'expense', amount: 18.6 },
  { id: 't23', date: '2026-11-20', description: 'Groceries — FreshMart', category: 'Groceries', type: 'expense', amount: 148.9 },
  { id: 't24', date: '2026-11-20', description: 'Interest — savings account', category: 'Income', type: 'income', amount: 18.5 },
  { id: 't25', date: '2026-11-21', description: 'Board game night snacks', category: 'Entertainment', type: 'expense', amount: 24.15 },
  { id: 't26', date: '2026-11-22', description: 'Winter jackets (2)', category: 'Shopping', type: 'expense', amount: 119.5 },
  { id: 't27', date: '2026-11-23', description: 'Petrol — Shell', category: 'Transport', type: 'expense', amount: 48.75 },
  { id: 't28', date: '2026-11-24', description: 'Dentist check-up', category: 'Health', type: 'expense', amount: 85.0 },
  { id: 't29', date: '2026-11-25', description: 'Groceries — FreshMart', category: 'Groceries', type: 'expense', amount: 163.55 },
  { id: 't30', date: '2026-11-26', description: 'School trip fee', category: 'Kids', type: 'expense', amount: 60.0 },
  { id: 't31', date: '2026-11-27', description: 'Phone plan', category: 'Utilities', type: 'expense', amount: 45.0 },
  { id: 't32', date: '2026-11-28', description: 'Family dinner out', category: 'Dining Out', type: 'expense', amount: 74.3 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350, note: 'Six months of essentials, for the unexpected.' },
  { id: 'g2', name: 'Family holiday — seaside', target: 2500, saved: 1180, note: 'A week by the sea next summer.' },
  { id: 'g3', name: 'New washing machine', target: 900, saved: 640, note: 'The old one leaks a little more every month.' },
  { id: 'g4', name: 'Mia’s bike', target: 320, saved: 210, note: 'Her birthday is in February.' },
];

const STORE_KEY = 'homeledger-v1';

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    budgets: { ...BUDGETS },
  };
}

export const state = loadStored() ?? freshState();

export function saveState() {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

export function resetState() {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.budgets = fresh.budgets;
  saveState();
}

let nextId = 100;
export function newId(prefix) {
  nextId += 1;
  return `${prefix}${nextId}`;
}

// ---- sums the views read ----

export function totals() {
  let income = 0;
  let spent = 0;
  for (const t of state.transactions) {
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent, rate: income > 0 ? (income - spent) / income : 0 };
}

export function spentByCategory() {
  const out = {};
  for (const name of Object.keys(CATEGORIES)) out[name] = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense' && Object.hasOwn(out, t.category)) out[t.category] += t.amount;
  }
  return out;
}

export function sortedTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[m - 1]} ${d}`;
}
