import fs from 'fs/promises';
import path from 'path';
import config from '../config/env.js';
import { getSupabase } from './db.js';

export const LOGO_BUCKET = 'logos';
export const POSTER_BUCKET = 'posters';

// Uploaded logos and generated posters live in Supabase Storage whenever the
// credentials are present. Without them the server keeps files on the local
// disk, which only works for local development (serverless can't persist /tmp).
export function isStorageEnabled() {
  return Boolean(config.supabaseUrl && config.supabaseServiceRoleKey);
}

const ensuredBuckets = new Set();

async function ensureBucket(bucket) {
  if (ensuredBuckets.has(bucket)) return;
  const supabase = getSupabase();
  const { error: getError } = await supabase.storage.getBucket(bucket);
  if (getError) {
    const { error } = await supabase.storage.createBucket(bucket, { public: true });
    if (error && !/already exists/i.test(error.message)) {
      throw new Error(`Storage bucket "${bucket}" is unavailable: ${error.message}`);
    }
  }
  ensuredBuckets.add(bucket);
}

function contentTypeFor(fileName) {
  switch (path.extname(fileName).toLowerCase()) {
    case '.pdf':
      return 'application/pdf';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.webp':
      return 'image/webp';
    default:
      return 'application/octet-stream';
  }
}

export function publicUrl({ bucket, fileName }) {
  const { data } = getSupabase().storage.from(bucket).getPublicUrl(fileName);
  return data.publicUrl;
}

export async function uploadBuffer({ bucket, fileName, buffer, contentType }) {
  const supabase = getSupabase();
  await ensureBucket(bucket);
  const { error } = await supabase.storage.from(bucket).upload(fileName, buffer, {
    contentType: contentType || contentTypeFor(fileName),
    upsert: true,
  });
  if (error) throw new Error(`Storage upload failed for "${fileName}": ${error.message}`);
  return { fileName, url: publicUrl({ bucket, fileName }) };
}

export async function uploadLocalFile({ bucket, fileName, filePath }) {
  const buffer = await fs.readFile(filePath);
  return uploadBuffer({ bucket, fileName, buffer, contentType: contentTypeFor(fileName) });
}

export async function removeFile({ bucket, fileName }) {
  if (!fileName) return;
  try {
    const supabase = getSupabase();
    await supabase.storage.from(bucket).remove([fileName]);
  } catch {
    // A file that is already gone (or an unreachable bucket) must not fail the request.
  }
}

export default { isStorageEnabled, uploadBuffer, uploadLocalFile, publicUrl, removeFile, LOGO_BUCKET, POSTER_BUCKET };
