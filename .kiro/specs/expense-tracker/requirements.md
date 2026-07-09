# Requirements Document

## Introduction

The Expense Tracker is a responsive, browser-based web application that enables users to manage daily personal expenses without requiring a backend server or user authentication. All data persists in the browser via the Local Storage API. Users can add, view, and delete expense transactions, monitor their total amount spent, and visualize spending distribution across categories through a pie chart. The application is built with HTML5, CSS3, and Vanilla JavaScript (ES6+). All styles live in a single file `css/style.css` and all JavaScript lives in a single file `js/app.js`.

## Glossary

- **Expense_Tracker**: The complete browser-based web application described in this document.
- **Transaction**: A single expense entry composed of an item name, a numeric amount, and a category.
- **Category**: One of three predefined classification labels for a transaction — Food, Transport, or Fun.
- **Transaction_List**: The scrollable UI component that displays all saved transactions.
- **Balance_Display**: The UI component at the top of the page showing the total amount spent across all transactions.
- **Expense_Form**: The input form UI component used to create a new transaction.
- **Pie_Chart**: The visual chart component that displays expense distribution by category.
- **Local_Storage**: The browser's Web Storage API used to persist transaction data.
- **App_Script**: The single JavaScript file (`js/app.js`) containing all application logic organized into clearly separated named sections: Storage, Validation, Chart, UI, Utils, and Event Handling.

---

## Requirements

### Requirement 1: Expense Input Form

**User Story:** As a user, I want to fill in an expense form with an item name, amount, and category, so that I can record a new transaction quickly.

#### Acceptance Criteria

1. THE Expense_Form SHALL contain a text input field for item name, a numeric input field for amount, and a dropdown selector with exactly the options Food, Transport, and Fun.
2. WHEN the user submits the Expense_Form with all fields correctly filled and an amount greater than 0, THE App_Script SHALL save the transaction, update the Transaction_List, update the Balance_Display, update the Pie_Chart, and reset all form fields to their default state.
3. WHEN the user submits the Expense_Form with one or more empty fields, THE App_Script SHALL display a descriptive inline validation message adjacent to each empty field.
4. WHEN the user submits the Expense_Form with an amount equal to 0 or less than 0, THE App_Script SHALL display a validation message stating that the amount must be greater than zero.
5. WHILE a validation message is visible, THE Expense_Form SHALL remain populated with the previously entered values so the user can correct the input without re-entering valid fields.

---

### Requirement 2: Transaction Persistence

**User Story:** As a user, I want my expense records to be saved in the browser, so that my data is still available after I close and reopen the page.

#### Acceptance Criteria

1. WHEN a transaction is successfully submitted, THE App_Script SHALL serialize the transaction and write it to Local Storage under a consistent key.
2. WHEN the Expense_Tracker page loads, THE App_Script SHALL read all previously saved transactions from Local Storage and display them.
3. WHEN a transaction is deleted, THE App_Script SHALL remove that transaction from Local Storage and retain all remaining transactions.
4. IF Local Storage is unavailable or throws an error, THEN THE App_Script SHALL catch the error and display a user-visible error message.

---

### Requirement 3: Transaction List

**User Story:** As a user, I want to see all my recorded expenses in a list, so that I can review what I have spent.

#### Acceptance Criteria

1. THE Transaction_List SHALL display each transaction's item name, formatted amount, and category.
2. WHEN the Expense_Tracker page loads with at least one saved transaction, THE App_Script SHALL render all saved transactions in the Transaction_List newest first.
3. WHEN there are no transactions, THE App_Script SHALL render an empty-state message inside the Transaction_List area indicating that no expenses have been recorded yet.
4. WHEN a new transaction is saved, THE App_Script SHALL prepend the new transaction entry to the Transaction_List without reloading the page.
5. WHEN the user clicks the delete control on a transaction entry, THE App_Script SHALL delete the transaction from Local Storage, remove the entry from the Transaction_List, update the Balance_Display, and update the Pie_Chart.

---

### Requirement 4: Total Balance Display

**User Story:** As a user, I want to see the total amount I have spent displayed prominently, so that I can track my overall expenditure at a glance.

