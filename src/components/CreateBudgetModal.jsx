import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import './CreateBudgetModal.css';

const EMOJIS = ['🛍️','🏠','🌴','🚗','📹','🍔','✈️','💊','🎮','📚','👗','💡','🐶','🏋️','🎵','💼','🎓','🧴','⚽','🎨'];

export default function CreateBudgetModal({ onClose, onCreated }) {
  const { addBudget } = useApp();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [emoji, setEmoji] = useState('😊');
  const [showPicker, setShowPicker] = useState(false);

  const handleCreate = () => {
    if (!name.trim() || !amount || parseFloat(amount) <= 0) return;
    const id = addBudget(name.trim(), emoji, amount);
    onCreated && onCreated(id);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Budget</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="emoji-selector">
          <button className="emoji-btn" onClick={() => setShowPicker(!showPicker)}>
            {emoji}
          </button>
          {showPicker && (
            <div className="emoji-picker">
              {EMOJIS.map(e => (
                <button key={e} className="emoji-opt" onClick={() => { setEmoji(e); setShowPicker(false); }}>
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-field">
          <label>Budget Name</label>
          <input
            type="text"
            placeholder="e.g. Home Decor"
            value={name}
            onChange={e => setName(e.target.value)}
            autoFocus
          />
        </div>

        <div className="modal-field">
          <label>Budget Amount</label>
          <input
            type="number"
            placeholder="e.g. 5000$"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
          />
        </div>

        <button
          className={`modal-create-btn ${!name.trim() || !amount ? 'disabled' : ''}`}
          onClick={handleCreate}
          disabled={!name.trim() || !amount}
        >
          Create Budget
        </button>
      </div>
    </div>
  );
}
