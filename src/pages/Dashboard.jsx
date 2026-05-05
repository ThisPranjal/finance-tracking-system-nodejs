import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import BudgetCard from '../components/BudgetCard.jsx';
import './Dashboard.css';

export default function Dashboard() {
  const { user, loading, budgets, expenses, totalBudget, totalSpend, getTotalSpend, getExpensesByBudget, deleteExpense } = useApp();
  const displayName = (user.displayName || user.name || 'User');

  const chartData = budgets.map(b => ({
    name: b.name,
    totalSpend: getTotalSpend(b.id),
    amount: b.amount - getTotalSpend(b.id),
  }));

  const latestExpenses = [...expenses]
    .sort((a, b) => b.id - a.id)
    .slice(0, 8);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hi, {displayName} ✌️</h1>
          <p className="page-subtitle">Here's what happenning with your money, Lets Manage your expense</p>
        </div>
        <div className="user-avatar-header">{user.avatar}</div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Budget</div>
            <div className="stat-value">${totalBudget.toLocaleString()}</div>
          </div>
          <div className="stat-icon stat-icon--purple">
            <PiggyIcon />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Spend</div>
            <div className="stat-value">${totalSpend.toLocaleString()}</div>
          </div>
          <div className="stat-icon stat-icon--purple">
            <ReceiptIcon />
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">No. Of Budget</div>
            <div className="stat-value">{budgets.length}</div>
          </div>
          <div className="stat-icon stat-icon--purple">
            <WalletIcon />
          </div>
        </div>
      </div>

      {/* Chart + Latest Budgets */}
      <div className="dashboard-grid">
        <div className="chart-card">
          <h3 className="section-title">Activity</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} barCategoryGap="35%">
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#7c7c99' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#7c7c99' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 13 }}
                cursor={{ fill: 'rgba(108,71,255,0.05)' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="totalSpend" fill="#4f3de8" radius={[6,6,0,0]} name="totalSpend" />
              <Bar dataKey="amount" fill="#b9adf8" radius={[6,6,0,0]} name="amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="latest-budgets">
          <h3 className="section-title">Latest Budgets</h3>
          <div className="latest-budget-list">
            {budgets.slice(0, 4).map(b => (
              <BudgetCard key={b.id} budget={b} />
            ))}
          </div>
        </div>
      </div>

      {/* Latest Expenses Table */}
      <div className="table-card">
        <h3 className="section-title">Latest Expenses</h3>
        <table className="expense-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {latestExpenses.map(exp => (
              <tr key={exp._id}>
                <td>{exp.name}</td>
                <td>{exp.amount}</td>
                <td>{exp.date}</td>
                <td>
                  <button className="delete-btn" onClick={() => deleteExpense(exp._id)}>
                    <TrashIcon />
                  </button>
                </td>
              </tr>
            ))}
            {latestExpenses.length === 0 && (
              <tr><td colSpan="4" style={{ textAlign: 'center', color: '#7c7c99', padding: '32px' }}>No expenses yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PiggyIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M19 11c0-1.1-.9-2-2-2H7c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2v-2zm-8 2H8v-2h3v2zm5 0h-3v-2h3v2z"/><path d="M4 9.5C4 7.57 5.57 6 7.5 6h9C18.43 6 20 7.57 20 9.5V10h1v4h-1v.5c0 1.93-1.57 3.5-3.5 3.5H15v2h-2v-2H11v2H9v-2H7.5C5.57 18 4 16.43 4 14.5V10H3V6h1v3.5z"/></svg>;
}
function ReceiptIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M18 2H6c-1.1 0-2 .9-2 2v18l4-2 4 2 4-2 4 2V4c0-1.1-.9-2-2-2zm-2 12H8v-2h8v2zm0-4H8V8h8v2z"/></svg>;
}
function WalletIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="white"><path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>;
}
function TrashIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
}
