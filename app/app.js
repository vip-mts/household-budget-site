// Hearth & Ledger — main app: hash routing, dashboard and insights.
// Wires the planner, tracker and goals modules together.

import {
  CATEGORIES, UPCOMING_BILLS, loadIncome, loadBudget, loadExpenses, loadGoals,
  resetAllData, money, moneyWhole, totalIncome, totalBudget, totalSpent,
  spentByCategory, categoryColor
} from "./data.js";
import { drawDonut, drawBars } from "./charts.js";
import { renderPlanner, renderPlannerBars, updatePlannerTotals, bindPlannerActions } from "./planner.js";
import { renderTracker, bindTracker } from "./tracker.js";
import { renderGoals, bindGoals } from "./goals.js";

function el(id) { return document.getElementById(id); }

const PAGES = ["dashboard", "planner", "tracker", "goals", "insights"];

function currentPage() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return PAGES.includes(hash) ? hash : "dashboard";
}

function showPage() {
  const page = currentPage();
  for (const name of PAGES) {
    el("page-" + name).classList.toggle("active", name === page);
  }
  document.querySelectorAll("nav.mainnav a").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("href") === "#/" + page);
  });
  if (page === "dashboard") renderDashboard();
  if (page === "planner") { renderPlanner(); }
  if (page === "tracker") renderTracker();
  if (page === "goals") renderGoals();
  if (page === "insights") renderInsights();
  window.scrollTo(0, 0);
}

function renderDashboard() {
  const income = loadIncome();
  const budget = loadBudget();
  const expenses = loadExpenses();
  const goals = loadGoals();
  const inc = totalIncome(income);
  const bud = totalBudget(budget);
  const spent = totalSpent(expenses, true);
  const saved = totalSpent(expenses.filter((e) => e.category === "savings"), false);
  const remaining = inc - bud;
  const leftToSpend = bud - spent;

  el("dash-income").textContent = moneyWhole(inc);
  el("dash-spent").textContent = moneyWhole(spent);
  el("dash-left").textContent = moneyWhole(Math.max(0, leftToSpend));
  el("dash-left").classList.toggle("coral", leftToSpend < 0);
  el("dash-saved").textContent = moneyWhole(saved);
  const savingsRate = inc > 0 ? Math.round(((saved) / inc) * 100) : 0;
  el("dash-savings-rate").textContent = savingsRate + "% of income saved this month";
  el("dash-remaining-note").textContent = remaining >= 0
    ? moneyWhole(remaining) + " of income is unassigned in the plan"
    : "Plan is " + moneyWhole(-remaining) + " over income — trim a category";
  el("dash-spent-note").textContent = "of a " + moneyWhole(bud - (budget.savings || 0)) +
    " spending plan, excluding savings transfers";

  const byCat = spentByCategory(expenses);
  const slices = CATEGORIES
    .filter((c) => c.key !== "savings" && (byCat[c.key] || 0) > 0)
    .map((c) => ({ label: c.name, value: byCat[c.key], color: c.color }));
  drawDonut(el("donut-chart"), slices);
  const legend = el("donut-legend");
  legend.innerHTML = "";
  for (const s of slices) {
    const item = document.createElement("span");
    const swatch = document.createElement("i");
    swatch.style.background = s.color;
    item.append(swatch, document.createTextNode(s.label + " " + money(s.value)));
    legend.appendChild(item);
  }

  const bills = el("bills-list");
  bills.innerHTML = "";
  for (const bill of UPCOMING_BILLS) {
    const li = document.createElement("li");
    li.textContent = bill.name + " — " + moneyWhole(bill.amount) + " · " + bill.due;
    bills.appendChild(li);
  }

  const recent = expenses.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const body = el("recent-rows");
  body.innerHTML = "";
  for (const e of recent) {
    const row = document.createElement("tr");
    const d = document.createElement("td");
    d.textContent = e.date;
    const desc = document.createElement("td");
    desc.textContent = e.desc;
    const amt = document.createElement("td");
    amt.className = "num";
    amt.textContent = money(e.amount);
    row.append(d, desc, amt);
    body.appendChild(row);
  }

  const topGoal = goals.slice().sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];
  if (topGoal) {
    const pct = Math.min(100, Math.round((topGoal.saved / topGoal.target) * 100));
    el("dash-goal-name").textContent = topGoal.name;
    el("dash-goal-text").textContent = money(topGoal.saved) + " of " + money(topGoal.target) + " · " + pct + "%";
    el("dash-goal-bar").style.width = pct + "%";
  }
}

function renderInsights() {
  const budget = loadBudget();
  const byCat = spentByCategory(loadExpenses());
  const rows = CATEGORIES.map((c) => ({
    label: c.name.length > 12 ? c.name.slice(0, 12) : c.name,
    budget: budget[c.key] || 0,
    spent: byCat[c.key] || 0,
    color: categoryColor(c.key)
  }));
  drawBars(el("bars-chart"), rows);

  const income = totalIncome(loadIncome());
  const spent = totalSpent(loadExpenses(), true);
  const needs = ["housing", "groceries", "utilities", "transport", "health", "kids"]
    .reduce((s, k) => s + (byCat[k] || 0), 0);
  const wants = ["dining", "fun", "misc"]
    .reduce((s, k) => s + (byCat[k] || 0), 0);
  const saved = (byCat.savings || 0);
  const total = Math.max(1, needs + wants + saved);
  el("rule-needs").textContent = Math.round((needs / total) * 100) + "%";
  el("rule-wants").textContent = Math.round((wants / total) * 100) + "%";
  el("rule-saved").textContent = Math.round((saved / total) * 100) + "%";
  el("rule-note").textContent = "The 50 / 30 / 20 rule suggests 50% needs, 30% wants, 20% savings. " +
    "This household spends " + moneyWhole(spent) + " of " + moneyWhole(income) +
    " income so far in November, with " + moneyWhole(saved) + " moved to savings.";
}

function refreshAll() {
  renderPlanner();
  renderTracker();
  renderGoals();
  renderDashboard();
  renderInsights();
  updatePlannerTotals();
  renderPlannerBars();
}

window.addEventListener("hashchange", showPage);
document.addEventListener("expenses-changed", () => {
  renderDashboard();
  renderPlannerBars();
  updatePlannerTotals();
});

bindPlannerActions(() => {
  resetAllData();
  refreshAll();
});
bindTracker();
bindGoals();
showPage();
