/* ============================================================
   1. UTILS
   ============================================================ */

/**
 * Formats a numeric amount as a USD currency string.
 * e.g. 12.5 → "$12.50"
 * Requirements: 4.1, 3.1
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

/**
 * Generates a unique string ID.
 * Uses crypto.randomUUID() when available, falls back to Date.now()-based string.
 * Requirements: 7.2
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/**
 * Returns the hex color associated with a given category.
 * Requirements: 5.5
 * @param {'Food'|'Transport'|'Fun'} category
 * @returns {string} hex color string
 */
function getCategoryColor(category) {
  const colors = {
    Food:      '#f6ad55',
    Transport: '#68d391',
    Fun:       '#76e4f7',
  };
  return colors[category] ?? '#a0aec0'; // neutral fallback for unknown categories
}

/* ============================================================
   2. STORAGE
   ============================================================ */

/** @type {string} Local Storage key for persisted transactions */
const KEY = 'expense_tracker_transactions';

/**
 * Loads all transactions from Local Storage.
 * Returns an empty array if storage is empty or an error occurs.
 * Requirements: 2.2, 7.3
 * @returns {Array<{id: string, name: string, amount: number, category: string}>}
 */
function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch (err) {
    console.error('Failed to load transactions from storage:', err);
    return [];
  }
}

/**
 * Persists the full transactions array to Local Storage.
 * Throws if Local Storage is unavailable.
 * Requirements: 2.1, 2.4, 7.3
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 */
function saveTransactions(transactions) {
  try {
    localStorage.setItem(KEY, JSON.stringify(transactions));
  } catch (err) {
    throw new Error('Storage unavailable');
  }
}

/**
 * Adds a new transaction, prepending it so newest appears first.
 * Requirements: 2.1, 7.3
 * @param {{id: string, name: string, amount: number, category: string}} transaction
 */
function addTransaction(transaction) {
  const transactions = loadTransactions();
  transactions.unshift(transaction);
  saveTransactions(transactions);
}

/**
 * Removes the transaction with the given id from Local Storage.
 * Requirements: 2.3, 7.3
 * @param {string} id
 */
function deleteTransaction(id) {
  const transactions = loadTransactions().filter(t => t.id !== id);
  saveTransactions(transactions);
}

/* ============================================================
   3. VALIDATION
   ============================================================ */

/**
 * Validates the expense form fields.
 * Requirements: 1.3, 1.4, 1.5, 7.2, 7.4
 *
 * @param {{ name: string, amount: string|number, category: string }} fields
 * @returns {{ valid: boolean, errors: { name?: string, amount?: string, category?: string } }}
 */
