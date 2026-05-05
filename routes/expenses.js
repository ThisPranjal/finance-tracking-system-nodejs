const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

// GET /api/expenses - get all expenses for user
router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/expenses/budget/:budgetId - get expenses for specific budget
router.get('/budget/:budgetId', async (req, res) => {
  try {
    const expenses = await Expense.find({
      userId: req.userId,
      budgetId: req.params.budgetId,
    }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/expenses - create expense
router.post('/', async (req, res) => {
  try {
    const { budgetId, name, amount } = req.body;
    if (!budgetId || !name || !amount) return res.status(400).json({ message: 'budgetId, name and amount required' });

    const today = new Date();
    const date = `${String(today.getDate()).padStart(2,'0')}/${String(today.getMonth()+1).padStart(2,'0')}/${today.getFullYear()}`;

    const expense = new Expense({ userId: req.userId, budgetId, name, amount, date });
    await expense.save();
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/expenses/:id - delete expense
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Expense deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/expenses/all - delete all expenses for user
router.delete('/all/clear', async (req, res) => {
  try {
    await Expense.deleteMany({ userId: req.userId });
    res.json({ message: 'All expenses cleared' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
