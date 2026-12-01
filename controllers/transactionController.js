import Transaction from '../models/transaction.js';

// Create a new transaction (income or expense)
export const createTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date } = req.body;

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      amount,
      category,
      description,
      date
    });

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction
    });
  } catch (error) {
    res.status(400).json({
      message: 'Failed to create transaction',
      error: error.message
    });
  }
};

// Get all transactions for the logged-in user
export const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id }).sort({
      date: -1
    });

    res.status(200).json({
      count: transactions.length,
      transactions
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
};

// Get single transaction by ID (owned by logged-in user)
export const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this transaction' });
    }

    res.status(200).json({ transaction });
  } catch (error) {
    res.status(400).json({ message: 'Invalid transaction ID', error: error.message });
  }
};

// Update transaction by ID
export const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this transaction' });
    }

    const { type, amount, category, description, date } = req.body;

    if (type !== undefined) transaction.type = type;
    if (amount !== undefined) transaction.amount = amount;
    if (category !== undefined) transaction.category = category;
    if (description !== undefined) transaction.description = description;
    if (date !== undefined) transaction.date = date;

    const updated = await transaction.save();

    res.status(200).json({
      message: 'Transaction updated successfully',
      transaction: updated
    });
  } catch (error) {
    res.status(400).json({ message: 'Failed to update transaction', error: error.message });
  }
};

// Delete transaction by ID
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this transaction' });
    }

    await transaction.deleteOne();

    res.status(200).json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete transaction', error: error.message });
  }
};

// Get financial summary (totalIncome, totalExpense, balance)
export const getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id });

    let totalIncome = 0;
    let totalExpense = 0;

    for (const item of transactions) {
      if (item.type === 'income') {
        totalIncome += item.amount;
      } else if (item.type === 'expense') {
        totalExpense += item.amount;
      }
    }

    const balance = totalIncome - totalExpense;

    res.status(200).json({
      totalIncome,
      totalExpense,
      balance
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to calculate summary', error: error.message });
  }
};

// Get monthly summary grouped by month and category
export const getMonthlySummary = async (req, res) => {
  try {
    const { month } = req.query; // Optional format: YYYY-MM (e.g., "2026-11")
    const transactions = await Transaction.find({ user: req.user._id });

    const summaryMap = {};

    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      const yearMonth = `${txDate.getUTCFullYear()}-${String(
        txDate.getUTCMonth() + 1
      ).padStart(2, '0')}`;

      if (month && yearMonth !== month) {
        continue;
      }

      if (!summaryMap[yearMonth]) {
        summaryMap[yearMonth] = {
          month: yearMonth,
          totalIncome: 0,
          totalExpense: 0,
          net: 0,
          byCategory: {}
        };
      }

      const absAmount = Math.abs(tx.amount);
      const cat = tx.category || 'Uncategorized';

      if (!summaryMap[yearMonth].byCategory[cat]) {
        summaryMap[yearMonth].byCategory[cat] = {
          income: 0,
          expense: 0
        };
      }

      if (tx.type === 'income') {
        summaryMap[yearMonth].totalIncome += absAmount;
        summaryMap[yearMonth].byCategory[cat].income += absAmount;
      } else if (tx.type === 'expense') {
        summaryMap[yearMonth].totalExpense += absAmount;
        summaryMap[yearMonth].byCategory[cat].expense += absAmount;
      }

      summaryMap[yearMonth].net =
        summaryMap[yearMonth].totalIncome - summaryMap[yearMonth].totalExpense;
    }

    const monthlySummary = Object.values(summaryMap).sort((a, b) =>
      b.month.localeCompare(a.month)
    );

    res.status(200).json({
      count: monthlySummary.length,
      summary: monthlySummary
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to generate monthly summary',
      error: error.message
    });
  }
};