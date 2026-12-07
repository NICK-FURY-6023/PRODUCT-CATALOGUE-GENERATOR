import { logger } from '../utils/logger.js';

const notFoundHandler = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 500) {
    logger.error('Unhandled error', { error: err.message, stack: err.stack, path: req.originalUrl });
  } else {
    logger.warn('Request error', { error: err.message, path: req.originalUrl });
  }
  if (res.headersSent) {
    return next(err);
  }
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { details: err.details || err } : {}),
  });
};

export { notFoundHandler };
export { errorHandler };
export default { notFoundHandler, errorHandler };
