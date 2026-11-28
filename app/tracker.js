// Expense tracker: add, edit and delete entries, filter by category,
// persisted in localStorage. Renders the table and the category totals.

import {
  CATEGORIES, loadExpenses, saveExpenses,
  categoryName, money, totalSpent
} from "./data.js";

let editingId = null;
let currentFilter = "all";

function el(id) { return document.getElementById(id); }

export function renderTracker() {
  const expenses = loadExpenses();
  const filter = el("filter-category");
  if (filter.options.length <= 1) {
    for (const cat of CATEGORIES) {
      const opt = document.createElement("option");
      opt.value = cat.key;
      opt.textContent = cat.name;
      filter.appendChild(opt);
    }
  }
  filter.value = currentFilter;
  const list = expenses
    .filter((e) => currentFilter === "all" || e.category === currentFilter)
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const body = el("expense-rows");
  body.innerHTML = "";
  if (list.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.className = "empty";
    cell.textContent = "No expenses match this filter yet. Add one with the form above.";
    row.appendChild(cell);
    body.appendChild(row);
  }
  for (const e of list) {
    const row = document.createElement("tr");
    const dateCell = document.createElement("td");
    dateCell.textContent = e.date;
    const descCell = document.createElement("td");
    descCell.textContent = e.desc;
    const catCell = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = categoryName(e.category);
    catCell.appendChild(chip);
    const amountCell = document.createElement("td");
    amountCell.className = "num";
    amountCell.textContent = money(e.amount);
    const actionCell = document.createElement("td");
    actionCell.className = "num";
    const editBtn = document.createElement("button");
    editBtn.className = "btn small ghost";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(e.id));
    const delBtn = document.createElement("button");
    delBtn.className = "btn small danger";
    delBtn.textContent = "Delete";
    delBtn.style.marginLeft = "6px";
    delBtn.addEventListener("click", () => deleteExpense(e.id));
    actionCell.append(editBtn, delBtn);
    row.append(dateCell, descCell, catCell, amountCell, actionCell);
    body.appendChild(row);
  }
  const shown = list.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  el("tracker-shown-total").textContent = money(shown);
  el("tracker-count").textContent = list.length + " entr" + (list.length === 1 ? "y" : "ies");
  el("tracker-all-total").textContent = money(totalSpent(expenses));
  document.dispatchEvent(new CustomEvent("expenses-changed"));
}

function deleteExpense(id) {
  const expenses = loadExpenses().filter((e) => e.id !== id);
  saveExpenses(expenses);
  renderTracker();
}

function startEdit(id) {
  const expenses = loadExpenses();
  const e = expenses.find((x) => x.id === id);
  if (!e) return;
  editingId = id;
  el("exp-date").value = e.date;
  el("exp-desc").value = e.desc;
  el("exp-category").value = e.category;
  el("exp-amount").value = e.amount;
  el("expense-submit").textContent = "Save changes";
  el("expense-cancel").style.display = "";
  el("expense-form-title").textContent = "Edit expense";
  el("exp-desc").focus();
}

export function cancelEdit() {
  editingId = null;
  el("expense-form").reset();
  el("exp-date").value = "2026-11-29";
  el("expense-submit").textContent = "Add expense";
  el("expense-cancel").style.display = "none";
  el("expense-form-title").textContent = "Add an expense";
}

export function bindTracker() {
  const form = el("expense-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = Number(el("exp-amount").value);
    const desc = el("exp-desc").value.trim();
    if (!desc || !(amount > 0)) {
      el("expense-error").textContent = "Please add a short description and an amount over $0.";
      return;
    }
    el("expense-error").textContent = "";
    const expenses = loadExpenses();
    if (editingId) {
      const e = expenses.find((x) => x.id === editingId);
      if (e) {
        e.date = el("exp-date").value || e.date;
        e.desc = desc;
        e.category = el("exp-category").value;
        e.amount = amount;
      }
    } else {
      expenses.push({
        id: "e" + Date.now().toString(36),
        date: el("exp-date").value || "2026-11-29",
        desc,
        category: el("exp-category").value,
        amount
      });
    }
    saveExpenses(expenses);
    cancelEdit();
    renderTracker();
  });
  el("expense-cancel").addEventListener("click", cancelEdit);
  el("filter-category").addEventListener("change", (event) => {
    currentFilter = event.target.value;
    renderTracker();
  });
  const catSelect = el("exp-category");
  if (catSelect.options.length === 0) {
    for (const cat of CATEGORIES) {
      const opt = document.createElement("option");
      opt.value = cat.key;
      opt.textContent = cat.name;
      catSelect.appendChild(opt);
    }
  }
}
