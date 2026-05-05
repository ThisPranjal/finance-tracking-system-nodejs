import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import './BudgetCard.css';

export default function BudgetCard({ budget }) {
  const { getTotalSpend, getExpensesByBudget } = useApp();
  const navigate = useNavigate();
  const spent = getTotalSpend(budget._id);
  const remaining = budget.amount - spent;
  const pct = Math.min((spent / budget.amount) * 100, 100);
  const itemCount = getExpensesByBudget(budget._id).length;

  return (
    <div className="budget-card" onClick={() => navigate(`/expenses/${budget._id}`)}>
      <div className="budget-card-top">
        <div className="budget-emoji-wrap">
          <span className="budget-emoji">{budget.emoji}</span>
        </div>
        <div className="budget-info">
          <div className="budget-name">{budget.name}</div>
          <div className="budget-items">{itemCount} Item{itemCount !== 1 ? 's' : ''}</div>
        </div>
        <div className="budget-amount">${budget.amount.toLocaleString()}</div>
      </div>
      <div className="budget-card-bottom">
        <div className="budget-meta">
          <span className="budget-spend">${spent.toLocaleString()} Spend</span>
          <span className={`budget-remaining ${remaining < 0 ? 'over' : ''}`}>
            ${Math.abs(remaining).toLocaleString()} {remaining < 0 ? 'Over' : 'Remaining'}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${pct}%`, background: pct > 90 ? '#ef4444' : 'var(--primary)' }}
          />
        </div>
      </div>
    </div>
  );
}
