// HomeLedger app: hash routing and the wiring that makes every control work.
// Routes: #/ dashboard, #/transactions, #/budgets, #/goals, #/reports.
// All state lives in data.js; every change saves, then re-renders the page.

import { CATEGORIES, newId, resetState, saveState, state } from './data.js';
import { viewBudgets, viewDashboard, viewGoals, viewReports, viewTransactions } from './views.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.nav a')];
let filter = { type: 'all', category: 'all', query: '' };
let editId = null;

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0];
  if (path === '/transactions') return { name: 'transactions', render: () => viewTransactions(filter) };
  if (path === '/budgets') return { name: 'budgets', render: viewBudgets };
  if (path === '/goals') return { name: 'goals', render: viewGoals };
  if (path === '/reports') return { name: 'reports', render: viewReports };
  return { name: 'dashboard', render: viewDashboard };
}

function render() {
  const current = route();
  app.innerHTML = current.render();
  for (const link of navLinks) {
    const href = link.getAttribute('href') ?? '';
    link.classList.toggle('active', href === '#/' + (current.name === 'dashboard' ? '' : current.name));
  }
  window.scrollTo(0, 0);
}

function rerender() {
  render();
}

function note(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function readTransactionForm(form) {
  const data = new FormData(form);
  const amount = Number(data.get('amount'));
  const description = String(data.get('description') ?? '').trim();
  const date = String(data.get('date') ?? '');
  const category = String(data.get('category') ?? 'Groceries');
  const type = String(data.get('type') ?? 'expense') === 'income' ? 'income' : 'expense';
  if (!description || !date || !Number.isFinite(amount) || amount <= 0) return null;
  if (!Object.hasOwn(CATEGORIES, category)) return null;
  return { date, description, category, type, amount: Math.round(amount * 100) / 100 };
}

// ---- events, delegated from the page so re-renders keep working ----

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();

  if (form.id === 'add-tx-form') {
    const values = readTransactionForm(form);
    if (!values) {
      note('add-tx-note', 'Check the fields — a description, a date and an amount over $0 are needed.');
      return;
    }
    state.transactions.push({ id: newId('t'), ...values });
    saveState();
    note('add-tx-note', `Added: ${values.description} — $${values.amount.toFixed(2)}.`);
    form.reset();
    const dateInput = form.querySelector('input[name="date"]');
    if (dateInput) dateInput.value = '2026-11-29';
    rerender();
    note('add-tx-note', `Added: ${values.description} — $${values.amount.toFixed(2)}.`);
    return;
  }

  if (form.id === 'new-goal-form') {
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const target = Number(data.get('target'));
    const saved = Number(data.get('saved'));
    if (!name || !Number.isFinite(target) || target <= 0 || !Number.isFinite(saved) || saved < 0) {
      note('new-goal-note', 'Give the goal a name and a target over $0.');
      return;
    }
    state.goals.push({ id: newId('g'), name, target: Math.round(target * 100) / 100, saved: Math.round(saved * 100) / 100, note: 'A new goal — add funds as you save.' });
    saveState();
    rerender();
    note('new-goal-note', `Created goal: ${name}.`);
    return;
  }

  const budgetName = form.dataset.budgetForm;
  if (budgetName) {
    const limit = Number(new FormData(form).get('limit'));
    if (!Number.isFinite(limit) || limit < 0) return;
    state.budgets[budgetName] = Math.round(limit * 100) / 100;
    saveState();
    rerender();
    return;
  }

  const goalId = form.dataset.goalForm;
  if (goalId) {
    const amount = Number(new FormData(form).get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const goal = state.goals.find((g) => g.id === goalId);
    if (!goal) return;
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    saveState();
    rerender();
  }
});

app.addEventListener('click', (event) => {
  // Save first: a button that already is a save button saves its row.
  const saveButton = event.target.closest('[data-save-tx]');
  if (saveButton) {
    const id = saveButton.dataset.saveTx;
    const tx = state.transactions.find((t) => t.id === id);
    const row = saveButton.closest('tr');
    if (!tx || !row) return;
    const descInput = row.querySelector('.inline-edit[type="text"]');
    const amountInput = row.querySelector('.inline-edit.amount-input');
    const description = descInput ? descInput.value.trim() : '';
    const amount = amountInput ? Number(amountInput.value) : NaN;
    if (!description || !Number.isFinite(amount) || amount <= 0) {
      editId = null;
      rerender();
      return;
    }
    tx.description = description;
    tx.amount = Math.round(amount * 100) / 100;
    editId = null;
    saveState();
    rerender();
    return;
  }

  const target = event.target.closest('[data-edit-tx],[data-delete-tx]');
  if (!target) return;
  const id = target.dataset.editTx ?? target.dataset.deleteTx;
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return;

  if (target.dataset.deleteTx) {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    saveState();
    rerender();
    return;
  }

  // Edit: turn the row's description cell into an inline editor.
  if (editId === id) return;
  editId = id;
  const row = target.closest('tr');
  if (!row) return;
  const descCell = row.children[1];
  const amountCell = row.children[3];
  descCell.innerHTML = `<input type="text" class="inline-edit" value="${tx.description.replace(/"/g, '&quot;')}" aria-label="Description">`;
  amountCell.innerHTML = `<input type="number" class="inline-edit amount-input" min="0.01" step="0.01" value="${tx.amount}" aria-label="Amount">`;
  target.textContent = 'Save';
  target.dataset.saveTx = id;
  delete target.dataset.editTx;
  const input = descCell.querySelector('input');
  if (input) input.focus();
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'filter-query') {
    filter.query = event.target.value.trim().toLowerCase();
    refreshTransactionList();
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'filter-type') {
    filter.type = event.target.value;
    refreshTransactionList();
  }
  if (event.target.id === 'filter-category') {
    filter.category = event.target.value;
    refreshTransactionList();
  }
});

function refreshTransactionList() {
  if (route().name !== 'transactions') return;
  const queryInput = document.getElementById('filter-query');
  const selection = queryInput ? { start: queryInput.selectionStart, end: queryInput.selectionEnd } : null;
  render();
  const next = document.getElementById('filter-query');
  if (next && selection) {
    next.focus();
    next.setSelectionRange(selection.start, selection.end);
  }
}

// Reset link in the footer: back to the seed month, for a household that
// wants to start its records over.
document.addEventListener('click', (event) => {
  const reset = event.target.closest('[data-reset]');
  if (!reset) return;
  event.preventDefault();
  if (window.confirm('Reset HomeLedger to the November seed data? Your edits will be lost.')) {
    resetState();
    filter = { type: 'all', category: 'all', query: '' };
    window.location.hash = '#/';
    rerender();
  }
});

window.addEventListener('hashchange', () => {
  editId = null;
  render();
});

render();
