import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { buildPosterConfig, buildPosterHtml } from '../../../client/src/poster/posterTemplate.mjs';
import config from '../config/env.js';
import { logger } from '../utils/logger.js';
import { isStorageEnabled, uploadLocalFile, POSTER_BUCKET } from './storage.js';

const EXPORT_DIR = config.exportDir;
const PAGE_WIDTH_PX = 794; // 210mm at 96dpi
const PAGE_HEIGHT_PX = 1123; // 297mm at 96dpi

export function buildPosterConfigForProduct(product, settings = {}) {
  return buildPosterConfig(product, settings);
}

function resolveLogoUrl(logoUrl) {
  if (!logoUrl) return '';
  if (/^https?:\/\//i.test(logoUrl)) return logoUrl;
  const clean = String(logoUrl).split('/').filter(Boolean).pop();
  if (!clean) return '';
  return `${config.publicBaseUrl.replace(/\/$/, '')}/api/logo/${clean}`;
}

// Vercel functions cannot run the full Chrome build that `puppeteer` downloads,
// so on Vercel we use the serverless Chromium build with puppeteer-core.
async function getBrowser() {
  if (config.isVercel) {
    const [{ default: chromium }, { default: puppeteerCore }] = await Promise.all([
      import('@sparticuz/chromium'),
      import('puppeteer-core'),
    ]);
    return puppeteerCore.launch({
      args: await puppeteerCore.defaultArgs({ args: chromium.args, headless: 'shell' }),
      executablePath: await chromium.executablePath(),
      headless: 'shell',
    });
  }

  const { default: puppeteer } = await import('puppeteer');
  return puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
}

export async function renderPosterPdf({ config, logoUrl, outPath }) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: PAGE_WIDTH_PX, height: PAGE_HEIGHT_PX, deviceScaleFactor: 1 });
    const html = buildPosterHtml(config, resolveLogoUrl(logoUrl));
    await page.setContent(html, { waitUntil: 'load', timeout: 45000 });
    await new Promise((resolve) => setTimeout(resolve, 250));
    await page.pdf({
      path: outPath,
      format: 'A4',
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
      preferCSSPageSize: false,
    });
    return { path: outPath, fileName: path.basename(outPath) };
  } finally {
    await page.close();
    await browser.close();
  }
}

export async function renderPosterPng({ config, logoUrl, outPath }) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: PAGE_WIDTH_PX, height: PAGE_HEIGHT_PX, deviceScaleFactor: 2 });
    const html = buildPosterHtml(config, resolveLogoUrl(logoUrl));
    await page.setContent(html, { waitUntil: 'load', timeout: 45000 });
    await new Promise((resolve) => setTimeout(resolve, 250));
    const screenshot = await page.screenshot({ type: 'png', fullPage: true });
    await sharp(Buffer.from(screenshot)).png().toFile(outPath);
    return { path: outPath, fileName: path.basename(outPath) };
  } finally {
    await page.close();
    await browser.close();
  }
}

export async function ensureExportDir() {
  if (!fs.existsSync(EXPORT_DIR)) fs.mkdirSync(EXPORT_DIR, { recursive: true });
  return EXPORT_DIR;
}

export async function generatePosterFile({ poster, outDir }) {
  const dir = outDir || EXPORT_DIR;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const config = poster?.config || buildPosterConfig(poster || {}, {});
  const logoUrl = poster?.logoUrl || config.logoUrl || '';
  const ext = poster?.format === 'png' ? 'png' : 'pdf';
  const safeCode = String(poster?.productCode || 'poster').replace(/[^a-z0-9-_/]/gi, '-').slice(0, 80);
  const fileName = `${safeCode}-${Date.now()}.${ext}`;
  const outPath = path.join(dir, fileName);
  const result =
    ext === 'png'
      ? await renderPosterPng({ config, logoUrl, outPath })
      : await renderPosterPdf({ config, logoUrl, outPath });

  if (isStorageEnabled()) {
    // Chromium can only write to the local disk, so the rendered file is uploaded
    // and the temporary copy removed; the stored URL then survives the instance.
    const stored = await uploadLocalFile({ bucket: POSTER_BUCKET, fileName, filePath: outPath });
    try {
      fs.unlinkSync(outPath);
    } catch {
      logger.warn('Could not remove temporary poster file', { file: outPath });
    }
    return { ...result, path: outPath, fileName, url: stored.url };
  }

  return {
    ...result,
    fileName,
    url: `/api/posters/download/${fileName}`,
  };
}

export default {
  buildPosterConfigForProduct,
  renderPosterPdf,
  renderPosterPng,
  generatePosterFile,
  ensureExportDir,
};