import React, { useState } from 'react';
import { loginUser, registerUser } from '../api.js';
import './Login.css';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password.trim()) { setError('Email and password are required'); return; }
    if (mode === 'register' && !displayName.trim()) { setError('Display name is required'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      let data;
      if (mode === 'login') {
        data = await loginUser(email.trim(), password);
      } else {
        data = await registerUser(email.trim(), password, displayName.trim());
      }
      // Save token
      localStorage.setItem('ft_token', data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter') handleSubmit(); };

  return (
    <div className="login-layout">
      {/* Left panel */}
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-logo-white">
            <div className="logo-icon-white">💰</div>
            <span>Finance Tracker</span>
          </div>
          <div className="login-tagline">
            <h1>Welcome to Finance Tracker 🚀</h1>
            <p>Track your budgets, manage expenses, and get AI-powered financial advice — all in one place.</p>
          </div>
          <div className="login-features">
            <div className="lf-item">📊 Visual budget tracking</div>
            <div className="lf-item">🤖 AI financial advisor</div>
            <div className="lf-item">☁️ Data saved to MongoDB</div>
            <div className="lf-item">🔒 Secure JWT authentication</div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="login-right">
        <div className="login-card">
          <div className="login-card-logo">
            <div className="logo-icon-small">💰</div>
            <span className="login-card-logo-text">Finance Tracker</span>
          </div>

          <h2 className="login-title">{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
          <p className="login-subtitle">
            {mode === 'login' ? 'to continue to Finance Tracker' : 'start tracking your finances'}
          </p>

          {/* Mode toggle */}
          <div className="login-mode-toggle">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign In</button>
            <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError(''); }}>Register</button>
          </div>

          {mode === 'register' && (
            <div className="login-field">
              <label>Display Name</label>
              <input type="text" placeholder="e.g. Pranjal" value={displayName}
                onChange={e => setDisplayName(e.target.value)} onKeyDown={handleKey} autoFocus />
            </div>
          )}

          <div className="login-field">
            <label>Email address</label>
            <input type="email" placeholder="you@example.com" value={email}
              onChange={e => setEmail(e.target.value)} onKeyDown={handleKey}
              autoFocus={mode === 'login'} />
          </div>

          <div className="login-field">
            <label>Password</label>
            <input type="password" placeholder="Min 6 characters" value={password}
              onChange={e => setPassword(e.target.value)} onKeyDown={handleKey} />
          </div>

          {error && <div className="login-error">⚠️ {error}</div>}

          <button
            className={`login-continue-btn ${loading ? 'disabled' : ''}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>

          <p className="login-signup">
            {mode === 'login' ? "No account? " : "Already have an account? "}
            <a href="#toggle" onClick={e => { e.preventDefault(); setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </a>
          </p>

          <div className="login-backend-note">
            🔒 Secured with Node.js + MongoDB
          </div>
        </div>
      </div>
    </div>
  );
}
