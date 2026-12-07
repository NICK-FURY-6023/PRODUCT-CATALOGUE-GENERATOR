import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import config from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import apiLimiter from './middleware/rateLimit.js';
import { logger } from './utils/logger.js';
import { connectDatabase } from './services/db.js';

const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

app.use((req, res, next) => {
  req.setTimeout(90000, () => {
    const err = new Error('Request timeout');
    err.statusCode = 408;
    next(err);
  });
  res.setTimeout(90000, () => {
    const err = new Error('Response timeout');
    err.statusCode = 504;
    next(err);
  });
  next();
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api', apiLimiter);
app.use('/api/logo', express.static(config.uploadDir));
app.use('/api', apiRoutes);

// On Vercel the client build is served statically by the CDN, so Express only handles /api.
const clientDist = path.resolve('client/dist');
if (!config.isVercel && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist, { index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export async function startServer() {
  await connectDatabase();
  const server = app.listen(config.port, () => {
    logger.info('Jaquar Catalogue API started', { port: config.port, env: config.env });
  });
  return server;
}

export default app;
