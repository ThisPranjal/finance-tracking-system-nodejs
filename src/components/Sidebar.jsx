import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import './Sidebar.css';

const NAV = [
  { path: '/dashboard',  label: 'Dashboard',   icon: 'grid'    },
  { path: '/budgets',    label: 'Budgets',      icon: 'budget'  },
  { path: '/expenses',   label: 'Expenses',     icon: 'expense' },
  { path: '/ai-advisor', label: 'AI Advisor',   icon: 'ai'      },
  { path: '/profile',    label: 'Profile',      icon: 'profile' },
];

function Icon({ t }) {
  const s = { width:18, height:18, viewBox:'0 0 24 24', fill:'none', stroke:'currentColor', strokeWidth:2 };
  if (t==='grid')    return <svg {...s}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
  if (t==='budget')  return <svg {...s}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
  if (t==='expense') return <svg {...s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>;
  if (t==='ai')      return <svg {...s}><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.2"/></svg>;
  if (t==='profile') return <svg {...s}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
  return null;
}

export default function Sidebar({ onLogout }) {
  const { user, budgets, totalBudget, totalSpend, clearAllData } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleLogout = () => { onLogout(); navigate('/'); };
  const handleClear = () => { clearAllData(); setConfirmClear(false); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">💰</div>
        <span className="logo-text">Finance Tracker</span>
      </div>

      {/* Nav links */}
      <nav className="sidebar-nav">
        {NAV.map(item => (
          <NavLink key={item.path} to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon"><Icon t={item.icon} /></span>
            <span>{item.label}</span>
            {item.path === '/ai-advisor' && <span className="nav-badge">AI</span>}
          </NavLink>
        ))}
      </nav>

      {/* Quick stats */}
      <div className="sidebar-stats">
        <div className="sidebar-stat">
          <span className="sidebar-stat-label">Total Budget</span>
          <span className="sidebar-stat-value">${totalBudget.toLocaleString()}</span>
        </div>
        <div className="sidebar-stat">
          <span className="sidebar-stat-label">Total Spent</span>
          <span className="sidebar-stat-value">${totalSpend.toLocaleString()}</span>
        </div>
        <div className="sidebar-stat">
          <span className="sidebar-stat-label">Remaining</span>
          <span className="sidebar-stat-value" style={{ color: (totalBudget-totalSpend)<0?'#ef4444':'#22c55e' }}>
            ${(totalBudget - totalSpend).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Profile button */}
      <div className="sidebar-profile-section">
        <button className="sidebar-profile-btn" onClick={() => setMenuOpen(!menuOpen)}>
          <div className="profile-avatar-circle" style={{ background: user.avatarColor || '#6c47ff' }}>
            {user.avatar}
          </div>
          <div className="profile-btn-info">
            <span className="profile-btn-name">{user.displayName || user.name}</span>
            <span className="profile-btn-email">{user.email}</span>
          </div>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft:'auto', flexShrink:0, opacity:0.4 }}>
            <polyline points={menuOpen ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
          </svg>
        </button>

        {menuOpen && (
          <div className="profile-dropdown">
            <div className="profile-dropdown-header">
              <div className="profile-avatar-circle lg" style={{ background: user.avatarColor || '#6c47ff' }}>
                {user.avatar}
              </div>
              <div>
                <div className="pd-name">{user.displayName || user.name}</div>
                <div className="pd-email">{user.email}</div>
              </div>
            </div>
            <div className="pd-divider"/>
            <button className="pd-item" onClick={() => { navigate('/profile'); setMenuOpen(false); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Edit Profile
            </button>
            <button className="pd-item warn" onClick={() => { setConfirmClear(true); setMenuOpen(false); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M9 6V4h6v2"/></svg>
              Clear All Data
            </button>
            <div className="pd-divider"/>
            <button className="pd-item danger" onClick={handleLogout}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Confirm clear */}
      {confirmClear && (
        <div className="confirm-overlay" onClick={() => setConfirmClear(false)}>
          <div className="confirm-box" onClick={e => e.stopPropagation()}>
            <div style={{ fontSize:40, marginBottom:12 }}>⚠️</div>
            <h3>Clear All Data?</h3>
            <p>This permanently deletes all budgets and expenses. Cannot be undone.</p>
            <div className="confirm-actions">
              <button className="confirm-cancel" onClick={() => setConfirmClear(false)}>Cancel</button>
              <button className="confirm-ok" onClick={handleClear}>Yes, Clear All</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
