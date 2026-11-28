// Savings-goal tracker: progress bars, add a contribution,
// and create a new goal. Persisted in localStorage.

import { loadGoals, saveGoals, money, moneyWhole } from "./data.js";

function el(id) { return document.getElementById(id); }

export function renderGoals() {
  const goals = loadGoals();
  const list = el("goal-list");
  list.innerHTML = "";
  for (const goal of goals) {
    const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
    const remaining = Math.max(0, goal.target - goal.saved);
    const card = document.createElement("article");
    card.className = "card goal";
    const head = document.createElement("div");
    head.className = "goal-head";
    const name = document.createElement("b");
    name.textContent = goal.name;
    const amounts = document.createElement("span");
    amounts.className = "goal-amounts";
    amounts.textContent = money(goal.saved) + " of " + money(goal.target) + "  ·  " + pct + "%";
    head.append(name, amounts);
    const bar = document.createElement("div");
    bar.className = "bar";
    const fill = document.createElement("i");
    fill.style.width = pct + "%";
    if (pct >= 100) fill.style.background = "#2e7d6b";
    bar.appendChild(fill);
    const note = document.createElement("p");
    note.className = "small";
    note.textContent = goal.note || "";
    const status = document.createElement("p");
    status.className = "small";
    status.textContent = remaining > 0
      ? moneyWhole(remaining) + " to go — at $400 a month that is about " + Math.ceil(remaining / 400) + " month" + (Math.ceil(remaining / 400) === 1 ? "" : "s") + "."
      : "Goal reached — well done! Set a new one or raise the target.";
    const form = document.createElement("div");
    form.className = "goal-form";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.placeholder = "Add money ($)";
    input.setAttribute("aria-label", "Add money to " + goal.name);
    const addBtn = document.createElement("button");
    addBtn.className = "btn small";
    addBtn.textContent = "Add to goal";
    addBtn.addEventListener("click", () => {
      const amount = Number(input.value);
      if (!(amount > 0)) {
        input.focus();
        return;
      }
      goal.saved = Number(goal.saved) + amount;
      saveGoals(goals);
      renderGoals();
      document.dispatchEvent(new CustomEvent("expenses-changed"));
    });
    const delBtn = document.createElement("button");
    delBtn.className = "btn small ghost";
    delBtn.textContent = "Remove goal";
    delBtn.addEventListener("click", () => {
      if (window.confirm("Remove the goal “" + goal.name + "”?")) {
        saveGoals(goals.filter((g) => g.id !== goal.id));
        renderGoals();
      }
    });
    form.append(input, addBtn, delBtn);
    card.append(head, bar, note, status, form);
    list.appendChild(card);
  }
  const totalSaved = goals.reduce((s, g) => s + (Number(g.saved) || 0), 0);
  const totalTarget = goals.reduce((s, g) => s + (Number(g.target) || 0), 0);
  el("goals-summary").textContent = moneyWhole(totalSaved) + " saved towards " +
    moneyWhole(totalTarget) + " of goals.";
}

export function bindGoals() {
  el("new-goal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = el("goal-name").value.trim();
    const target = Number(el("goal-target").value);
    if (!name || !(target > 0)) {
      el("goal-error").textContent = "Give the goal a name and a target over $0.";
      return;
    }
    el("goal-error").textContent = "";
    const goals = loadGoals();
    goals.push({
      id: "g" + Date.now().toString(36),
      name,
      target,
      saved: Number(el("goal-saved").value) || 0,
      note: el("goal-note").value.trim()
    });
    saveGoals(goals);
    event.target.reset();
    renderGoals();
  });
}
