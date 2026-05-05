import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Budgets from './pages/Budgets.jsx';
import Expenses from './pages/Expenses.jsx';
import ExpenseDetail from './pages/ExpenseDetail.jsx';
import AIAdvisor from './pages/AIAdvisor.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import './App.css';

function Layout({ onLogout }) {
  return (
    <div className="app-layout">
      <Sidebar onLogout={onLogout} />
      <main className="app-main">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/budgets" element={<Budgets />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/expenses/:id" element={<ExpenseDetail />} />
          <Route path="/ai-advisor" element={<AIAdvisor />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ft_user');
    const token = localStorage.getItem('ft_token');
    return saved && token ? JSON.parse(saved) : null;
  });

  const handleLogin = (userData) => {
    localStorage.setItem('ft_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('ft_user');
    localStorage.removeItem('ft_token');
    setUser(null);
  };

  const handleUpdateUser = (updated) => {
    localStorage.setItem('ft_user', JSON.stringify(updated));
    setUser(updated);
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <AppProvider userAuth={user} onUpdateUser={handleUpdateUser}>
      <Layout onLogout={handleLogout} />
    </AppProvider>
  );
}
