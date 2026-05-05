# 💰 Expense Tracker

A full-featured expense tracking app built with React — matches the screenshots from the TubeGuruji YouTube tutorial.

## ✨ Features

- 📊 **Dashboard** — Total budget, total spend, activity bar chart, latest budgets & expenses
- 💼 **Budgets** — Create, edit, delete budgets with emoji picker and progress bars
- 🧾 **Expenses** — View all expenses with search & filter by budget
- 📋 **Expense Detail** — Per-budget expense management (add/delete expenses)
- 🆙 **Upgrade** — Pricing plans page
- 🔐 **Login Page** — Sign in with email or social buttons
- 💾 **Local Storage** — All data persists in your browser

---

## 🚀 How to Run

### Prerequisites
Make sure you have **Node.js** installed (v16 or higher).
Download from: https://nodejs.org

### Steps

1. **Extract** the zip file to a folder on your PC

2. **Open terminal / command prompt** in that folder

3. **Install dependencies:**
   ```
   npm install
   ```

4. **Start the app:**
   ```
   npm start
   ```

5. **Open browser** at: http://localhost:3000

---

## 📁 Project Structure

```
expense-tracker/
├── public/
│   └── index.html
├── src/
│   ├── context/
│   │   └── AppContext.js       ← Global state (budgets, expenses)
│   ├── components/
│   │   ├── Sidebar.js          ← Navigation sidebar
│   │   ├── BudgetCard.js       ← Reusable budget card
│   │   └── CreateBudgetModal.js ← Create budget popup
│   ├── pages/
│   │   ├── Login.js            ← Sign in page
│   │   ├── Dashboard.js        ← Main dashboard
│   │   ├── Budgets.js          ← All budgets grid
│   │   ├── ExpenseDetail.js    ← Per-budget expenses
│   │   ├── Expenses.js         ← All expenses list
│   │   └── Upgrade.js          ← Pricing page
│   ├── App.js                  ← Routing & auth
│   └── index.js                ← Entry point
└── package.json
```

---

## 🛠 Tech Stack

- **React 18** + **React Router v6**
- **Recharts** for bar charts
- **CSS** (no Tailwind, pure CSS variables)
- **LocalStorage** for data persistence

---

## 📝 Notes

- Click any budget card to open its expense detail page
- Use the **+** card in Budgets page to create new budgets
- Click the emoji button in the modal to pick a different emoji
- All data is saved in your browser's localStorage automatically
- To reset all data: open DevTools → Application → LocalStorage → Clear
