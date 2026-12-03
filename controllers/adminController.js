import User from '../models/User.js';
import Transaction from '../models/transaction.js';

// Guudmarka maamulaha (admin)
export const getOverview = async (req, res) => {
  try {
    const [totalUsers, totalTransactions, totals, topSpendingCategories] =
      await Promise.all([
        User.countDocuments(),
        Transaction.countDocuments(),
        Transaction.aggregate([
          { $group: { _id: '$type', total: { $sum: '$amount' } } }
        ]),
        Transaction.aggregate([
          { $match: { type: 'expense' } },
          { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
          { $sort: { total: -1 } },
          { $limit: 5 },
          { $project: { _id: 0, category: '$_id', total: 1, count: 1 } }
        ])
      ]);

    const totalFor = (type) => totals.find((item) => item._id === type)?.total || 0;

    res.status(200).json({
      totalUsers,
      totalTransactions,
      totalIncome: totalFor('income'),
      totalExpense: totalFor('expense'),
      topSpendingCategories
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to load admin overview',
      error: error.message
    });
  }
};
