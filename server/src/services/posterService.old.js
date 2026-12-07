import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { buildPosterHtml } from './posterTemplate.js';
import config from '../config/env.js';
import { logger } from '../utils/logger.js';

const EXPORT_DIR = config.exportDir;
const PAGE_WIDTH_PX = 794; // 210mm @ 96dpi
const PAGE_HEIGHT_PX = 1123; // 297mm @ 96dpi

export function buildPosterConfig(product) {
  const mrp = product?.mrp ?? null;
  const warrantyDurationText = product?.warrantyDurationYears
    ? `${product.warrantyDurationYears} Year${product.warrantyDurationYears === 1 ? '' : 's'} Warranty`
    : product?.warrantyDurationText || '';

  const specs = [];
  const addSpec = (label, value) => {
    if (value === undefined || value === null || String(value).trim() === '') return;
    specs.push({ label, value: String(value) });
  };

  addSpec('Product Type', product?.productType);
  addSpec('Product Range', product?.range);
  addSpec('Product Code', product?.productCode);
  addSpec('Material', product?.material);
  addSpec('Finish', product?.finish);
  addSpec('Dimensions', product?.dimensions);
  addSpec('Compatibility', product?.compatibility);
  addSpec('Working Pressure', product?.workingPressure);
  addSpec('Water Temperature', product?.waterTemperature);
  addSpec('Flow Type', product?.flowType);
  addSpec('Flow Rate', product?.flowRate);
  addSpec('Special Technology', product?.specialTechnology);

  const features = (product?.features || [])
    .filter((f) => f && f.heading)
    .map((f) => ({ heading: f.heading, description: f.description }));

  const overviewParts = [];
  if (product?.description) overviewParts.push(product.description);
  if (product?.flowType) overviewParts.push(`The product uses ${product.flowType.toLowerCase()} delivery.`);
  const overview = overviewParts.join(' ').trim();

  return {
    productName: product?.name || '',
    productRange: product?.range || '',
    productCode: product?.productCode || '',
    finish: product?.finish || '',
    mrp,
    mrpCurrency: product?.mrpCurrency || 'INR',
    inclusiveOfTaxes: Boolean(product?.inclusiveOfTaxes),
    features,
    specs,
    warranty: product?.warrantyDurationYears
      ? {
          title: 'Warranty',
          durationText: warrantyDurationText,
          category: product?.warrantyCategory || '',
          status: product?.warrantyStatus || 'verified',
        }
      : null,
    overview,
    customerCareNumber: product?.customerCareNumber || '1800-120-332222',
  };
}

function resolveLogoUrl(logoUrl) {
  if (!logoUrl) return '';
  if (/^https?:\/\//i.test(logoUrl)) return logoUrl;
  const base = `${config.clientUrl}`;
  const clean = logoUrl.split('/').filter(Boolean).pop();
  if (!clean) return '';
  return `${base}/api/logo/${clean}`;
}

async function getBrowser() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  return browser;
}

export async function renderPosterPdf({ config: posterConfig, logoUrl, outPath }) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: PAGE_WIDTH_PX, height: PAGE_HEIGHT_PX, deviceScaleFactor: 1, isLandscape: false });
    const html = buildPosterHtml(posterConfig, resolveLogoUrl(logoUrl));
    await page.setContent(html, { waitUntil: 'load', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 300));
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

export async function renderPosterPng({ config: posterConfig, logoUrl, outPath }) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: PAGE_WIDTH_PX, height: PAGE_HEIGHT_PX, deviceScaleFactor: 2, isLandscape: false });
    const html = buildPosterHtml(posterConfig, resolveLogoUrl(logoUrl));
    await page.setContent(html, { waitUntil: 'load', timeout: 45000 });
    await new Promise((r) => setTimeout(r, 300));
    const screenshot = await page.screenshot({ type: 'png', fullPage: true });
    await sharp(Buffer.from(screenshot)).png().toFile(outPath);
    return { path: outPath, fileName: path.basename(outPath) };
  } finally {
    await page.close();
    await browser.close();
  }
}

export async function ensureExportDir() {
  if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
  }
  return EXPORT_DIR;
}

export async function generatePosterFile({ poster, outDir }) {
  const dir = outDir || EXPORT_DIR;
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const ext = poster?.format === 'png' ? 'png' : 'pdf';
  const fileName = `${poster?.productCode || 'poster'}-${Date.now()}.${ext}`;
  const outPath = path.join(dir, fileName);
  const result = ext === 'png'
    ? await renderPosterPng({ config: poster?.config, logoUrl: poster?.logoUrl, outPath })
    : await renderPosterPdf({ config: poster?.config, logoUrl: poster?.logoUrl, outPath });
  return { ...result, fileName: path.basename(outPath), url: `/api/posters/download/${path.basename(outPath)}` };
}

export default { buildPosterConfig, renderPosterPdf, renderPosterPng, generatePosterFile, ensureExportDir };
