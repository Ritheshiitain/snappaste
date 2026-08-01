import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { pastesRouter } from './routes/pastes';
import { healthRouter } from './routes/health';
import mapMessagesRouter from './routes/mapMessages';
import { errorHandler } from './middleware/errorHandler';
import { setupSwagger } from './utils/swagger';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = parseInt(process.env.PORT ?? '4000', 10);
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN ?? '*';


// ─── Security & Transport ──────────────────────────────────────
app.use(
  helmet({
    // Allow Swagger UI to load its own assets
    contentSecurityPolicy: false,
  })
);

const allowedOrigins = FRONTEND_ORIGIN.split(',').map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      // or if origin is in the allowed list, or if allowedOrigins includes '*'
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Owner-Token'],
    optionsSuccessStatus: 200,
  })
);

// ─── Logging ──────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ─── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ─── API Docs ─────────────────────────────────────────────────
setupSwagger(app);

// ─── Routes ───────────────────────────────────────────────────
app.use('/health', healthRouter);
app.use('/api/pastes', pastesRouter);
app.use('/api/map-messages', mapMessagesRouter);

// ─── 404 Catch-all ────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: { message: 'Route not found', code: 'NOT_FOUND' } });
});

// ─── Centralized Error Handler (must be last) ─────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SnapPaste API listening on port ${PORT}`);
  console.log(`📖 Swagger UI: http://localhost:${PORT}/api-docs`);
  console.log(`🌍 CORS origin: ${FRONTEND_ORIGIN}`);
});

export default app;
