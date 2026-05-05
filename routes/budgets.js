const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/auth');

// All routes require auth
router.use(authMiddleware);

// GET /api/budgets - get all budgets for user
router.get('/', async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/budgets - create budget
router.post('/', async (req, res) => {
  try {
    const { name, emoji, amount } = req.body;
    if (!name || !amount) return res.status(400).json({ message: 'Name and amount required' });

    const budget = new Budget({ userId: req.userId, name, emoji: emoji || '💰', amount });
    await budget.save();
    res.status(201).json(budget);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/budgets/:id - update budget
router.put('/:id', async (req, res) => {
  try {
    const { name, emoji, amount } = req.body;
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { name, emoji, amount },
      { new: true }
    );
    if (!budget) return res.status(404).json({ message: 'Budget not found' });
    res.json(budget);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/budgets/:id - delete budget and its expenses
router.delete('/:id', async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!budget) return res.status(404).json({ message: 'Budget not found' });

    // Also delete all expenses for this budget
    await Expense.deleteMany({ budgetId: req.params.id, userId: req.userId });
    res.json({ message: 'Budget and its expenses deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
