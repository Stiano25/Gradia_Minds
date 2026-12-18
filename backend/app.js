import express from 'express';
import cors from 'cors';
import adminRoutes from './admin/routes/index.js';
import learnerRoutes from './learner/routes/index.js';
import parentRoutes from './parent/routes/index.js';
import profileRoutes from './family/routes/index.js';
import paymentRoutes from './payments/routes/index.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import logger from './utils/logger.js';
import { runWhatsAppCron as cronWhatsAppHandler, handleReawapWebhook } from './whatsapp/handlers.js';

export function createApp() {
  const app = express();

  // Trust proxy for rate-limiting when behind reverse proxy/Vercel
  app.set('trust proxy', 1);

  // Security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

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

  // General rate limiter on /api endpoints (skips /api/health)
  app.use('/api', (req, res, next) => {
    if (req.path === '/health') return next();
    return apiLimiter(req, res, next);
  });

  app.post(
    '/api/webhooks/reawap',
    express.raw({ type: 'application/json', limit: '64kb' }),
    handleReawapWebhook
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.get('/api/whatsapp/cron', cronWhatsAppHandler);

  // Routes
  app.use('/api/admin', adminRoutes);
  app.use('/api/learner', learnerRoutes);
  app.use('/api/parent', parentRoutes);
  app.use('/api/profiles', profileRoutes);
  app.use('/api', paymentRoutes);
  app.use('/api/auth', learnerRoutes); // Alias for standard auth paths (/api/auth/login, etc.)

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Gradia Minds API is running' });
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    logger.error(err.stack || err.message);
    const isDev = process.env.NODE_ENV === 'development';
    res.status(err.status || 500).json({ 
      error: 'Internal Server Error',
      message: isDev ? err.message : 'An unexpected error occurred. Please try again later.'
    });
  });

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  return app;
}

export default createApp();
