// Seed data and localStorage helpers for Hearth & Ledger.
// All figures describe one realistic example household, the Marlowe family
// (two adults, two children), for November 2026. Amounts are US dollars.

export const CATEGORIES = [
  { key: "housing", name: "Housing", color: "#1d4d3b", note: "Rent, insurance, upkeep" },
  { key: "groceries", name: "Groceries", color: "#3f6d8e", note: "Food and household supplies" },
  { key: "utilities", name: "Utilities", color: "#e8a13c", note: "Power, water, internet, phones" },
  { key: "transport", name: "Transport", color: "#7a5c9e", note: "Fuel, bus fares, car upkeep" },
  { key: "dining", name: "Dining out", color: "#c65b4e", note: "Restaurants and takeaway" },
  { key: "fun", name: "Fun & outings", color: "#4a9a7d", note: "Movies, parks, hobbies" },
  { key: "health", name: "Health", color: "#8a6d3b", note: "Doctor, dentist, pharmacy" },
  { key: "kids", name: "Kids", color: "#b56576", note: "School, clothes, activities" },
  { key: "savings", name: "Savings", color: "#2e7d6b", note: "Moved to savings on payday" },
  { key: "misc", name: "Everything else", color: "#6b7a72", note: "Gifts, fees, surprises" }
];

export const DEFAULT_INCOME = [
  { source: "Maya's salary (nurse, after tax)", amount: 3850 },
  { source: "Jon's salary (teacher, after tax)", amount: 2950 },
  { source: "Weekend tutoring", amount: 420 }
];

export const DEFAULT_BUDGET = {
  housing: 1850, groceries: 720, utilities: 310, transport: 420,
  dining: 260, fun: 200, health: 180, kids: 350, savings: 800, misc: 150
};

export const DEFAULT_EXPENSES = [
  { id: "e01", date: "2026-11-01", desc: "November rent", category: "housing", amount: 1850 },
  { id: "e02", date: "2026-11-02", desc: "Weekly shop — GreenMart", category: "groceries", amount: 148.60 },
  { id: "e03", date: "2026-11-03", desc: "Electricity bill", category: "utilities", amount: 132.40 },
  { id: "e04", date: "2026-11-04", desc: "Fuel — Shell station", category: "transport", amount: 52.00 },
  { id: "e05", date: "2026-11-05", desc: "Pizza night with the kids", category: "dining", amount: 46.80 },
  { id: "e06", date: "2026-11-06", desc: "Cinema tickets (4)", category: "fun", amount: 58.00 },
  { id: "e07", date: "2026-11-07", desc: "Pharmacy — allergy medicine", category: "health", amount: 24.90 },
  { id: "e08", date: "2026-11-08", desc: "Weekly shop — GreenMart", category: "groceries", amount: 162.35 },
  { id: "e09", date: "2026-11-09", desc: "Internet + two phone plans", category: "utilities", amount: 118.00 },
  { id: "e10", date: "2026-11-10", desc: "School lunch money — Lily", category: "kids", amount: 60.00 },
  { id: "e11", date: "2026-11-11", desc: "Bus passes for the month", category: "transport", amount: 96.00 },
  { id: "e12", date: "2026-11-12", desc: "Takeaway Thai — busy Thursday", category: "dining", amount: 38.50 },
  { id: "e13", date: "2026-11-14", desc: "Weekly shop — GreenMart", category: "groceries", amount: 139.20 },
  { id: "e14", date: "2026-11-15", desc: "Transfer to emergency fund", category: "savings", amount: 400.00 },
  { id: "e15", date: "2026-11-16", desc: "Kids' football boots — Sam", category: "kids", amount: 74.95 },
  { id: "e16", date: "2026-11-17", desc: "Water bill", category: "utilities", amount: 48.60 },
  { id: "e17", date: "2026-11-18", desc: "Birthday gift for Grandma", category: "misc", amount: 45.00 },
  { id: "e18", date: "2026-11-19", desc: "Dentist check-up — Maya", category: "health", amount: 85.00 },
  { id: "e19", date: "2026-11-20", desc: "Fuel — Shell station", category: "transport", amount: 47.50 },
  { id: "e20", date: "2026-11-21", desc: "Weekly shop — GreenMart", category: "groceries", amount: 151.10 },
  { id: "e21", date: "2026-11-22", desc: "Family lunch out", category: "dining", amount: 72.40 },
  { id: "e22", date: "2026-11-23", desc: "Transfer to emergency fund", category: "savings", amount: 400.00 },
  { id: "e23", date: "2026-11-24", desc: "Board games for rainy days", category: "fun", amount: 34.99 },
  { id: "e24", date: "2026-11-25", desc: "School trip payment — Lily", category: "kids", amount: 85.00 }
];

