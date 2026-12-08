import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { errorHandler } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { produitsRouter } from './routes/produits.js';
import { piecesRouter } from './routes/pieces.js';
import { bomRouter } from './routes/bom.js';
import { devisRouter } from './routes/devis.js';
import { dashboardRouter } from './routes/dashboard.js';
import { agentRouter } from './routes/agent.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/produits', produitsRouter);
app.use('/api/pieces', piecesRouter);
app.use('/api/bom', bomRouter);
app.use('/api/devis', devisRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/agent', agentRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Route not found.' });
});

// Global error handler
app.use(errorHandler);

export default app;
