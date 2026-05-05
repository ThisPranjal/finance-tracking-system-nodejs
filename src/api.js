// All API calls to the backend

const BASE_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('ft_token');

// Generic fetch helper
const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ── AUTH ──────────────────────────────────
export const registerUser = (email, password, displayName) =>
  apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, displayName }),
  });

export const loginUser = (email, password) =>
  apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

export const getMe = () => apiFetch('/auth/me');

export const updateProfile = (data) =>
  apiFetch('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });

// ── BUDGETS ───────────────────────────────
export const getBudgets = () => apiFetch('/budgets');

export const createBudget = (name, emoji, amount) =>
  apiFetch('/budgets', {
    method: 'POST',
    body: JSON.stringify({ name, emoji, amount }),
  });

export const editBudget = (id, name, emoji, amount) =>
  apiFetch(`/budgets/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name, emoji, amount }),
  });

export const removeBudget = (id) =>
  apiFetch(`/budgets/${id}`, { method: 'DELETE' });

// ── EXPENSES ──────────────────────────────
export const getExpenses = () => apiFetch('/expenses');

export const getExpensesByBudget = (budgetId) =>
  apiFetch(`/expenses/budget/${budgetId}`);

export const createExpense = (budgetId, name, amount) =>
  apiFetch('/expenses', {
    method: 'POST',
    body: JSON.stringify({ budgetId, name, amount }),
  });

export const removeExpense = (id) =>
  apiFetch(`/expenses/${id}`, { method: 'DELETE' });

export const clearAllExpenses = () =>
  apiFetch('/expenses/all/clear', { method: 'DELETE' });