export const DEFAULT_GOALS = [
  { id: "g1", name: "Emergency fund — 3 months of bills", target: 10000, saved: 6400, note: "For job loss or a broken boiler, not for holidays." },
  { id: "g2", name: "Summer holiday by the coast", target: 3500, saved: 1850, note: "Two weeks in July: cottage, train tickets, ice cream fund." },
  { id: "g3", name: "Deposit for a newer family car", target: 8000, saved: 2300, note: "The old hatchback is on its last legs." }
];

export const UPCOMING_BILLS = [
  { name: "Rent", amount: 1850, due: "1st of the month" },
  { name: "Electricity", amount: 132, due: "Around the 3rd" },
  { name: "Internet + phones", amount: 118, due: "Around the 9th" },
  { name: "Car insurance", amount: 96, due: "15th of the month" },
  { name: "Water", amount: 49, due: "Around the 17th" }
];

const KEYS = {
  income: "hearthledger.income.v1",
  budget: "hearthledger.budget.v1",
  expenses: "hearthledger.expenses.v1",
  goals: "hearthledger.goals.v1"
};

export function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? structuredClone(fallback) : parsed;
  } catch (err) {
    return structuredClone(fallback);
  }
}

export function saveStored(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage full or blocked */ }
}

export function loadIncome() { return loadStored(KEYS.income, DEFAULT_INCOME); }
export function loadBudget() { return loadStored(KEYS.budget, DEFAULT_BUDGET); }
export function loadExpenses() { return loadStored(KEYS.expenses, DEFAULT_EXPENSES); }
export function loadGoals() { return loadStored(KEYS.goals, DEFAULT_GOALS); }

export function saveIncome(v) { saveStored(KEYS.income, v); }
export function saveBudget(v) { saveStored(KEYS.budget, v); }
export function saveExpenses(v) { saveStored(KEYS.expenses, v); }
export function saveGoals(v) { saveStored(KEYS.goals, v); }

export function resetAllData() {
  saveIncome(DEFAULT_INCOME);
  saveBudget(DEFAULT_BUDGET);
  saveExpenses(DEFAULT_EXPENSES);
  saveGoals(DEFAULT_GOALS);
}

export function categoryName(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.name : key;
}

export function categoryColor(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.color : "#6b7a72";
}

export function money(amount) {
  const n = Number(amount) || 0;
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWhole(amount) {
  const n = Number(amount) || 0;
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function totalIncome(income) {
  return income.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
}

export function totalBudget(budget) {
  return Object.values(budget).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

export function totalSpent(expenses, excludeSavings) {
  return expenses.reduce((sum, e) => {
    if (excludeSavings && e.category === "savings") return sum;
    return sum + (Number(e.amount) || 0);
  }, 0);
}

export function spentByCategory(expenses) {
  const out = {};
  for (const c of CATEGORIES) out[c.key] = 0;
  for (const e of expenses) {
    if (out[e.category] === undefined) out[e.category] = 0;
    out[e.category] += Number(e.amount) || 0;
  }
  return out;
}
