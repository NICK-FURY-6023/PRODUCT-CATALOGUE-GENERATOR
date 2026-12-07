import dotenv from 'dotenv';

dotenv.config();

const toInt = (value, fallback, min = 0) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n >= min ? n : fallback;
};

const toFloat = (value, fallback) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};

const boolean = (value, fallback) => {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
};

const isVercel = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const vercelBaseUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
const publicBaseUrl = (process.env.PUBLIC_BASE_URL || vercelBaseUrl || process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

export const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isVercel,
  port: toInt(process.env.PORT, 5000, 1),
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  jaquarBaseUrl: process.env.JAQUAR_BASE_URL || 'https://www.jaquar.com',
  jaquarHttpTimeoutMs: toInt(process.env.JAQUAR_HTTP_TIMEOUT_MS, 20000, 1000),
  jaquarVerifyTimeoutMs: toInt(process.env.JAQUAR_VERIFY_TIMEOUT_MS, 45000, 1000),
  clientUrl: process.env.CLIENT_URL || vercelBaseUrl || 'http://localhost:5173',
  publicBaseUrl,
  // Local scratch space only: with Supabase Storage configured, logos and posters
  // are uploaded there and these directories just hold temporary render output.
  uploadDir: process.env.UPLOAD_DIR || (isVercel ? '/tmp/uploads' : './uploads'),
  exportDir: process.env.EXPORT_DIR || (isVercel ? '/tmp/exports' : './exports'),
  maxLogoSizeMb: toFloat(process.env.MAX_LOGO_SIZE_MB, 2),
  maxLogoCount: toInt(process.env.MAX_LOGO_COUNT, 1, 0),
  rateLimitWindowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60000, 1000),
  rateLimitMax: toInt(process.env.RATE_LIMIT_MAX, 100, 1),
  logLevel: process.env.LOG_LEVEL || 'info',
  posterPageWidthMm: toInt(process.env.POSTER_PAGE_WIDTH_MM, 210, 1),
  posterPageHeightMm: toInt(process.env.POSTER_PAGE_HEIGHT_MM, 297, 1),
};

export default config;
