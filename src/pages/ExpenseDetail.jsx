import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import CreateBudgetModal from '../components/CreateBudgetModal.jsx';
import './ExpenseDetail.css';

export default function ExpenseDetail() {
  const { id } = useParams();
  const budgetId = id;
  const navigate = useNavigate();
  const { budgets, getExpensesByBudget, getTotalSpend, addExpense, deleteExpense, deleteBudget } = useApp();

  const budget = budgets.find(b => b._id === budgetId);
  const [expName, setExpName] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);

  if (!budget) {
    return (
      <div className="page">
        <div className="not-found">
          <h2>Budget not found</h2>
          <button className="btn-back" onClick={() => navigate('/budgets')}>← Back to Budgets</button>
        </div>
      </div>
    );
  }

  const expenses = getExpensesByBudget(budgetId);
  const spent = getTotalSpend(budgetId);
  const remaining = budget.amount - spent;
  const pct = Math.min((spent / budget.amount) * 100, 100);

  const handleAddExpense = () => {
    if (!expName.trim() || !expAmount || parseFloat(expAmount) <= 0) return;
    addExpense(budgetId, expName.trim(), expAmount);
    setExpName('');
    setExpAmount('');
  };

  const handleDelete = () => {
    if (window.confirm(`Delete "${budget.name}" budget and all its expenses?`)) {
      deleteBudget(budgetId);
      navigate('/budgets');
    }
  };

  return (
    <div className="page">
      <div className="detail-header">
        <button className="btn-back-arrow" onClick={() => navigate(-1)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          My Expenses
        </button>
        <div className="detail-actions">
          <button className="btn-edit" onClick={() => setShowEditModal(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </button>
          <button className="btn-delete-budget" onClick={handleDelete}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
            Delete
          </button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Budget Summary */}
        <div>
          <div className="budget-summary-card">
            <div className="bsc-top">
              <div className="bsc-emoji-wrap">
                <span>{budget.emoji}</span>
              </div>
              <div className="bsc-info">
                <div className="bsc-name">{budget.name}</div>
                <div className="bsc-items">{expenses.length} Item{expenses.length !== 1 ? 's' : ''}</div>
              </div>
              <div className="bsc-amount">${budget.amount.toLocaleString()}</div>
            </div>
            <div className="bsc-meta">
              <span>${spent.toLocaleString()} Spend</span>
              <span className={remaining < 0 ? 'over' : ''}>${Math.abs(remaining).toLocaleString()} {remaining < 0 ? 'Over' : 'Remaining'}</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%`, background: pct > 90 ? '#ef4444' : 'var(--primary)' }} />
            </div>
          </div>

          {/* Expense Table */}
          <div className="table-card" style={{ marginTop: 24 }}>
            <h3 className="section-title">Latest Expenses</h3>
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Name</th><th>Amount</th><th>Date</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map(exp => (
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
                {expenses.length === 0 && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: '#7c7c99', padding: '24px' }}>No expenses yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Expense Form */}
        <div className="add-expense-card">
          <h3 className="section-title">Add Expense</h3>
          <div className="form-field">
            <label>Expense Name</label>
            <input
              type="text"
              placeholder="e.g. Bedroom Decor"
              value={expName}
              onChange={e => setExpName(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Expense Amount</label>
            <input
              type="number"
              placeholder="e.g. 1000"
              value={expAmount}
              onChange={e => setExpAmount(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddExpense()}
            />
          </div>
          <button
            className={`add-exp-btn ${!expName.trim() || !expAmount ? 'disabled' : ''}`}
            onClick={handleAddExpense}
            disabled={!expName.trim() || !expAmount}
          >
            Add New Expense
          </button>
        </div>
      </div>

      {showEditModal && (
        <EditBudgetModal budget={budget} onClose={() => setShowEditModal(false)} />
      )}
    </div>
  );
}

function EditBudgetModal({ budget, onClose }) {
  const { updateBudget } = useApp();
  const [name, setName] = useState(budget.name);
  const [amount, setAmount] = useState(budget.amount);
  const [emoji, setEmoji] = useState(budget.emoji);

  const EMOJIS = ['🛍️','🏠','🌴','🚗','📹','🍔','✈️','💊','🎮','📚','👗','💡','🐶','🏋️','🎵','💼','🎓','🧴','⚽','🎨'];
  const [showPicker, setShowPicker] = useState(false);

  const handleSave = () => {
    if (!name.trim() || !amount) return;
    updateBudget(budget._id, name.trim(), emoji, amount);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Edit Budget</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="emoji-selector" style={{ position: 'relative', marginBottom: 18 }}>
          <button style={{ fontSize: 32, background: '#f8f9ff', border: '2px solid #e8eaf0', borderRadius: 12, width: 60, height: 60, cursor: 'pointer' }} onClick={() => setShowPicker(!showPicker)}>{emoji}</button>
          {showPicker && (
            <div style={{ position: 'absolute', top: 68, left: 0, background: 'white', border: '1px solid #e8eaf0', borderRadius: 8, padding: 10, display: 'flex', flexWrap: 'wrap', gap: 4, width: 260, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 10 }}>
              {EMOJIS.map(e => <button key={e} style={{ fontSize: 22, width: 38, height: 38, border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 8 }} onClick={() => { setEmoji(e); setShowPicker(false); }}>{e}</button>)}
            </div>
          )}
        </div>
        <div className="modal-field">
          <label>Budget Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="modal-field">
          <label>Budget Amount</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <button className="modal-create-btn" onClick={handleSave}>Save Changes</button>
      </div>
    </div>
  );
}

function TrashIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
}
