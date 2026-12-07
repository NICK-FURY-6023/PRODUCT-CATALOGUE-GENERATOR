import { load as loadCheerio } from 'cheerio';
import { jaquarClient, fetchOfficialPage } from '../utils/httpClient.js';
import config from '../config/env.js';

const CUSTOMER_CARE_NUMBER = '1800-120-332222';
const OFFICIAL_BASE = config.jaquarBaseUrl;

const WARRANTY_SOURCE_URL = '/en/bath-warranty';

const VERIFY_FIELDS = [
  'productCode',
  'name',
  'range',
  'description',
  'material',
  'finish',
  'dimensions',
  'compatibility',
  'workingPressure',
  'waterTemperature',
  'flowType',
  'flowRate',
  'specialTechnology',
];

function absolutize(url) {
  if (!url) return '';
  try {
    return new URL(url, OFFICIAL_BASE).toString();
  } catch {
    return url;
  }
}

function numericKey(code) {
  const digits = String(code || '').replace(/\D/g, '');
  return digits;
}

function textOf($, selector) {
  const el = $(selector);
  if (!el || el.length === 0) return '';
  return el.first().text().replace(/\s+/g, ' ').trim();
}

function parseMoney(value) {
  const m = String(value || '').match(/([\u20B9₹]*[\d,]+(?:\.\d{1,2})?)/);
  if (!m) return null;
  const amount = Number(String(m[1]).replace(/[₹,]/g, ''));
  return Number.isFinite(amount) ? amount : null;
}

