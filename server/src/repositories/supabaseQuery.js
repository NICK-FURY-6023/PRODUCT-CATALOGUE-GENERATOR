import { getSupabase } from '../services/db.js';

export function supabaseFrom(table) {
  return getSupabase().from(table);
}

export function assertSupabase(result, context) {
  if (!result.error) return result.data;

  const error = new Error(result.error.message || `Supabase error (${context})`);
  error.code = result.error.code;
  error.details = result.error.details;
  error.hint = result.error.hint;

  if (result.error.code === '23505') {
    error.message = 'A record with this code already exists';
    error.statusCode = 409;
  } else if (result.error.code === '23503') {
    error.message = 'A related record does not exist';
    error.statusCode = 400;
  } else {
    error.statusCode = 500;
  }
  error.status = error.statusCode;
  throw error;
}