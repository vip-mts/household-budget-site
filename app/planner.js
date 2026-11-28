// Monthly budget planner: editable income and per-category budgets
// with live totals, remaining balance and per-category progress.

import {
  CATEGORIES, loadIncome, loadBudget, loadExpenses,
  saveIncome, saveBudget, money, moneyWhole,
  totalIncome, totalBudget, spentByCategory
} from "./data.js";

function el(id) { return document.getElementById(id); }

export function renderPlanner() {
  const income = loadIncome();
  const budget = loadBudget();
  const expenses = loadExpenses();
  const spent = spentByCategory(expenses);

  const incomeList = el("income-list");
  incomeList.innerHTML = "";
  income.forEach((row, i) => {
    const wrap = document.createElement("div");
    wrap.className = "form-row";
    const sourceLabel = document.createElement("label");
    sourceLabel.textContent = "Income source " + (i + 1);
    const sourceInput = document.createElement("input");
    sourceInput.type = "text";
    sourceInput.value = row.source;
    sourceInput.setAttribute("aria-label", "Income source " + (i + 1));
    sourceInput.addEventListener("input", () => {
      row.source = sourceInput.value;
      saveIncome(income);
    });
    const amountLabel = document.createElement("label");
    amountLabel.textContent = "Amount per month ($)";
    const amountInput = document.createElement("input");
    amountInput.type = "number";
    amountInput.min = "0";
    amountInput.step = "1";
    amountInput.value = row.amount;
    amountInput.setAttribute("aria-label", "Income amount " + (i + 1));
    amountInput.addEventListener("input", () => {
      row.amount = Number(amountInput.value) || 0;
      saveIncome(income);
      updatePlannerTotals();
    });
    const left = document.createElement("div");
    left.append(sourceLabel, sourceInput);
    const right = document.createElement("div");
    right.append(amountLabel, amountInput);
    wrap.append(left, right);
    incomeList.appendChild(wrap);
  });

  const catList = el("category-list");
  catList.innerHTML = "";
  for (const cat of CATEGORIES) {
    const row = document.createElement("div");
    row.className = "budget-row";
    const name = document.createElement("div");
    const nameB = document.createElement("div");
    nameB.className = "cat-name";
    nameB.textContent = cat.name;
    const note = document.createElement("div");
    note.className = "cat-note";
    note.textContent = cat.note;
    name.append(nameB, note);
    const inputCell = document.createElement("div");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.value = budget[cat.key] || 0;
    input.setAttribute("aria-label", cat.name + " budget in dollars");
    input.addEventListener("input", () => {
      budget[cat.key] = Number(input.value) || 0;
      saveBudget(budget);
      updatePlannerTotals();
      renderPlannerBars();
    });
    inputCell.appendChild(input);
    const spentCell = document.createElement("div");
    spentCell.textContent = "Spent " + money(spent[cat.key] || 0);
    const barCell = document.createElement("div");
    renderPlannerBarInto(barCell, cat, budget[cat.key] || 0, spent[cat.key] || 0);
    row.append(name, inputCell, spentCell, barCell);
    catList.appendChild(row);
  }
  updatePlannerTotals();
}

function renderPlannerBarInto(cell, cat, budgeted, spentAmount) {
  const pct = budgeted > 0 ? Math.min(100, Math.round((spentAmount / budgeted) * 100)) : 0;
  const bar = document.createElement("div");
  bar.className = "bar";
  const fill = document.createElement("i");
  fill.style.width = pct + "%";
  if (spentAmount > budgeted) fill.className = "over";
  else if (pct >= 80) fill.className = "near";
  bar.appendChild(fill);
  const label = document.createElement("div");
  label.className = "pct";
  label.textContent = pct + "% of budget";
  if (spentAmount > budgeted) {
    const over = document.createElement("span");
    over.className = "over-tag";
    over.textContent = " — over by " + money(spentAmount - budgeted);
    label.appendChild(over);
  }
  cell.append(bar, label);
}

export function renderPlannerBars() {
  const budget = loadBudget();
  const spent = spentByCategory(loadExpenses());
  const catList = el("category-list");
  if (!catList) return;
  const rows = catList.querySelectorAll(".budget-row");
  CATEGORIES.forEach((cat, i) => {
    const row = rows[i];
    if (!row) return;
    const barCell = row.children[3];
    barCell.innerHTML = "";
    renderPlannerBarInto(barCell, cat, budget[cat.key] || 0, spent[cat.key] || 0);
    row.children[2].textContent = "Spent " + money(spent[cat.key] || 0);
  });
}

export function updatePlannerTotals() {
  const income = loadIncome();
  const budget = loadBudget();
  const inc = totalIncome(income);
  const bud = totalBudget(budget);
  const remaining = inc - bud;
  el("planner-income-total").textContent = moneyWhole(inc);
  el("planner-budget-total").textContent = moneyWhole(bud);
  el("planner-remaining").textContent = moneyWhole(remaining);
  const note = el("planner-note");
  const spent = totalBudget(spentByCategory(loadExpenses()));
  if (remaining < 0) {
    note.className = "callout warn";
    note.textContent = "Your planned spending is " + moneyWhole(-remaining) +
      " over your income. Trim a category or two — dining out and fun are usually the easiest to cut.";
  } else if (remaining === 0) {
    note.className = "callout";
    note.textContent = "Every dollar has a job. Nice — but leave a little slack for surprises if you can.";
  } else {
    note.className = "callout good";
    note.textContent = "You have " + moneyWhole(remaining) +
      " unassigned each month. Give it a job: extra savings, the holiday fund, or paying down a debt.";
  }
  const spentEl = el("planner-spent-total");
  if (spentEl) spentEl.textContent = moneyWhole(spent);
}

export function bindPlannerActions(onReset) {
  el("add-income-btn").addEventListener("click", () => {
    const income = loadIncome();
    income.push({ source: "New income", amount: 0 });
    saveIncome(income);
    renderPlanner();
  });
  el("reset-planner-btn").addEventListener("click", () => {
    if (window.confirm("Reset the planner, expenses and goals to the Marlowe example? Your edits will be lost.")) {
      onReset();
    }
  });
}