function validateForm({ name, amount, category }) {
  const errors = {};

  // Validate name: must be non-empty after trim
  if (!name || name.trim() === '') {
    errors.name = 'Item name is required.';
  }

  // Validate amount: must be a finite number > 0
  const parsedAmount = Number(amount);
  if (amount === '' || amount === null || amount === undefined || isNaN(parsedAmount) || !isFinite(parsedAmount)) {
    errors.amount = 'Amount must be a valid number.';
  } else if (parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  }

  // Validate category: must be one of the allowed values
  const VALID_CATEGORIES = ['Food', 'Transport', 'Fun'];
  if (!VALID_CATEGORIES.includes(category)) {
    errors.category = 'Please select a category.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Maps a field key from validateForm errors to its corresponding DOM element id.
 * @param {string} key
 * @returns {string}
 */
function _fieldIdForKey(key) {
  const map = {
    name:     'item-name',
    amount:   'amount',
    category: 'category',
  };
  return map[key] ?? key;
}

/**
 * Displays validation error messages in the form.
 * For each error key, finds the matching input/select by id, adds .input-error,
 * and sets the adjacent .error-msg span text.
 * Requirements: 1.3, 1.4, 7.4
 *
 * @param {{ name?: string, amount?: string, category?: string }} errors
 */
function showValidationErrors(errors) {
  Object.entries(errors).forEach(([key, message]) => {
    const fieldId = _fieldIdForKey(key);
    const field = document.getElementById(fieldId);
    if (!field) return;

    field.classList.add('input-error');

    // The adjacent .error-msg span is a sibling of the field inside .form-group
    const errorSpan = field.parentElement
      ? field.parentElement.querySelector('.error-msg')
      : null;
    if (errorSpan) {
      errorSpan.textContent = message;
    }
  });
}

/**
 * Clears all validation error messages and removes .input-error styling.
 * Requirements: 1.3, 7.4
 */
function clearValidationErrors() {
  // Clear all error message spans
  document.querySelectorAll('.error-msg').forEach(span => {
    span.textContent = '';
  });

  // Remove error styling from all inputs and selects
  document.querySelectorAll('input.input-error, select.input-error').forEach(field => {
    field.classList.remove('input-error');
  });
}

/* ============================================================
   4. CHART
   ============================================================ */

/** Module-scoped Chart.js instance — Requirements: 7.5 */
let chartInstance = null;

/**
 * Sums transaction amounts grouped by category.
 * Requirements: 5.1, 5.4
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 * @returns {{ Food: number, Transport: number, Fun: number }}
 */
function getCategoryTotals(transactions) {
  return transactions.reduce(
    (totals, t) => {
      if (t.category in totals) {
        totals[t.category] += t.amount;
      }
      return totals;
    },
    { Food: 0, Transport: 0, Fun: 0 }
  );
}

/**
 * Initialises the Chart.js pie chart on the given canvas element.
 * Should be called once on page load.
 * Requirements: 5.1, 5.2, 5.5, 7.5
 * @param {string} canvasId  — the id of the <canvas> element
 */
function initChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  chartInstance = new Chart(canvas, {
    type: 'pie',
    data: {
      labels: ['Food', 'Transport', 'Fun'],
      datasets: [
        {
          data: [0, 0, 0],
          backgroundColor: ['#f6ad55', '#68d391', '#76e4f7'],
        },
      ],
    },
    options: {
      plugins: {
        legend: { position: 'bottom' },
        tooltip: { enabled: true },
      },
      responsive: true,
      maintainAspectRatio: false,
    },
  });
}

/**
 * Updates the pie chart to reflect current category totals.
 * When all totals are zero the chart remains in its placeholder (all-zero) state.
 * Requirements: 5.2, 5.3, 5.4, 7.5
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 */
function updateChart(transactions) {
  const totals = getCategoryTotals(transactions);
  chartInstance.data.datasets[0].data = [totals.Food, totals.Transport, totals.Fun];
  chartInstance.update();
}

/* ============================================================
   5. UI
   ============================================================ */

/**
 * Creates a single `<li>` element representing one transaction entry.
 * Requirements: 3.1, 3.2, 7.2, 7.6
 * @param {{id: string, name: string, amount: number, category: string}} transaction
 * @returns {HTMLLIElement}
 */
function createListItem(transaction) {
  const li = document.createElement('li');

  // Item name
  const nameSpan = document.createElement('span');
  nameSpan.className = 'transaction-name';
  nameSpan.textContent = transaction.name;

  // Formatted amount
  const amountSpan = document.createElement('span');
  amountSpan.className = 'transaction-amount';
  amountSpan.textContent = formatCurrency(transaction.amount);

  // Category badge — CSS class matches lowercase category name
  const badge = document.createElement('span');
  badge.className = 'category-badge ' + transaction.category.toLowerCase();
  badge.textContent = transaction.category;

  // Delete button with accessible aria-label
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.type = 'button';
  deleteBtn.dataset.id = transaction.id;
  deleteBtn.setAttribute('aria-label', 'Delete ' + transaction.name);
  deleteBtn.textContent = '×';

  li.appendChild(nameSpan);
  li.appendChild(amountSpan);
  li.appendChild(badge);
  li.appendChild(deleteBtn);

  return li;
}

/**
 * Renders an empty-state message inside the transaction list.
 * Requirements: 3.3
 */
function renderEmptyState() {
  const list = document.getElementById('transaction-list');
  const li = document.createElement('li');
  li.className = 'empty-state';
  li.textContent = 'No expenses recorded yet.';
  list.appendChild(li);
}

/**
 * Clears and re-renders the full transaction list.
 * Shows the empty state when there are no transactions.
 * Requirements: 3.2, 3.3, 7.6
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 */
function renderTransactionList(transactions) {
  const list = document.getElementById('transaction-list');
  list.innerHTML = '';
  if (transactions.length === 0) {
    renderEmptyState();
  } else {
    transactions.forEach(t => list.appendChild(createListItem(t)));
  }
}

/**
 * Recalculates and displays the total balance of all transactions.
 * Displays $0.00 when the transactions array is empty.
 * Requirements: 4.1, 4.4
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 */
function updateBalance(transactions) {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  document.getElementById('total-balance').textContent = formatCurrency(total);
}

/* ============================================================
   6. EVENT HANDLING  — init() called on DOMContentLoaded
   ============================================================ */

/**
 * Handles the expense form submission.
 * Validates input, builds a transaction, persists it, and refreshes the UI.
 * Requirements: 1.2, 1.3, 1.4, 1.5, 2.1, 2.4, 3.2, 3.4, 4.2, 5.2, 7.7
 * @param {SubmitEvent} event
 */
function handleFormSubmit(event) {
  event.preventDefault();
  clearValidationErrors();

  const name     = document.getElementById('item-name').value;
  const amount   = document.getElementById('amount').value;
  const category = document.getElementById('category').value;

  const result = validateForm({ name, amount, category });
  if (!result.valid) {
    showValidationErrors(result.errors);
    return;
  }

  const transaction = {
    id:       generateId(),
    name:     name.trim(),
    amount:   parseFloat(amount),
    category,
  };

  try {
    addTransaction(transaction);
    const transactions = loadTransactions();
    renderTransactionList(transactions);
    updateBalance(transactions);
    updateChart(transactions);
    event.target.reset();
  } catch (storageError) {
    // Display a user-visible storage error near the submit button
    const submitBtn = event.target.querySelector('[type="submit"]');
    let errorEl = document.getElementById('storage-error-msg');
    if (!errorEl) {
      errorEl = document.createElement('p');
      errorEl.id = 'storage-error-msg';
      errorEl.setAttribute('role', 'alert');
      errorEl.style.cssText = 'color:var(--color-error,#e53e3e);margin-top:0.5rem;font-size:0.875rem;';
      submitBtn ? submitBtn.insertAdjacentElement('afterend', errorEl) : event.target.appendChild(errorEl);
    }
    errorEl.textContent = 'Could not save your expense — storage is unavailable. Please try again.';
  }
}

/**
 * Handles click events on the transaction list via event delegation.
 * Deletes a transaction when its delete button is clicked and refreshes the UI.
 * Requirements: 2.3, 3.5, 4.3, 5.3, 7.7
 * @param {MouseEvent} event
 */
function handleDeleteClick(event) {
  if (!event.target.matches('.delete-btn')) return;

  const id = event.target.dataset.id;
  deleteTransaction(id);

  const transactions = loadTransactions();
  renderTransactionList(transactions);
  updateBalance(transactions);
  updateChart(transactions);
}

/**
 * Initialises the application on page load.
 * Loads persisted data, renders the UI, starts the chart, and attaches event listeners.
 * Requirements: 1.2, 2.2, 3.2, 4.2, 5.2, 7.7
 */
function init() {
  const transactions = loadTransactions();
  renderTransactionList(transactions);
  updateBalance(transactions);
  initChart('expense-chart');
  updateChart(transactions);

  // Attach event listeners — this is the sole place listeners are registered
  document.getElementById('expense-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('transaction-list').addEventListener('click', handleDeleteClick);
}

document.addEventListener('DOMContentLoaded', init);
