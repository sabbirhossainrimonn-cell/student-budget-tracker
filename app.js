const STORAGE_KEY = "student_budget_transactions_v1";
const LIMIT_KEY = "student_budget_limit_v1";

const form = document.getElementById("transaction-form");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const limitInput = document.getElementById("monthly-limit");
const saveLimitBtn = document.getElementById("save-limit-btn");

const balanceEl = document.getElementById("balance-amount");
const incomeEl = document.getElementById("income-amount");
const expenseEl = document.getElementById("expense-amount");
const budgetStatusEl = document.getElementById("budget-status");
const budgetProgressEl = document.getElementById("budget-progress");

const filterCategory = document.getElementById("filter-category");
const clearAllBtn = document.getElementById("clear-all-btn");
const transactionList = document.getElementById("transaction-list");
const emptyState = document.getElementById("empty-state");

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let monthlyLimit = parseFloat(localStorage.getItem(LIMIT_KEY)) || 500;

dateInput.valueAsDate = new Date();
limitInput.value = monthlyLimit;

function formatCurrency(value) {
  return `€${value.toFixed(2)}`;
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function updateSummary() {
  const income = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const expenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance = income - expenses;

  balanceEl.textContent = formatCurrency(balance);
  incomeEl.textContent = formatCurrency(income);
  expenseEl.textContent = formatCurrency(expenses);

  const percent = monthlyLimit > 0 ? Math.min(Math.round((expenses / monthlyLimit) * 100), 100) : 0;
  budgetStatusEl.textContent = `${percent}%`;
  budgetProgressEl.style.width = `${percent}%`;
  budgetProgressEl.style.backgroundColor = percent >= 90 ? "#dc2626" : percent >= 70 ? "#f59e0b" : "#2563eb";
}

function renderTransactions() {
  const selectedCategory = filterCategory.value;
  const filtered =
    selectedCategory === "all"
      ? transactions
      : transactions.filter((tx) => tx.category === selectedCategory);

  transactionList.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  filtered.forEach((tx) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const sign = tx.type === "income" ? "+" : "-";
    const amountClass = tx.type === "income" ? "income-text" : "expense-text";

    li.innerHTML = `
      <div class="tx-info">
        <span class="tx-title">${tx.title}</span>
        <span class="tx-meta">${tx.category} &bull; ${tx.date}</span>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${amountClass}">${sign}${formatCurrency(tx.amount)}</span>
        <button class="delete-btn" data-id="${tx.id}" title="Delete">&times;</button>
      </div>
    `;

    transactionList.appendChild(li);
  });
}

function renderApp() {
  updateSummary();
  renderTransactions();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!title || isNaN(amount) || amount <= 0 || !date) return;

  transactions.unshift({
    id: Date.now(),
    title,
    amount,
    type,
    category,
    date,
  });

  saveData();
  renderApp();

  titleInput.value = "";
  amountInput.value = "";
});

transactionList.addEventListener("click", (e) => {
  if (!e.target.classList.contains("delete-btn")) return;
  const id = Number(e.target.dataset.id);
  transactions = transactions.filter((tx) => tx.id !== id);
  saveData();
  renderApp();
});

filterCategory.addEventListener("change", renderTransactions);

saveLimitBtn.addEventListener("click", () => {
  const newLimit = parseFloat(limitInput.value);
  if (isNaN(newLimit) || newLimit < 0) return;
  monthlyLimit = newLimit;
  localStorage.setItem(LIMIT_KEY, String(monthlyLimit));
  updateSummary();
});

clearAllBtn.addEventListener("click", () => {
  if (transactions.length === 0) return;
  transactions = [];
  saveData();
  renderApp();
});

renderApp();
