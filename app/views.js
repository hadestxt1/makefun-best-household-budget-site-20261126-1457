// HomeLedger views: one render function per page. Each returns HTML for the
// page's sections, with real figures from data.js, and every button on the
// page does something — main.js wires the controls after the HTML lands.

import { CATEGORIES, LAST_MONTH, MONTH_LABEL, money, shortDate, sortedTransactions, spentByCategory, state, totals } from './data.js';
import { categoryBars, compareBars, donut } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function categoryChip(category) {
  const c = CATEGORIES[category] ?? CATEGORIES.Shopping;
  return `<span class="chip" style="--chip:${c.color}"><span class="chip-dot"></span>${esc(category)}</span>`;
}

function budgetBar(spent, budget) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const over = spent > budget;
  const cls = over ? 'bar-fill over' : pct > 80 ? 'bar-fill warm' : 'bar-fill';
  return `<div class="bar-track"><div class="${cls}" style="width:${Math.min(pct, 100).toFixed(1)}%"></div></div>
    <div class="bar-meta"><span>${money(spent)} of ${money(budget)}</span><span class="${over ? 'over-text' : ''}">${pct.toFixed(0)}%${over ? ' — over budget' : ''}</span></div>`;
}

function transactionRows(list) {
  return list
    .map(
      (t) => `<tr>
        <td>${shortDate(t.date)}</td>
        <td>${esc(t.description)}</td>
        <td>${categoryChip(t.category)}</td>
        <td class="amount ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
        <td class="row-actions"><button type="button" class="btn small" data-edit-tx="${t.id}">Edit</button>
        <button type="button" class="btn small danger" data-delete-tx="${t.id}">Delete</button></td>
      </tr>`,
    )
    .join('');
}

function addTransactionForm() {
  const options = Object.keys(CATEGORIES)
    .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
    .join('');
  return `<form id="add-tx-form" class="card form-card">
    <h3>Add a transaction</h3>
    <div class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-29" required></label>
      <label>Description <input type="text" name="description" placeholder="e.g. Weekly groceries" maxlength="80" required></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
    </div>
    <button type="submit" class="btn primary">Add transaction</button>
    <p class="form-note" id="add-tx-note" role="status"></p>
  </form>`;
}

// ---- Dashboard ----

export function viewDashboard() {
  const t = totals();
  const byCat = spentByCategory();
  const parts = Object.keys(CATEGORIES)
    .filter((c) => c !== 'Income')
    .map((c) => ({ label: c, value: byCat[c], color: CATEGORIES[c].color }));
  const recent = sortedTransactions().slice(0, 5);
  const topBudgets = Object.keys(state.budgets)
    .map((c) => ({ name: c, spent: byCat[c] ?? 0, budget: state.budgets[c] }))
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget)
    .slice(0, 4);
  const goals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 3);
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">${MONTH_LABEL} · The Hartono household</p>
      <h1>Every dollar has a job.</h1>
      <p class="lede">HomeLedger keeps the household's money in one calm place: what came in, what went out, what each category may still spend, and what the family is saving for.</p>
    </div>
    <div class="hero-card card">
      <p class="card-label">Money left this month</p>
      <p class="hero-amount">${money(t.left)}</p>
      <p class="hero-sub">of ${money(t.income)} income · ${money(t.spent)} spent</p>
      <a class="btn primary" href="#/transactions">Add a transaction</a>
    </div>
  </section>

  <section class="stat-grid" aria-label="Month summary">
    <div class="card stat"><p class="card-label">Income</p><p class="stat-value">${money(t.income)}</p><p class="stat-sub">Salary, freelance, refund &amp; interest</p></div>
    <div class="card stat"><p class="card-label">Spent</p><p class="stat-value">${money(t.spent)}</p><p class="stat-sub">${state.transactions.filter((x) => x.type === 'expense').length} expenses</p></div>
    <div class="card stat"><p class="card-label">Left to spend</p><p class="stat-value">${money(t.left)}</p><p class="stat-sub">Before the month ends</p></div>
    <div class="card stat"><p class="card-label">Savings rate</p><p class="stat-value">${(t.rate * 100).toFixed(0)}%</p><p class="stat-sub">of income kept this month</p></div>
  </section>

  <section class="two-col">
    <div class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donut(parts, t.spent)}</div>
      <ul class="legend">${parts
        .filter((p) => p.value > 0)
        .sort((a, b) => b.value - a.value)
        .map((p) => `<li><span class="legend-dot" style="background:${p.color}"></span>${p.label}<span class="legend-value">${money(p.value)}</span></li>`)
        .join('')}</ul>
      <p class="card-link"><a href="#/reports">See the full report →</a></p>
    </div>
    <div class="card">
      <h2>Budgets to watch</h2>
      ${topBudgets.map((b) => `<div class="budget-line"><div class="budget-line-head"><span>${b.name}</span></div>${budgetBar(b.spent, b.budget)}</div>`).join('')}
      <p class="card-link"><a href="#/budgets">Manage all budgets →</a></p>
      <h2 class="subhead">Saving for</h2>
      ${goals.map((g) => `<div class="goal-line"><div class="goal-line-head"><span>${esc(g.name)}</span><span>${money(g.saved)} of ${money(g.target)}</span></div><div class="bar-track"><div class="bar-fill" style="width:${((g.saved / g.target) * 100).toFixed(1)}%"></div></div></div>`).join('')}
      <p class="card-link"><a href="#/goals">All savings goals →</a></p>
    </div>
  </section>

  <section class="card">
    <h2>Recent transactions</h2>
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
      <tbody>${transactionRows(recent)}</tbody>
    </table></div>
    <p class="card-link"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
  </section>
  ${addTransactionForm()}`;
}

// ---- Transactions ----

export function viewTransactions(filter) {
  const list = sortedTransactions().filter((t) => {
    if (filter.type !== 'all' && t.type !== filter.type) return false;
    if (filter.category !== 'all' && t.category !== filter.category) return false;
    if (filter.query && !t.description.toLowerCase().includes(filter.query)) return false;
    return true;
  });
  const catOptions = ['all', ...Object.keys(CATEGORIES)]
    .map((c) => `<option value="${esc(c)}" ${filter.category === c ? 'selected' : ''}>${c === 'all' ? 'All categories' : esc(c)}</option>`)
    .join('');
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH_LABEL}</p><h1>Transactions</h1>
    <p class="lede">Every dollar in and out, in one list. Add, edit or delete — the dashboard, budgets and reports update at once.</p></div>
  </section>
  <section class="card filters">
    <label>Search <input type="search" id="filter-query" placeholder="Search descriptions…" value="${esc(filter.query)}"></label>
    <label>Type <select id="filter-type"><option value="all" ${filter.type === 'all' ? 'selected' : ''}>All</option><option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Expenses</option><option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option></select></label>
    <label>Category <select id="filter-category">${catOptions}</select></label>
    <p class="filter-count" role="status">${list.length} of ${state.transactions.length} transactions</p>
  </section>
  <section class="card">
    <div class="table-wrap"><table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
      <tbody>${list.length > 0 ? transactionRows(list) : '<tr><td colspan="5" class="empty">Nothing matches these filters. Try clearing the search.</td></tr>'}</tbody>
    </table></div>
  </section>
  ${addTransactionForm()}`;
}

