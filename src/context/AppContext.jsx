import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api.js';

const AppContext = createContext();

export function AppProvider({ children, userAuth, onUpdateUser }) {
  const [user, setUser] = useState({
    ...userAuth,
    avatar: (userAuth?.displayName || userAuth?.email || 'U')[0].toUpperCase(),
  });
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all data on mount
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [budgetsData, expensesData] = await Promise.all([
        api.getBudgets(),
        api.getExpenses(),
      ]);
      setBudgets(budgetsData);
      setExpenses(expensesData);
    } catch (err) {
      console.error('Failed to load data:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const updateProfile = async (updates) => {
    try {
      const updated = await api.updateProfile(updates);
      const newUser = {
        ...updated,
        avatar: (updated.displayName || updated.email || 'U')[0].toUpperCase(),
      };
      setUser(newUser);
      if (onUpdateUser) onUpdateUser(newUser);
      return updated;
    } catch (err) {
      throw err;
    }
  };

  const addBudget = async (name, emoji, amount) => {
    const budget = await api.createBudget(name, emoji, amount);
    setBudgets(prev => [budget, ...prev]);
    return budget._id;
  };

  const deleteBudget = async (id) => {
    await api.removeBudget(id);
    setBudgets(prev => prev.filter(b => b._id !== id));
    setExpenses(prev => prev.filter(e => e.budgetId !== id));
  };

  const updateBudget = async (id, name, emoji, amount) => {
    const updated = await api.editBudget(id, name, emoji, amount);
    setBudgets(prev => prev.map(b => b._id === id ? updated : b));
  };

  const addExpense = async (budgetId, name, amount) => {
    const expense = await api.createExpense(budgetId, name, amount);
    setExpenses(prev => [expense, ...prev]);
  };

  const deleteExpense = async (id) => {
    await api.removeExpense(id);
    setExpenses(prev => prev.filter(e => e._id !== id));
  };

  const clearAllData = async () => {
    await api.clearAllExpenses();
    // Also delete all budgets one by one
    for (const b of budgets) {
      await api.removeBudget(b._id);
    }
    setBudgets([]);
    setExpenses([]);
  };

  const getTotalSpend = (budgetId) =>
    expenses
      .filter(e => e.budgetId === budgetId || e.budgetId?._id === budgetId)
      .reduce((s, e) => s + e.amount, 0);

  const getExpensesByBudget = (budgetId) =>
    expenses.filter(e => e.budgetId === budgetId || e.budgetId?._id === budgetId);

  const totalBudget = budgets.reduce((s, b) => s + b.amount, 0);
  const totalSpend = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <AppContext.Provider value={{
      user, loading,
      budgets, expenses,
      updateProfile,
      addBudget, deleteBudget, updateBudget,
      addExpense, deleteExpense, clearAllData,
      getTotalSpend, getExpensesByBudget,
      totalBudget, totalSpend,
      refreshData: loadData,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
