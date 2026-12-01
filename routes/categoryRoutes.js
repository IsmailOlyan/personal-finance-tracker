import express from 'express';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const DEFAULT_CATEGORIES = {
  income: ['Salary', 'Freelance', 'Business', 'Investments', 'Gifts', 'Other Income'],
  expense: [
    'Food',
    'Groceries',
    'Transport',
    'Housing',
    'Utilities',
    'Healthcare',
    'Entertainment',
    'Shopping',
    'Education',
    'Other Expense'
  ]
};

router.get('/', protect, (req, res) => {
  const { type } = req.query;

  if (type === 'income' || type === 'expense') {
    return res.status(200).json({
      type,
      categories: DEFAULT_CATEGORIES[type]
    });
  }

  res.status(200).json({
    categories: DEFAULT_CATEGORIES,
    all: [...new Set([...DEFAULT_CATEGORIES.income, ...DEFAULT_CATEGORIES.expense])]
  });
});

export default router;