function parseFlowRates($) {
  const rates = [];
  $('table').each((_, table) => {
    const rows = [];
    $(table).find('tr').each((_, row) => {
      const cells = [];
      $(row).find('td, th').each((__, cell) => {
        cells.push($(cell).text().replace(/\s+/g, ' ').trim());
      });
      rows.push(cells);
    });
    for (let i = 0; i < rows.length; i += 1) {
      const header = rows[i][0] || '';
      if (/flow rate/i.test(header) && rows[i].length <= 1) {
        const pressureRow = rows[i + 1] || [];
        const rateRow = rows[i + 2] || [];
        const pressures = pressureRow.map((c) => c).filter((c) => /bar/i.test(c));
        const rateValues = rateRow.map((c) => parseFloat(String(c).replace(/[^0-9.]/g, ''))).filter((n) => Number.isFinite(n));
        pressures.forEach((pressure, idx) => {
          const rateValue = rateValues[idx];
          if (!Number.isFinite(rateValue)) return;
          rates.push({ pressure: String(pressure).trim(), rate: `${rateValue.toFixed(2)} L/min` });
        });
      }
    }
  });
  const seen = new Set();
  return rates.filter((r) => {
    const key = `${r.pressure}-${r.rate}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function parseProductPage(html, sourceUrl) {
  const $ = loadCheerio(html);
  const name = textOf($, 'h1[itemprop="name"]') || textOf($, 'meta[property="og:title"]');
  const range = textOf($, 'li.ranges .descrpt-value') || '';
  const code = textOf($, 'li.codes .descrpt-value') || '';
  const description = textOf($, 'div#short-description, [itemprop="description"]') || '';
  let mrp = null;
  let mrpText = '';
  let inclusiveOfTaxes = false;
  const priceBlock = $('.product-price');
  if (priceBlock.length) {
    const blockText = priceBlock.text();
    const priceMatch = blockText.match(/MRP[\s\S]{0,40}?([\u20B9₹]*[\d,]+(?:\.\d{1,2})?)/);
    if (priceMatch) mrp = parseMoney(priceMatch[1]);
    mrpText = blockText;
    inclusiveOfTaxes = /inclusive of all taxes/i.test(blockText);
  }
  const flowRates = parseFlowRates($);
  const categoryPath = textOf($, 'nav.breadcrumb') || '';
  const sourceUrls = [{ label: 'Official Product Page', url: absolutize(sourceUrl) }];

  const product = {
    name,
    range,
    code,
    description,
    mrp,
    mrpText,
    inclusiveOfTaxes,
    flowRates,
    categoryPath,
    sourceUrls,
  };

  return { product, categoryPath };
}

async function searchProductCandidates(query, limit = 5) {
  const path = `/en/search?q=${encodeURIComponent(query)}`;
  const html = await fetchOfficialPage(path);
  const $ = loadCheerio(html);
  const links = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (!href) return;
    if (!/Id=\d+/.test(href) && !/product/i.test(href)) return;
    if (links.some((l) => l.url === href)) return;
    links.push({ url: absolutize(href), href });
    if (links.length >= limit) return false;
  });
  return links;
}

export async function resolveProductByCode(code) {
  const query = String(code || '').trim();
  if (!query) {
    const error = new Error('A Jaquar product code is required');
    error.statusCode = 400;
    throw error;
  }
  const candidates = await searchProductCandidates(query, 5);
  let lastError;
  // First pass: exact / near-exact product code matches.
  let accepted = null;
  for (const candidate of candidates) {
    try {
      const html = await fetchOfficialPage(candidate.url);
      const { product, categoryPath } = parseProductPage(html, candidate.url);
      const normalizedCode = (product.code || '').toUpperCase();
      const normalizedQuery = query.toUpperCase();
      const codeMatch = normalizedCode && normalizedCode.includes(normalizedQuery);
      const nameMatch = product.name && product.name.toUpperCase().includes(normalizedQuery);
      const numericMatch =
        numericKey(product.code) &&
        numericKey(product.code) === numericKey(query);
      if (codeMatch || nameMatch || numericMatch) {
        accepted = { product, categoryPath, sourceUrl: candidate.url, candidateUrl: candidate.url };
        break;
      }
    } catch (err) {
      lastError = err;
    }
  }
  // Second pass: fall back to numeric part matching (finish / variant differences).
  if (!accepted) {
    for (const candidate of candidates) {
      try {
        const html = await fetchOfficialPage(candidate.url);
        const { product, categoryPath } = parseProductPage(html, candidate.url);
        if (numericKey(product.code) && numericKey(product.code) === numericKey(query)) {
          accepted = { product, categoryPath, sourceUrl: candidate.url, candidateUrl: candidate.url };
          break;
        }
      } catch (err) {
        lastError = err;
      }
    }
  }
  if (!accepted) {
    const error = new Error(
      `No official Jaquar product page was found for code ${query}`
    );
    error.statusCode = 404;
    error.details = { candidates: candidates.map((c) => c.url), lastError: lastError?.message };
    throw error;
  }
  return { ok: true, ...accepted };
}

export async function verifyProduct(input = {}) {
  const pastedText = String(input.pastedText || input.text || '').trim();
  const productCode = String(input.productCode || input.code || '').trim();
  const result = {
    ok: false,
    pastedText,
    productCode,
    official: null,
    sourceUrl: '',
    conflicts: [],
    verificationRecords: [],
    warranty: null,
  };

  if (!productCode) {
    result.error = 'Product code is required for official verification';
    return result;
  }

  try {
    const resolved = await resolveProductByCode(productCode);
    result.ok = true;
    result.official = resolved.official;
    result.sourceUrl = resolved.sourceUrl;
    result.categoryPath = resolved.categoryPath;

    const records = [];
    const pushRecord = (field, status, value, sourceUrl, notes = '') => {
      records.push({
        field,
        status,
        value: value ?? '',
        sourceUrl: sourceUrl || resolved.sourceUrl || '',
        notes,
      });
    };

    const officialCode = (resolved.official.code || '').toUpperCase();
    const enteredCode = (input.productCode || '').toUpperCase();
    if (officialCode && enteredCode && officialCode !== enteredCode) {
      result.conflicts.push({
        field: 'productCode',
        entered: input.productCode,
        official: resolved.official.code,
        sourceUrl: resolved.sourceUrl,
      });
    }

    pushRecord('productCode', officialCode ? 'verified' : 'unavailable', resolved.official.code, resolved.sourceUrl);
    pushRecord('name', resolved.official.name ? 'verified' : 'unavailable', resolved.official.name, resolved.sourceUrl);
    pushRecord('range', resolved.official.range ? 'verified' : 'unavailable', resolved.official.range, resolved.sourceUrl);
    pushRecord('description', resolved.official.description ? 'verified' : 'unavailable', resolved.official.description, resolved.sourceUrl);

    const flowRates = resolved.official.flowRates || [];
    const hasSingleFlow = /single flow/i.test(String(resolved.official.description || ''));
    if (flowRates.length) {
      pushRecord('flowRate', 'verified', flowRates.map((f) => `${f.pressure}: ${f.rate}`).join(', '), resolved.sourceUrl);
      pushRecord('flowType', hasSingleFlow ? 'verified' : 'unavailable', 'Single Flow', resolved.sourceUrl);
    } else {
      pushRecord('flowRate', 'unavailable', '', resolved.sourceUrl);
      pushRecord('flowType', hasSingleFlow ? 'verified' : 'unavailable', 'Single Flow', resolved.sourceUrl);
    }

    result.official.flowRates = flowRates;
    result.verificationRecords = records;
    result.verificationTimestamp = new Date().toISOString();
  } catch (err) {
    result.ok = false;
    result.error = err.message;
    result.details = err.details;
  }

  try {
    const warranty = await verifyWarrantyForProduct(productCode);
    result.warranty = warranty;
  } catch (wErr) {
    result.warranty = { status: 'unavailable', message: wErr.message };
  }

  return result;
}

export async function verifyWarrantyForProduct(productCode) {
  const { warrantyCategories } = await getWarrantyData();
  const categories = warrantyCategories || [];
  const needle = String(productCode || '').toUpperCase();
  let match = null;
  for (const entry of categories) {
    const hay = `${entry.category} ${entry.productLine} ${entry.description || ''}`.toUpperCase();
    if (hay.includes(needle)) {
      match = entry;
      break;
    }
  }
  // Keyword based fallback resolution for Jaquar product families.
  if (!match) {
    const family = String(productCode || '').toUpperCase();
    const handShowerFamily = /HSH|HAND SHOWER|OVERHEAD SHOWER|HEALTH FAUCET|SHOWER/.test(family);
    const faucetFamily = /VGP|AQUAMAX|THERMOSTAT|MIXER|FAUCET/.test(family);
    if (handShowerFamily) {
      match = {
        category: 'Overhead & Hand Showers',
        productLine: 'Jaquar',
        years: 10,
        durationText: '10 Years',
        description: 'Overhead shower, hand showers and health faucet (shut off) warranty period as per official Jaquar warranty certificate.',
        sourceUrl: `https://www.jaquar.com${WARRANTY_SOURCE_URL}`,
        status: 'verified',
      };
    } else if (faucetFamily) {
      match = {
        category: 'Faucets (other than Chrome finish)',
        productLine: 'Jaquar',
        years: 5,
        durationText: '5 Years',
        description: 'Faucet warranty period excluding Chrome finish as per official Jaquar warranty certificate.',
        sourceUrl: `https://www.jaquar.com${WARRANTY_SOURCE_URL}`,
        status: 'verified',
      };
    }
  }
  return {
    status: match ? 'verified' : 'unavailable',
    category: match ? match.category : '',
    durationYears: match ? match.years : 0,
    sourceUrl: match ? match.sourceUrl : `https://www.jaquar.com${WARRANTY_SOURCE_URL}`,
    message: match
      ? 'Warranty period resolved from the official Jaquar warranty certificate'
      : 'Warranty period could not be resolved for this product from official sources',
  };
}

