import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import './Expenses.css';

export default function Expenses() {
  const { expenses, budgets, deleteExpense } = useApp();
  const [search, setSearch] = useState('');
  const [filterBudget, setFilterBudget] = useState('all');

  const getBudgetName = (budgetId) => {
    const b = budgets.find(b => b.id === budgetId);
    return b ? `${b.emoji} ${b.name}` : 'Unknown';
  };

  const filtered = [...expenses]
    .sort((a, b) => b.id - a.id)
    .filter(e => {
      const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
      const matchBudget = filterBudget === 'all' || e.budgetId === parseInt(filterBudget);
      return matchSearch && matchBudget;
    });

  const total = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">All Expenses</h1>
      </div>

      <div className="expenses-filters">
        <input
          className="search-input"
          type="text"
          placeholder="🔍  Search expenses..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="filter-select" value={filterBudget} onChange={e => setFilterBudget(e.target.value)}>
          <option value="all">All Budgets</option>
          {budgets.map(b => (
            <option key={b.id} value={b.id}>{b.emoji} {b.name}</option>
          ))}
        </select>
      </div>

      <div className="expenses-summary">
        <span>{filtered.length} expense{filtered.length !== 1 ? 's' : ''}</span>
        <span className="total-sum">Total: <strong>${total.toLocaleString()}</strong></span>
      </div>

      <div className="table-card">
        <table className="expense-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Budget</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(exp => (
              <tr key={exp._id}>
                <td>{exp.name}</td>
                <td><span className="budget-tag">{getBudgetName(exp.budgetId)}</span></td>
                <td><strong>${exp.amount.toLocaleString()}</strong></td>
                <td>{exp.date}</td>
                <td>
                  <button className="delete-btn" onClick={() => deleteExpense(exp._id)}>
                    <TrashIcon />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center', color: '#7c7c99', padding: '40px' }}>No expenses found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TrashIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
}