// ---- Budgets ----

export function viewBudgets() {
  const byCat = spentByCategory();
  const rows = Object.keys(state.budgets).map((c) => ({ name: c, spent: byCat[c] ?? 0, budget: state.budgets[c] }));
  const totalBudget = rows.reduce((s, r) => s + r.budget, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const over = rows.filter((r) => r.spent > r.budget);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH_LABEL}</p><h1>Monthly budgets</h1>
    <p class="lede">A limit for each category, set at the start of the month. Change a limit any time — the bar and the dashboard follow.</p></div>
    <div class="card page-summary"><p class="card-label">Total budget</p><p class="stat-value">${money(totalBudget)}</p><p class="stat-sub">${money(totalSpent)} spent · ${money(totalBudget - totalSpent)} still planned</p></div>
  </section>
  ${over.length > 0 ? `<p class="notice">⚠ ${over.map((r) => `${r.name} is ${money(r.spent - r.budget)} over`).join('; ')}. Trim next week’s spending there, or raise the limit on purpose.</p>` : ''}
  <section class="budget-grid">
    ${rows
      .map(
        (r) => `<article class="card budget-card">
          <div class="budget-card-head"><h2>${r.name}</h2><span class="chip" style="--chip:${CATEGORIES[r.name].color}"><span class="chip-dot"></span>${CATEGORIES[r.name].icon}</span></div>
          ${budgetBar(r.spent, r.budget)}
          <form class="budget-edit" data-budget-form="${esc(r.name)}">
            <label>Monthly limit ($) <input type="number" name="limit" min="0" step="1" value="${r.budget}" required></label>
            <button type="submit" class="btn small">Save limit</button>
          </form>
        </article>`,
      )
      .join('')}
  </section>
  <section class="card">
    <h2>How limits are set</h2>
    <p>Each limit starts from last month’s real spending, rounded to a number the household can keep. Groceries run high this month — five weekly shops came to ${money(byCat.Groceries)} against a ${money(state.budgets.Groceries)} limit — so next month’s limit gets a second look on the Reports page.</p>
  </section>`;
}

// ---- Goals ----

export function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <section class="page-head">
    <div><p class="eyebrow">Saving, on purpose</p><h1>Savings goals</h1>
    <p class="lede">Money set aside for something named. Add what you can, when you can — the bar moves the same day.</p></div>
    <div class="card page-summary"><p class="card-label">Saved across all goals</p><p class="stat-value">${money(totalSaved)}</p><p class="stat-sub">of ${money(totalTarget)} planned · ${((totalSaved / totalTarget) * 100).toFixed(0)}% there</p></div>
  </section>
  <section class="goal-grid">
    ${state.goals
      .map(
        (g) => `<article class="card goal-card">
          <h2>${esc(g.name)}</h2>
          <p class="goal-note">${esc(g.note)}</p>
          <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${((g.saved / g.target) * 100).toFixed(0)}%</p>
          <div class="bar-track big"><div class="bar-fill" style="width:${Math.min((g.saved / g.target) * 100, 100).toFixed(1)}%"></div></div>
          <p class="goal-left">${money(Math.max(g.target - g.saved, 0))} to go</p>
          <form class="goal-add" data-goal-form="${g.id}">
            <label>Add funds ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
            <button type="submit" class="btn small primary">Add funds</button>
          </form>
        </article>`,
      )
      .join('')}
  </section>
  <section>
    <form id="new-goal-form" class="card form-card">
      <h3>Start a new goal</h3>
      <div class="form-grid">
        <label>Goal name <input type="text" name="name" placeholder="e.g. New sofa" maxlength="60" required></label>
        <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>
        <label>Already saved ($) <input type="number" name="saved" min="0" step="0.01" value="0" required></label>
      </div>
      <button type="submit" class="btn primary">Create goal</button>
      <p class="form-note" id="new-goal-note" role="status"></p>
    </form>
  </section>`;
}

