# Design Document — Expense Tracker

## Overview

A fully client-side Expense Tracker delivered as three files: `index.html`, `css/style.css`, and `js/app.js`. No build step, no bundler, no framework. Chart.js is loaded from a CDN. The application runs by opening `index.html` directly in a browser.

---

## File Structure

```
/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/
└── README.md
```

---

## index.html

### Responsibilities
- Declare document structure and semantic landmarks.
- Link `css/style.css` in `<head>`.
- Load Chart.js from CDN before `app.js`.
- Load `js/app.js` as a plain `<script>` at the bottom of `<body>` (no `type="module"`).

### DOM Structure

```
<body>
  <header>                          — app title + subtitle
  <main>
    <section id="summary-card">     — Balance_Display
    <section id="form-card">        — Expense_Form
    <section id="chart-card">       — Pie_Chart canvas
    <section id="list-card">        — Transaction_List
  </main>
</body>
```

### Key Element IDs (used by app.js)

| ID / selector         | Purpose                              |
|-----------------------|--------------------------------------|
| `#expense-form`       | The form element                     |
| `#item-name`          | Item name text input                 |
| `#amount`             | Amount number input                  |
| `#category`           | Category select dropdown             |
| `#total-balance`      | Span displaying formatted total      |
| `#transaction-list`   | `<ul>` holding transaction items     |
| `#expense-chart`      | `<canvas>` for Chart.js pie chart    |
| `.error-msg`          | Inline validation message spans      |

---

## css/style.css

### Organization (commented sections)

1. **Variables** — CSS custom properties for colors, radii, shadows, spacing
2. **Reset / Base** — box-sizing, margin/padding reset, font stack
3. **Layout** — `<main>` CSS Grid, responsive columns
4. **Header** — gradient background, typography
5. **Cards** — shared card styles (border-radius, box-shadow, padding)
6. **Form** — input/select/button styles, focus rings, error states
7. **Transaction List** — list item layout, delete button, category badge
8. **Chart** — canvas container sizing
9. **Balance Display** — prominent number typography
10. **Media Queries** — breakpoint at 768 px for multi-column grid

### Color Palette (CSS variables)

```css
--color-bg:          #f0f4f8   /* page background        */
--color-surface:     #ffffff   /* card background        */
--color-primary:     #6c63ff   /* brand / CTA            */
--color-primary-dark:#574fd6   /* button hover           */
--color-danger:      #e53e3e   /* delete button          */
--color-text:        #2d3748   /* body text              */
--color-text-muted:  #718096   /* secondary text         */
--color-food:        #f6ad55   /* Food category          */
--color-transport:   #68d391   /* Transport category     */
--color-fun:         #76e4f7   /* Fun category           */
--color-error:       #e53e3e   /* validation messages    */
```

### Responsive Grid

- Mobile (< 768 px): single column, cards stacked vertically
- Desktop (≥ 768 px): two-column grid; summary + form on left, chart + list on right

---

## js/app.js

### Section Order

```
/* ============================================================
   1. UTILS
   ============================================================ */

/* ============================================================
   2. STORAGE
   ============================================================ */

/* ============================================================
   3. VALIDATION
   ============================================================ */

/* ============================================================
   4. CHART
   ============================================================ */

/* ============================================================
   5. UI
   ============================================================ */

/* ============================================================
   6. EVENT HANDLING  — init() called on DOMContentLoaded
   ============================================================ */
```

---

### Section 1: UTILS

```
formatCurrency(amount)
  → Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

generateId()
  → crypto.randomUUID() with Date.now() fallback

getCategoryColor(category)
  → returns hex color string for Food | Transport | Fun
```

---

### Section 2: STORAGE

**Local Storage key:** `'expense_tracker_transactions'`

```
loadTransactions()
  try  → JSON.parse(localStorage.getItem(KEY)) ?? []
  catch → console.error; return []

saveTransactions(transactions)
  try  → localStorage.setItem(KEY, JSON.stringify(transactions))
  catch → throw Error('Storage unavailable')

addTransaction(transaction)
  transactions = loadTransactions()
  transactions.unshift(transaction)       ← newest first
  saveTransactions(transactions)

deleteTransaction(id)
  transactions = loadTransactions().filter(t => t.id !== id)
  saveTransactions(transactions)
```

**Transaction object shape:**

```js
{
  id:       string,   // crypto.randomUUID()
  name:     string,   // item name
  amount:   number,   // positive float
  category: string,   // 'Food' | 'Transport' | 'Fun'
}
```

---

### Section 3: VALIDATION