#### Acceptance Criteria

1. THE Balance_Display SHALL show the sum of the amounts of all transactions formatted as a currency value.
2. WHEN a new transaction is saved, THE App_Script SHALL recalculate and update the Balance_Display immediately.
3. WHEN a transaction is deleted, THE App_Script SHALL recalculate and update the Balance_Display immediately.
4. WHEN there are no transactions, THE Balance_Display SHALL display a formatted zero value.

---

### Requirement 5: Pie Chart Visualization

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand which categories consume the most of my budget.

#### Acceptance Criteria

1. THE Pie_Chart SHALL display one segment per category that has at least one transaction, sized proportionally to the total amount spent in that category relative to all transactions.
2. WHEN a new transaction is saved, THE App_Script SHALL update the Pie_Chart to reflect the new category totals without a full page reload.
3. WHEN a transaction is deleted, THE App_Script SHALL update the Pie_Chart to reflect the revised category totals.
4. WHEN all transactions are deleted, THE App_Script SHALL render the Pie_Chart in an empty or placeholder state indicating no data is available.
5. THE Pie_Chart SHALL visually distinguish each of the three categories — Food, Transport, and Fun — using consistent, distinct colors throughout the application lifecycle.

---

### Requirement 6: Responsive Layout and Dashboard Design

**User Story:** As a user, I want the application to look clean and work well on both desktop and mobile screens, so that I can manage expenses from any device.

#### Acceptance Criteria

1. THE Expense_Tracker SHALL render a dashboard layout composed of a header section, an Expense_Form card, a summary card containing the Balance_Display, a Pie_Chart card, and a Transaction_List card.
2. THE Expense_Tracker SHALL apply a mobile-first responsive layout so that all cards stack vertically on screens narrower than 768 pixels and arrange into a multi-column layout on screens 768 pixels wide or wider.
3. THE Expense_Tracker SHALL apply rounded corners, soft box-shadow, and consistent spacing to all card components.
4. THE Expense_Tracker SHALL use a coherent color palette and typography scale that provides sufficient contrast meeting WCAG AA contrast ratio requirements for all text against its background.

---

### Requirement 7: Single-File JavaScript Architecture

**User Story:** As a developer, I want all JavaScript in a single file organized into clearly separated sections, so that the application is self-contained and easy to read without a module bundler.

#### Acceptance Criteria

1. ALL application logic SHALL reside in a single file `js/app.js`. There SHALL be no other JavaScript files.
2. THE App_Script SHALL be organized into clearly commented sections in this order: Utils (currency formatting and helpers), Storage (Local Storage read/write/delete), Validation (form field checking), Chart (Pie_Chart initialization and update), UI (Transaction_List rendering, Balance_Display update, empty state), and Event Handling (DOM event listeners and coordination logic).
3. THE Storage section SHALL contain functions to save a transaction, load all transactions, and delete a transaction by identifier, with no direct DOM manipulation.
4. THE Validation section SHALL contain a function that accepts form field values and returns a validation result object describing which fields are invalid and why.
5. THE Chart section SHALL contain functions to initialize the Pie_Chart on a canvas element and to update it with new category totals.
6. THE UI section SHALL contain functions to render the full Transaction_List, prepend a single transaction entry, remove a single transaction entry by identifier, and update the Balance_Display.
7. THE Event Handling section SHALL be the sole place where DOM event listeners are attached, and SHALL coordinate calls to the Storage, Validation, Chart, and UI sections.

---

### Requirement 8: Single-File CSS Architecture

**User Story:** As a developer, I want all styles in a single CSS file, so that the project stays simple and easy to maintain.

#### Acceptance Criteria

1. ALL styles SHALL reside in a single file `css/style.css`. There SHALL be no other CSS files and no inline `<style>` blocks in the HTML.
2. THE stylesheet SHALL use CSS custom properties (variables) for the color palette and spacing scale so that visual changes require editing only one location.
3. THE stylesheet SHALL be organized into clearly commented sections: Variables, Reset/Base, Layout, Header, Cards, Form, Transaction List, Chart, Balance Display, and Media Queries.
