import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import './Profile.css';

const COLORS = ['#6c47ff','#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#ec4899','#8b5cf6','#14b8a6'];
const CURRENCIES = ['USD ($)', 'EUR (€)', 'GBP (£)', 'INR (₹)', 'JPY (¥)', 'AUD (A$)', 'CAD (C$)'];

export default function Profile() {
  const { user, updateProfile, budgets, expenses, totalBudget, totalSpend } = useApp();

  const [form, setForm] = useState({
    displayName: user?.displayName || user?.name || '',
    bio: user?.bio || '',
    currency: user?.currency || 'USD ($)',
    monthlyIncome: user?.monthlyIncome || '',
    avatarColor: user?.avatarColor || '#6c47ff',
  });

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!form.displayName.trim()) return;
    setSaving(true);
    setError('');
    try {
      await updateProfile({ ...form, displayName: form.displayName.trim() });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err.message || 'Failed to save. Make sure backend is running.');
    } finally {
      setSaving(false);
    }
  };

  const avatar = form.displayName ? form.displayName[0].toUpperCase() : '?';

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information and preferences</p>
        </div>
      </div>

      <div className="profile-layout">
        {/* Left: avatar + stats */}
        <div className="profile-left">

          {/* Avatar preview card */}
          <div className="profile-card">
            <div className="profile-avatar-preview" style={{ background: form.avatarColor }}>
              {avatar}
            </div>
            <div className="profile-preview-name">{form.displayName || 'Your Name'}</div>
            <div className="profile-preview-email">{user?.email || ''}</div>
            {form.bio && <p className="profile-preview-bio">"{form.bio}"</p>}

            <div className="color-section">
              <div className="color-label">Avatar Color</div>
              <div className="color-grid">
                {COLORS.map(c => (
                  <button
                    key={c}
                    className={`color-dot ${form.avatarColor === c ? 'selected' : ''}`}
                    style={{ background: c }}
                    onClick={() => handleChange('avatarColor', c)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Stats card */}
          <div className="profile-stats-card">
            <h3 className="ps-title">Account Overview</h3>
            <div className="ps-row"><span>Total Budgets</span><strong>{budgets.length}</strong></div>
            <div className="ps-row"><span>Total Expenses</span><strong>{expenses.length}</strong></div>
            <div className="ps-row"><span>Total Budget</span><strong>${totalBudget.toLocaleString()}</strong></div>
            <div className="ps-row"><span>Total Spent</span><strong>${totalSpend.toLocaleString()}</strong></div>
            <div className="ps-row">
              <span>Remaining</span>
              <strong style={{ color: (totalBudget - totalSpend) < 0 ? '#ef4444' : '#22c55e' }}>
                ${(totalBudget - totalSpend).toLocaleString()}
              </strong>
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="profile-right">
          <div className="profile-form-card">
            <h3 className="pf-section-title">Personal Information</h3>

            <div className="pf-field">
              <label>Display Name <span className="required">*</span></label>
              <input
                type="text"
                placeholder="How should we call you?"
                value={form.displayName}
                onChange={e => handleChange('displayName', e.target.value)}
              />
              <span className="pf-hint">This name appears on your dashboard and sidebar</span>
            </div>

            <div className="pf-field">
              <label>Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="disabled-input"
              />
              <span className="pf-hint">Email cannot be changed</span>
            </div>

            <div className="pf-field">
              <label>Bio / Note</label>
              <textarea
                placeholder="e.g. Saving for a house, tracking monthly expenses..."
                value={form.bio}
                onChange={e => handleChange('bio', e.target.value)}
                rows={3}
              />
            </div>

            <h3 className="pf-section-title" style={{ marginTop: 28 }}>Financial Preferences</h3>

            <div className="pf-row">
              <div className="pf-field">
                <label>Currency</label>
                <select value={form.currency} onChange={e => handleChange('currency', e.target.value)}>
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="pf-field">
                <label>Monthly Income</label>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  value={form.monthlyIncome}
                  onChange={e => handleChange('monthlyIncome', e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="pf-error">⚠️ {error}</div>
            )}

            <div className="pf-actions">
              <button
                className={`pf-save-btn ${!form.displayName.trim() || saving ? 'disabled' : ''} ${saved ? 'saved' : ''}`}
                onClick={handleSave}
                disabled={!form.displayName.trim() || saving}
              >
                {saving ? 'Saving...' : saved ? '✓ Saved Successfully!' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
