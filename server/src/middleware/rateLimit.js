import rateLimit from 'express-rate-limit';
import config from '../config/env.js';

const apiLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

export default apiLimiter;
export { apiLimiter };
