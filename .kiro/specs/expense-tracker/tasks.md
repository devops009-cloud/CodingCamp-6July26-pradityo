# Implementation Plan: Expense Tracker

## Overview

Build a fully client-side Expense Tracker delivered as three files: `index.html`, `css/style.css`, and `js/app.js`. No framework, no bundler, no backend. Chart.js loaded from CDN. All JavaScript is organized into 6 commented sections (Utils, Storage, Validation, Chart, UI, Event Handling). All styles live in one CSS file with CSS custom properties.

## Tasks

- [x] 1. Create project file structure and HTML scaffold
  - Create `index.html` with semantic landmarks: `<header>`, `<main>`, and four `<section>` elements (`#summary-card`, `#form-card`, `#chart-card`, `#list-card`)
  - Add `<link>` to `css/style.css` in `<head>`
  - Add Chart.js CDN `<script>` before `js/app.js`
  - Add `js/app.js` as a plain `<script>` (no `type="module"`) at bottom of `<body>`
  - Include all key element IDs: `#expense-form`, `#item-name`, `#amount`, `#category`, `#total-balance`, `#transaction-list`, `#expense-chart`
  - Add `.error-msg` spans adjacent to each form field; add `role="alert"` on them
  - Associate all form inputs with `<label>` elements via `for`/`id`
  - Create empty `css/style.css` and `js/app.js` placeholder files
  - _Requirements: 1.1, 6.1, 7.1, 8.1_

- [x] 2. Implement css/style.css
  - [x] 2.1 Add CSS Variables and Reset/Base sections
    - Define all CSS custom properties: `--color-bg`, `--color-surface`, `--color-primary`, `--color-primary-dark`, `--color-danger`, `--color-text`, `--color-text-muted`, `--color-food`, `--color-transport`, `--color-fun`, `--color-error`, plus spacing/radius/shadow variables
    - Write box-sizing reset, margin/padding reset, and base font stack
    - _Requirements: 8.1, 8.2, 8.3_

  - [x] 2.2 Add Layout, Header, and Cards sections
    - Style `<main>` with CSS Grid: single column on mobile, two-column on desktop (≥ 768 px)
    - Style `<header>` with gradient background and typography
    - Write shared card styles: `border-radius`, `box-shadow`, `padding` using CSS variables
    - _Requirements: 6.1, 6.2, 6.3, 8.3_

  - [x] 2.3 Add Form, Transaction List, Chart, Balance Display, and Media Queries sections
    - Style all form inputs, select, and submit button including focus rings and `.input-error` error state
    - Style `#transaction-list` items: name/amount/category badge layout and delete button
    - Style `#expense-chart` canvas container sizing
    - Style `#total-balance` prominent number typography
    - Add `@media (min-width: 768px)` breakpoint for multi-column grid
    - Ensure WCAG AA contrast for all text/background combinations
    - _Requirements: 1.3, 1.4, 3.1, 4.1, 5.5, 6.2, 6.3, 6.4, 8.3_

- [x] 3. Checkpoint — Verify HTML and CSS
  - Open `index.html` in a browser and confirm the dashboard layout renders correctly on both mobile and desktop viewport widths. Ensure all cards, form fields, and the chart canvas placeholder are visible. Ask the user if any visual adjustments are needed before implementing JavaScript.

- [x] 4. Implement js/app.js — Section 1: UTILS
  - Write `formatCurrency(amount)` using `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`
  - Write `generateId()` using `crypto.randomUUID()` with a `Date.now()` string fallback
  - Write `getCategoryColor(category)` returning the hex color for Food, Transport, or Fun
  - _Requirements: 3.1, 4.1, 5.5, 7.2_

- [x] 5. Implement js/app.js — Section 2: STORAGE
  - [x] 5.1 Write Storage functions
    - Define the `'expense_tracker_transactions'` key constant
    - Write `loadTransactions()`: `JSON.parse(localStorage.getItem(KEY)) ?? []` wrapped in try/catch that logs and returns `[]`
    - Write `saveTransactions(transactions)`: `localStorage.setItem` wrapped in try/catch that throws `Error('Storage unavailable')`
    - Write `addTransaction(transaction)`: loads, unshifts (newest first), saves
    - Write `deleteTransaction(id)`: loads, filters out matching id, saves
    - No DOM manipulation allowed in this section
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 7.2, 7.3_

  - [ ]* 5.2 Write unit tests for Storage functions
    - Test `loadTransactions()` returns `[]` when localStorage is empty or throws
    - Test `addTransaction()` prepends newest first
    - Test `deleteTransaction()` removes only the matching transaction
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 6. Implement js/app.js — Section 3: VALIDATION
  - [x] 6.1 Write Validation functions
    - Write `validateForm({ name, amount, category })` returning `{ valid: boolean, errors: { name?, amount?, category? } }`
    - Rules: `name` non-empty after trim; `amount` finite number > 0; `category` one of `['Food', 'Transport', 'Fun']`
    - Write `showValidationErrors(errors)`: sets `.error-msg` text and adds `.input-error` class to the affected field
    - Write `clearValidationErrors()`: clears all `.error-msg` text and removes `.input-error` classes
    - _Requirements: 1.3, 1.4, 1.5, 7.2, 7.4_

  - [ ]* 6.2 Write unit tests for Validation functions
    - Test that all three fields individually trigger correct error messages
    - Test that amount = 0 and amount < 0 produce the "must be greater than zero" message
    - Test that a fully valid submission returns `{ valid: true, errors: {} }`
    - _Requirements: 1.3, 1.4_

