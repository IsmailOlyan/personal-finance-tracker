import express from 'express';
import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getSummary,
  getMonthlySummary
} from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTransactionSchema,
  updateTransactionSchema
} from '../validators/schemas.js';

const router = express.Router();

router.use(protect);

router.get('/monthly-summary', getMonthlySummary);
router.get('/summary', getSummary);

router.route('/')
  .post(validate(createTransactionSchema), createTransaction)
  .get(getTransactions);

router.route('/:id')
  .get(getTransactionById)
  .put(validate(updateTransactionSchema), updateTransaction)
  .delete(deleteTransaction);

export default router;