import express from 'express';
import cors from 'cors';
import adminRoutes from './admin/routes/index.js';
import learnerRoutes from './learner/routes/index.js';
import logger from './utils/logger.js';

export function createApp() {
  const app = express();

  // Build allowed-origin list from FRONTEND_URL (comma-separated for multiple origins)
  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  // Middleware
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. server-to-server, curl, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true
  }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Routes
  app.use('/api/admin', adminRoutes);
  app.use('/api/learner', learnerRoutes);

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'EduVibe API is running' });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    logger.error(err.stack || err.message);
    res.status(500).json({ 
      error: 'Something went wrong!',
      message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  return app;
}

export default createApp();