- [x] 7. Implement js/app.js — Section 4: CHART
  - [x] 7.1 Write Chart functions
    - Declare module-scoped `let chartInstance = null`
    - Write `getCategoryTotals(transactions)`: reduces to `{ Food: n, Transport: n, Fun: n }`
    - Write `initChart(canvasId)`: creates `new Chart(canvas, { type: 'pie', ... })` with legend at bottom, tooltips enabled, initial data all zeros for Food/Transport/Fun, colors from hex constants matching CSS palette
    - Write `updateChart(transactions)`: calls `getCategoryTotals`, sets `chartInstance.data.datasets[0].data`, calls `chartInstance.update()`
    - Handle empty-data state as required (all zeros / placeholder display)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 7.2, 7.5_

  - [ ]* 7.2 Write unit tests for Chart helper functions
    - Test `getCategoryTotals()` sums each category correctly
    - Test `getCategoryTotals()` returns zeros for all categories when transactions array is empty
    - _Requirements: 5.1, 5.4_

- [x] 8. Implement js/app.js — Section 5: UI
  - [x] 8.1 Write UI functions
    - Write `createListItem(transaction)`: creates `<li>` with `.transaction-name`, `.transaction-amount` (via `formatCurrency`), `.category-badge` (text label + color), and `<button class="delete-btn" data-id="{id}" aria-label="Delete {name}">×</button>`
    - Write `renderEmptyState()`: inserts `<li class="empty-state">` with a "no expenses recorded yet" message
    - Write `renderTransactionList(transactions)`: clears `#transaction-list` innerHTML; if empty calls `renderEmptyState()`; else appends each `createListItem(t)`
    - Write `updateBalance(transactions)`: sums amounts, sets `#total-balance.textContent` via `formatCurrency`; shows formatted zero when empty
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.4, 7.2, 7.6_

  - [ ]* 8.2 Write unit tests for UI helper functions
    - Test `createListItem()` produces a `<li>` with correct text content and `data-id` attribute
    - Test `updateBalance()` displays `$0.00` for an empty transactions array
    - _Requirements: 3.1, 4.1, 4.4_

- [x] 9. Implement js/app.js — Section 6: EVENT HANDLING
  - [x] 9.1 Write Event Handling functions and init
    - Write `init()`: calls `loadTransactions()`, `renderTransactionList()`, `updateBalance()`, `initChart('expense-chart')`, `updateChart()`
    - Write `handleFormSubmit(event)`: `preventDefault`, clears errors, reads field values, validates, if invalid shows errors and returns; otherwise builds transaction object (with `generateId()`), calls `addTransaction()` in a try/catch (catch displays storage error), then reloads transactions and calls `renderTransactionList()`, `updateBalance()`, `updateChart()`, `form.reset()`
    - Write `handleDeleteClick(event)`: checks `event.target.matches('.delete-btn')`, reads `data-id`, calls `deleteTransaction()`, reloads and refreshes list, balance, chart
    - Attach `#expense-form` → `'submit'` → `handleFormSubmit` and `#transaction-list` → `'click'` → `handleDeleteClick` (event delegation) inside `init()`
    - Attach `document.addEventListener('DOMContentLoaded', init)`
    - This section is the sole place DOM event listeners are attached
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 2.1, 2.3, 2.4, 3.2, 3.4, 3.5, 4.2, 4.3, 5.2, 5.3, 7.2, 7.7_

  - [ ]* 9.2 Write integration tests for form submit and delete flows
    - Test submitting a valid form adds a transaction and updates the list, balance, and chart
    - Test submitting with empty fields shows validation errors and does not persist
    - Test clicking a delete button removes the transaction and updates the list, balance, and chart
    - _Requirements: 1.2, 1.3, 2.1, 2.3, 3.4, 3.5, 4.2, 4.3, 5.2, 5.3_

- [x] 10. Final Checkpoint — End-to-end verification
  - Open `index.html` directly in a browser (no server needed).
  - Verify: add a Food, Transport, and Fun expense; confirm list, balance, and chart all update.
  - Verify: reload the page and confirm all transactions persist from Local Storage.
  - Verify: delete a transaction and confirm list, balance, and chart all update.
  - Verify: submit an empty form and confirm inline validation messages appear on all fields.
  - Verify: mobile layout at < 768 px and desktop layout at ≥ 768 px.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- There is exactly ONE JavaScript file (`js/app.js`) and ONE CSS file (`css/style.css`) — no additional files of either type.
- No inline `<style>` blocks and no `type="module"` on the script tag.
- Chart.js must be loaded from CDN (`https://cdn.jsdelivr.net/npm/chart.js`) before `app.js`.
- The six sections inside `app.js` must appear in order: Utils → Storage → Validation → Chart → UI → Event Handling.
- Each task references specific requirements for traceability.
- Checkpoints provide incremental validation before proceeding.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5.1"] },
    { "id": 5, "tasks": ["5.2", "6.1"] },
    { "id": 6, "tasks": ["6.2", "7.1"] },
    { "id": 7, "tasks": ["7.2", "8.1"] },
    { "id": 8, "tasks": ["8.2", "9.1"] },
    { "id": 9, "tasks": ["9.2"] }
  ]
}
```
