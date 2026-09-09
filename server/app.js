import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { csrfProtection } from './middleware/csrf.js';
import { authLimiter } from './middleware/rateLimiter.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import settingsRoutes from './routes/settings.js';
import paymentRoutes from './routes/payments.js';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export function createApp() {
  const app = express();

  // [2.3] Security headers
  app.use(helmet());

  // [3.x] Trust proxy — needed for rate-limiting by IP behind Railway/Render/etc.
  if (IS_PRODUCTION) {
    app.set('trust proxy', 1);
  }

  app.use(
    cors({
      origin: FRONTEND_URL,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // [2.4] CSRF Protection
  app.use(csrfProtection);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'alamanca-api' });
  });

  // [2.1] Rate limit all auth endpoints
  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/settings', settingsRoutes);
  app.use('/api/payments', paymentRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found', message: `No API route for ${req.method} ${req.originalUrl}` });
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