```
validateForm({ name, amount, category })
  → returns { valid: boolean, errors: { name?, amount?, category? } }

Rules:
  name     — must be non-empty string after trim
  amount   — must be a finite number > 0
  category — must be one of ['Food', 'Transport', 'Fun']

showValidationErrors(errors)
  → sets .error-msg text next to each invalid field
  → adds .input-error class to the input/select

clearValidationErrors()
  → clears all .error-msg text
  → removes .input-error classes
```

---

### Section 4: CHART

**Library:** Chart.js 4.x loaded via CDN (`https://cdn.jsdelivr.net/npm/chart.js`)

```
let chartInstance = null   ← module-scoped variable

initChart(canvasId)
  → creates new Chart(canvas, { type: 'pie', ... })
  → stores in chartInstance
  → initial data: all zeros for Food, Transport, Fun

updateChart(transactions)
  → computes totals: { Food: n, Transport: n, Fun: n }
  → chartInstance.data.datasets[0].data = [food, transport, fun]
  → chartInstance.update()

getCategoryTotals(transactions)
  → reduces transactions array to { Food, Transport, Fun } sums
```

Chart.js config:
- `type: 'pie'`
- `plugins.legend.position: 'bottom'`
- `plugins.tooltip` enabled
- Colors: `--color-food`, `--color-transport`, `--color-fun` as hex constants

---

### Section 5: UI

```
renderTransactionList(transactions)
  → clears #transaction-list innerHTML
  → if empty → renderEmptyState()
  → else → transactions.forEach(t → #transaction-list.appendChild(createListItem(t)))

createListItem(transaction)
  → creates <li> with:
       .transaction-name  (transaction.name)
       .transaction-amount (formatCurrency(transaction.amount))
       .category-badge    (transaction.category, colored)
       <button class="delete-btn" data-id="{id}"> × </button>
  → returns the <li> element

renderEmptyState()
  → inserts <li class="empty-state"> with message text

updateBalance(transactions)
  → total = transactions.reduce((sum, t) => sum + t.amount, 0)
  → #total-balance.textContent = formatCurrency(total)
```

---

### Section 6: EVENT HANDLING

```
init()
  transactions = loadTransactions()
  renderTransactionList(transactions)
  updateBalance(transactions)
  initChart('expense-chart')
  updateChart(transactions)

handleFormSubmit(event)
  event.preventDefault()
  clearValidationErrors()
  values = read #item-name, #amount, #category
  result = validateForm(values)
  if !result.valid → showValidationErrors(result.errors); return
  transaction = { id: generateId(), name, amount: parseFloat(amount), category }
  try
    addTransaction(transaction)
    transactions = loadTransactions()
    renderTransactionList(transactions)
    updateBalance(transactions)
    updateChart(transactions)
    form.reset()
  catch (storageError)
    display user-visible storage error message

handleDeleteClick(event)
  if event.target matches '.delete-btn'
    id = event.target.dataset.id
    deleteTransaction(id)
    transactions = loadTransactions()
    renderTransactionList(transactions)
    updateBalance(transactions)
    updateChart(transactions)

Event listeners (attached once in init()):
  #expense-form   → 'submit'  → handleFormSubmit
  #transaction-list → 'click' → handleDeleteClick  (event delegation)

document.addEventListener('DOMContentLoaded', init)
```

---

## Data Flow Diagram

```
User fills form
      │
      ▼
handleFormSubmit()
      │
      ├─ validateForm() ──fail──► showValidationErrors() → stop
      │
      └─ pass
           │
           ├─ addTransaction()  →  localStorage
           ├─ loadTransactions() ← localStorage
           ├─ renderTransactionList()
           ├─ updateBalance()
           └─ updateChart()

User clicks delete
      │
      ▼
handleDeleteClick()
      │
      ├─ deleteTransaction() → localStorage
      ├─ loadTransactions()  ← localStorage
      ├─ renderTransactionList()
      ├─ updateBalance()
      └─ updateChart()

Page load
      │
      ▼
init()
      ├─ loadTransactions() ← localStorage
      ├─ renderTransactionList()
      ├─ updateBalance()
      ├─ initChart()
      └─ updateChart()
```

---

## Accessibility

- All form inputs have associated `<label>` elements linked by `for`/`id`.
- Validation error messages use `role="alert"` so screen readers announce them.
- Delete buttons have `aria-label="Delete {item name}"`.
- Color is not the sole differentiator — category badges show text labels.
- Focus styles are visible (not removed by CSS reset).
- WCAG AA contrast maintained via the defined color palette.

---

## README outline

1. Project overview
2. Features list
3. How to run (open index.html)
4. Folder structure
5. Tech stack
6. Browser compatibility note
