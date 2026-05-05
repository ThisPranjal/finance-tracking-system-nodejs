import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import BudgetCard from '../components/BudgetCard.jsx';
import CreateBudgetModal from '../components/CreateBudgetModal.jsx';
import './Budgets.css';

export default function Budgets() {
  const { budgets } = useApp();
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">My Budgets</h1>
      </div>

      <div className="budgets-grid">
        {/* Create New Card */}
        <div className="create-budget-card" onClick={() => setShowModal(true)}>
          <div className="create-plus">+</div>
          <div className="create-label">Create New Budget</div>
        </div>

        {/* Budget Cards */}
        {budgets.map(b => (
          <BudgetCard key={b.id} budget={b} />
        ))}
      </div>

      {showModal && (
        <CreateBudgetModal onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
