import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import uploadRoutes from './routes/upload.js';

const app = express();

// Global Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    message: 'Personal Finance Tracker API is running',
    status: 'success'
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/upload', uploadRoutes);

export default app;