// ---- Reports ----

export function viewReports() {
  const t = totals();
  const byCat = spentByCategory();
  const parts = Object.keys(CATEGORIES)
    .filter((c) => c !== 'Income')
    .map((c) => ({ label: c, value: byCat[c], color: CATEGORIES[c].color }));
  const biggest = [...parts].sort((a, b) => b.value - a.value)[0];
  const spentChange = ((t.spent - LAST_MONTH.spent) / LAST_MONTH.spent) * 100;
  const incomeChange = ((t.income - LAST_MONTH.income) / LAST_MONTH.income) * 100;
  const maxBar = Math.max(t.spent, LAST_MONTH.spent);
  return `
  <section class="page-head">
    <div><p class="eyebrow">${MONTH_LABEL} · vs October 2026</p><h1>Monthly report</h1>
    <p class="lede">The month in numbers: what changed since October, where the money went, and what to do about it next month.</p></div>
  </section>
  <section class="stat-grid" aria-label="Month comparison">
    <div class="card stat"><p class="card-label">Income</p><p class="stat-value">${money(t.income)}</p><p class="stat-sub">${incomeChange >= 0 ? '▲' : '▼'} ${Math.abs(incomeChange).toFixed(1)}% vs October (${money(LAST_MONTH.income)})</p></div>
    <div class="card stat"><p class="card-label">Spent</p><p class="stat-value">${money(t.spent)}</p><p class="stat-sub">${spentChange >= 0 ? '▲' : '▼'} ${Math.abs(spentChange).toFixed(1)}% vs October (${money(LAST_MONTH.spent)})</p></div>
    <div class="card stat"><p class="card-label">Left over</p><p class="stat-value">${money(t.left)}</p><p class="stat-sub">October left ${money(LAST_MONTH.income - LAST_MONTH.spent)}</p></div>
    <div class="card stat"><p class="card-label">Biggest category</p><p class="stat-value">${biggest.label}</p><p class="stat-sub">${money(biggest.value)} · ${((biggest.value / t.spent) * 100).toFixed(0)}% of spending</p></div>
  </section>
  <section class="two-col">
    <div class="card">
      <h2>Spending vs last month</h2>
      ${compareBars(t.spent, LAST_MONTH.spent, maxBar)}
      <p class="report-note">Spending fell ${money(LAST_MONTH.spent - t.spent)} from October, mostly because October carried a car repair the household has not repeated.</p>
    </div>
    <div class="card">
      <h2>Income vs spending</h2>
      ${compareBars(t.income, t.spent, Math.max(t.income, t.spent))}
      <p class="report-note">Income covers spending ${((t.income / t.spent)).toFixed(2)} times over. The ${money(t.left)} left is split between the emergency fund and the holiday goal.</p>
    </div>
  </section>
  <section class="card">
    <h2>Spending by category</h2>
    ${categoryBars(parts)}
    <p class="report-note">Housing is fixed at ${money(byCat.Housing)}. After that, groceries lead the flexible spending — and ran ${money(byCat.Groceries - state.budgets.Groceries)} over their limit.</p>
  </section>
  <section class="card">
    <h2>What to do next month</h2>
    <ol class="actions">
      <li><strong>Raise the groceries limit to ${money(850)}.</strong> Five shops came to ${money(byCat.Groceries)}; the ${money(state.budgets.Groceries)} limit was set from a four-shop month and no longer fits.</li>
      <li><strong>Keep dining out at ${money(state.budgets['Dining Out'])}.</strong> It landed at ${money(byCat['Dining Out'])}, just inside the limit, with one family dinner still to enjoy.</li>
      <li><strong>Move ${money(400)} to the emergency fund on payday.</strong> At ${money(state.goals.find((g) => g.id === 'g1').saved)} of ${money(state.goals.find((g) => g.id === 'g1').target)}, it is ${((state.goals.find((g) => g.id === 'g1').saved / state.goals.find((g) => g.id === 'g1').target) * 100).toFixed(0)}% funded.</li>
      <li><strong>Review the ${money(byCat.Subscriptions)} of subscriptions.</strong> Two streaming services and a music plan — check nobody pays for one the household stopped watching.</li>
    </ol>
  </section>`;
}