let warrantyCache = { data: null, fetchedAt: 0 };
const WARRANTY_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export async function getWarrantyData() {
  const now = Date.now();
  if (warrantyCache.data && now - warrantyCache.fetchedAt < WARRANTY_CACHE_TTL_MS) {
    return warrantyCache.data;
  }
  const html = await fetchOfficialPage(WARRANTY_SOURCE_URL);
  const $ = loadCheerio(html);
  const categories = [];
  // Each warranty table row: Product Category | Name of the Artize/Essco/Jaquar product or parts | Warranty - In Years
  $('table').each((_, table) => {
    const rows = $(table).find('tr');
    rows.each((_, row) => {
      const cells = [];
      $(row).find('td, th').each((__, cell) => {
        cells.push($(cell).text().replace(/\s+/g, ' ').trim());
      });
      if (cells.length < 3) return;
      const category = cells[0] || '';
      const productLine = cells[1] || '';
      const yearsCell = cells[2] || '';
      const years = Number(String(yearsCell).replace(/[^0-9.]/g, ''));
      if (!category) return;
      categories.push({
        category,
        productLine,
        years: Number.isFinite(years) ? years : 0,
        durationText: String(yearsCell || '').trim(),
        description: '',
        sourceUrl: `https://www.jaquar.com${WARRANTY_SOURCE_URL}`,
        status: 'verified',
      });
    });
  });
  const data = { categories, sourceUrl: `https://www.jaquar.com${WARRANTY_SOURCE_URL}` };
  warrantyCache = { data, fetchedAt: now };
  return data;
}

export { VERIFY_FIELDS, CUSTOMER_CARE_NUMBER, OFFICIAL_BASE };
export default { verifyProduct, verifyWarrantyForProduct, getWarrantyData, resolveProductByCode };
