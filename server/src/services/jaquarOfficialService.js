import { load as loadCheerio } from 'cheerio';
import axios from 'axios';
import config from '../config/env.js';

const OFFICIAL_BASE = config.jaquarBaseUrl;
const CUSTOMER_CARE_NUMBER = '1800-120-332222';
const WARRANTY_SOURCE_URL = '/en/bath-warranty';
const SITEMAP_URL = '/sitemap.xml';
const SEARCH_PATH = '/en/search';
const REQUEST_DELAY_MS = 120;
const SITEMAP_TTL_MS = 1000 * 60 * 60;
const WARRANTY_TTL_MS = 1000 * 60 * 60 * 24;

const client = axios.create({
  baseURL: OFFICIAL_BASE,
  timeout: config.jaquarHttpTimeoutMs,
  headers: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-IN,en;q=0.9',
    AcceptEncoding: 'identity',
  },
});

const sleep = (ms = REQUEST_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(path, { timeoutMs = config.jaquarHttpTimeoutMs } = {}) {
  const { data } = await client.get(path, { timeout: timeoutMs });
  return typeof data === 'string' ? data : String(data);
}

function absolutize(url) {
  if (!url) return '';
  try {
    return new URL(url, OFFICIAL_BASE).toString();
  } catch {
    return url;
  }
}

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[&\/\\+,;:=()\[\]"']+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCode(value) {
  return String(value || '').trim().toUpperCase();
}

function numericPart(value) {
  return String(value || '').replace(/\D/g, '');
}

function textOf($, selector) {
  const el = $(selector);
  if (!el || el.length === 0) return '';
  return el.first().text().replace(/\s+/g, ' ').trim();
}

function moneyFromText(text) {
  const match = String(text || '').match(/MRP\s*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!match) return null;
  const amount = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(amount) ? amount : null;
}

function parseFlowRates($, html) {
  const rates = [];
  const push = (pressure, rate) => {
    const p = String(pressure || '').trim();
    const r = String(rate || '').trim();
    if (!p || !r) return;
    if (!rates.some((x) => x.pressure === p && x.rate === r)) rates.push({ pressure: p, rate: r });
  };

  $('table').each((_, table) => {
    const rows = [];
    $(table).find('tr').each((_, row) => {
      const cells = $(row).find('td, th').map((__, cell) => $(cell).text().replace(/\s+/g, ' ').trim()).get();
      rows.push(cells);
    });
    for (const row of rows) {
      const text = row.join(' ');
      if (!/flow rate|bar|l\/min/i.test(text)) continue;
      for (let j = 0; j < row.length; j += 1) {
        const pressureMatch = row[j].match(/^(\d+(?:\.\d+)?)\s*(?:bar|bar\.?|kpa)$/i);
        if (!pressureMatch) continue;
        const rateMatch = (row[j + 1] || '').match(/(\d+(?:\.\d+)?)/);
        if (rateMatch) push(`${pressureMatch[1]} Bar`, `${Number(rateMatch[1]).toFixed(2)} L/min`);
      }
      const pressures = row.filter((c) => /bar/i.test(c));
      const rateCells = row.filter((c) => /l\/min/i.test(c));
      if (pressures.length >= 2 && rateCells.length >= 2) {
        pressures.forEach((pressure, idx) => {
          if (rateCells[idx]) push(pressure, rateCells[idx]);
        });
      }
    }
  });

  if (!rates.length) {
    const pressureLabels = [...String(html).matchAll(/(\d+(?:\.\d+)?)\s*(?:BAR|bar)\b/g)].map((m) => `${m[1]} Bar`);
    const values = [...String(html).matchAll(/(\d{1,2}\.\d{2})\s*(?:L\/min|L\/Hr)/g)].map((m) => Number(m[1]));
    if (pressureLabels.length >= 2 && values.length >= pressureLabels.length) {
      pressureLabels.slice(0, values.length).forEach((pressure, idx) => {
        push(pressure, `${values[idx].toFixed(2)} L/min`);
      });
    }
  }

  return rates;
}

function parseProductPage(html, sourceUrl) {
  const $ = loadCheerio(html);
  const text = $('body').text().replace(/\s+/g, ' ').trim();
  const canonical = $('link[rel="canonical"]').attr('href') || sourceUrl;

  const ldJson = $('script[type="application/ld+json"]')
    .map((_, el) => {
      try {
        return JSON.parse($(el).text());
      } catch {
        return null;
      }
    })
    .get();
  const flatLd = ldJson.flat(3).find((x) => x && x['@type'] === 'Product') || {};

  const name =
    flatLd.name ||
    textOf($, 'h1') ||
    $('meta[property="og:title"]').attr('content') ||
    textOf($, 'title');
  const ogTitle = $('meta[property="og:title"]').attr('content') || '';
  const range =
    textOf($, 'li.ranges .descrpt-value') ||
    (text.match(/Range\s*:\s*(.*?)\s*Code\s*:/)?.[1] || '').trim();
  const code = (text.match(/Code\s*:\s*([A-Z0-9][A-Z0-9-]*)/)?.[1] || flatLd.sku || '').trim();
  const description =
    (text.match(/Description\s*:\s*(.*?)\s*MRP\s*/)?.[1] || '').trim() ||
    flatLd.description ||
    textOf($, 'div#short-description, [itemprop="description"]');
  const mrp = moneyFromText(text);
  const inclusiveOfTaxes = /inclusive of all taxes/i.test(text);

  const dimensionsMatch = description.match(/(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*mm/i);
  const dimensions = dimensionsMatch
    ? `${dimensionsMatch[1]} × ${dimensionsMatch[2]} mm`
    : '';

  const materialMatch = description.match(
    /\(([^)]*(?:face plate|material|metal|stainless|abs|body)[^)]*)\)/i
  );
  const material = materialMatch ? materialMatch[1].trim() : '';

  const finishMatch = ogTitle.match(
    /-\s*(Black Chrome|Graphite|Chrome|Black Matt|Stainless Steel|Antique Copper|Antique Bronze|Matte Black)\s*$/i
  );
  const slugFinish = (() => {
    const slug = canonical.toLowerCase().split('/').pop() || '';
    const map = {
      'black-chrome': 'Black Chrome',
      graphite: 'Graphite',
      chrome: 'Chrome',
      'black-matt': 'Black Matt',
      'stainless-steel': 'Stainless Steel',
      'antique-copper': 'Antique Copper',
      'antique-bronze': 'Antique Bronze',
    };
    return map[slug] || '';
  })();
  const finish = finishMatch?.[1]?.trim() || slugFinish;

  const compatibility = (description.match(/Compatible with\s*([A-Z0-9][A-Z0-9-]*)/i)?.[1] || '').trim();

  const sourceUrls = [
    { label: 'Official Product Page', url: absolutize(sourceUrl) },
    { label: 'Canonical URL', url: absolutize(canonical) },
  ];

  const dataSheetLink = $('a[href]')
    .map((_, a) => $(a).attr('href'))
    .get()
    .find((href) => /\.pdf($|\?)/i.test(href) || /data.?sheet|installation.?guide/i.test(href || ''));
  if (dataSheetLink) sourceUrls.push({ label: 'Technical Document', url: absolutize(dataSheetLink) });

  const official = {
    name: String(name).replace(/\s*\|\s*.*$/, '').trim(),
    range,
    code,
    description,
    mrp,
    inclusiveOfTaxes,
    dimensions,
    material,
    finish,
    compatibility,
    flowRates: parseFlowRates($, html),
    sourceUrl: absolutize(sourceUrl),
    canonicalUrl: absolutize(canonical),
    sourceUrls,
    verifiedAt: new Date().toISOString(),
  };

  return { official, sourceUrl: absolutize(sourceUrl) };
}

let sitemapCache = { locs: null, fetchedAt: 0 };

async function getSitemapLocs() {
  if (sitemapCache.locs && Date.now() - sitemapCache.fetchedAt < SITEMAP_TTL_MS) {
    return sitemapCache.locs;
  }
  const xml = await fetchPage(SITEMAP_URL, { timeoutMs: 30000 });
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
    .map((m) => m[1])
    .filter((u) => /\/en\//.test(u));
  sitemapCache = { locs, fetchedAt: Date.now() };
  return locs;
}

async function searchOfficialPages(query, limit = 8) {
  const html = await fetchPage(`${SEARCH_PATH}?q=${encodeURIComponent(query)}`);
  const $ = loadCheerio(html);
  const links = [];
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') || '';
    if (!/Id=\d+/.test(href) || /amazon\./i.test(href)) return;
    const url = absolutize(href);
    if (!links.some((l) => l.url === url)) links.push({ url });
    if (links.length >= limit) return false;
  });
  return links;
}

function slugWords(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 2 && !['the', 'and', 'for', 'with', 'from', 'this', 'that'].includes(w));
}

function familyScore(locator, hints = {}) {
  const slug = String(locator || '').toLowerCase();
  const words = slugWords(`${hints.name || ''} ${hints.finish || ''}`.replace(/\s+/g, ' '));
  if (!words.length) return 0;
  let score = 0;
  for (const word of words) {
    if (slug.includes(word.replace(/\s+/g, '-'))) score += 2;
    else if (slug.includes(word)) score += 1;
  }
  if (hints.finish) {
    const finishSlug = hints.finish.toLowerCase().replace(/\s+/g, '-');
    if (slug.includes(finishSlug)) score += 3;
  }
  return score;
}

async function fetchCandidate(url) {
  try {
    const html = await fetchPage(url);
    const { official } = parseProductPage(html, url);
    return official;
  } catch {
    return null;
  }
}

/**
 * Resolve an exact official product page for a code.
 * The official page is returned only when the code printed on it matches the
 * requested code. Closest variants are returned separately for the UI so a
 * different finish or variant is never silently accepted.
 */
export async function resolveProductByCode(code, hints = {}) {
  const query = normalizeCode(code);
  if (!query) {
    const error = new Error('A Jaquar product code is required');
    error.statusCode = 400;
    throw error;
  }

  const searchQueries = [code];
  if (hints.name) searchQueries.push(hints.name);
  if (hints.name && hints.finish) searchQueries.push(`${hints.name} ${hints.finish}`);

  const searched = [];
  for (const q of searchQueries) {
    const links = await searchOfficialPages(q, 10);
    for (const link of links) {
      if (!searched.some((s) => s.url === link.url)) searched.push(link);
    }
  }

  const candidates = [];
  for (const link of searched) {
    const official = await fetchCandidate(link.url);
    if (official) candidates.push(official);
    await sleep();
  }

  let exact = candidates.find((o) => normalizeCode(o.code) === query);
  if (!exact) {
    try {
      const locs = await getSitemapLocs();
      const scored = locs
        .map((loc) => ({ loc, score: familyScore(loc, hints) }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 18);
      for (const { loc } of scored) {
        const official = await fetchCandidate(loc);
        if (!official) continue;
        candidates.push(official);
        if (normalizeCode(official.code) === query) {
          exact = official;
          break;
        }
        await sleep();
      }
    } catch {
      // Sitemap is a fallback only; search results still stand.
    }
  }

  if (exact) {
    return {
      ok: true,
      status: 'verified',
      official: exact,
      sourceUrl: exact.sourceUrl,
      sourceUrls: exact.sourceUrls,
      searchedUrls: [...new Set(candidates.map((c) => c.sourceUrl).filter(Boolean))],
    };
  }

  const unique = new Map();
  for (const c of candidates) {
    if (!c?.code) continue;
    unique.set(normalizeCode(c.code), c);
  }

  const closest = [...unique.values()]
    .map((c) => {
      const sameNumber = numericPart(c.code) === numericPart(query);
      const sameFamily = familyScore(c.sourceUrl || '', hints) > 0;
      return { ...c, sameNumber, sameFamily };
    })
    .filter((c) => c.sameNumber || c.sameFamily)
    .sort(
      (a, b) =>
        Number(b.sameNumber) - Number(a.sameNumber) ||
        familyScore(b.sourceUrl || '', hints) - familyScore(a.sourceUrl || '', hints)
    )
    .slice(0, 6);

  return {
    ok: false,
    status: 'not_found',
    official: null,
    sourceUrl: '',
    closest,
    searchedUrls: [...new Set(candidates.map((c) => c.sourceUrl).filter(Boolean))],
    message: `No official Jaquar page found for ${code}${
      closest.length ? ' — closest official variants are listed below.' : '.'
    }`,
  };
}

function equalText(a, b) {
  const clean = (value) =>
    normalize(value)
      .replace(/×/g, ' x ')
      .replace(/\s*x\s*/gi, ' x ')
      .replace(/\s+/g, ' ')
      .trim();
  const x = clean(a);
  const y = clean(b);
  if (!x || !y) return false;
  return x === y || x.includes(y) || y.includes(x);
}

function equalNumber(a, b) {
  const x = Number(String(a).replace(/[^\d.-]/g, ''));
  const y = Number(String(b).replace(/[^\d.-]/g, ''));
  return Number.isFinite(x) && Number.isFinite(y) && x === y;
}

function compareField(field, entered, official) {
  if (official === null || official === undefined || official === '') {
    return { field, entered: entered ?? '', official: '', status: 'unavailable' };
  }
  if (entered === undefined || entered === null || entered === '') {
    return { field, entered: '', official: String(official), status: 'unavailable' };
  }
  let ok = false;
  if (field === 'mrp') ok = equalNumber(entered, official);
  else if (field === 'productCode') ok = normalizeCode(entered) === normalizeCode(official);
  else if (field === 'dimensions') {
    const nums = (value) => (String(value).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => Number(n.replace(',', '.')));
    ok = JSON.stringify(nums(entered)) === JSON.stringify(nums(official));
  } else ok = equalText(entered, official);
  return {
    field,
    entered: String(entered),
    official: String(official),
    status: ok ? 'verified' : 'conflict',
  };
}

function warrantyMatches(categories, hints = {}) {
  const text = `${hints.name || ''} ${hints.productType || ''} ${hints.finish || ''} ${hints.sourceUrl || ''}`.toLowerCase();
  const finish = String(hints.finish || '').toLowerCase();
  const isChrome = /chrome/i.test(finish) && !/black chrome/i.test(finish);
  const isHandShower = /hand shower|overhead shower|health faucet/i.test(text);
  const isFaucet = /faucet|mixer|thermostatic/i.test(text);

  if (isHandShower) {
    const match = categories.find((c) => /hand shower|over head shower/i.test(c.product || ''));
    if (match) return { status: 'verified', match };
  }
  if (isFaucet) {
    if (!isChrome) {
      const match = categories.find((c) => /other than chrome/i.test(c.product || ''));
      if (match) return { status: 'verified', match };
    }
    if (isChrome) {
      const options = categories.filter((c) =>
        /faucet accessory|other than chrome|sensor faucet|showertronic/i.test(c.product || '')
      );
      return { status: 'needs_review', options, match: null };
    }
  }
  return { status: 'unavailable', match: null };
}

export async function verifyWarrantyForProduct(code, hints = {}) {
  const { categories = [] } = await getWarrantyData();
  const match = warrantyMatches(categories, hints);
  if (match.status === 'verified' && match.match) {
    const row = match.match;
    return {
      status: 'verified',
      category: row.category,
      durationYears: row.years,
      durationText: row.years ? `${row.years} Years` : row.durationText,
      product: row.product,
      sourceUrl: row.sourceUrl,
      message: `Warranty resolved from the official Jaquar warranty table: ${row.product}.`,
    };
  }
  if (match.status === 'needs_review') {
    return {
      status: 'needs_review',
      category: '',
      durationYears: 0,
      durationText: '',
      product: '',
      options: (match.options || []).map((option) => ({
        ...option,
        durationText: option.years ? `${option.years} Years` : option.durationText,
      })),
      sourceUrl: `${OFFICIAL_BASE}${WARRANTY_SOURCE_URL}`,
      message: 'Warranty coverage depends on the finish and component. Please choose the applicable official row.',
    };
  }
  return {
    status: 'unavailable',
    category: '',
    durationYears: 0,
    durationText: '',
    product: '',
    sourceUrl: `${OFFICIAL_BASE}${WARRANTY_SOURCE_URL}`,
    message: 'No matching warranty row was found in the official Jaquar warranty table.',
  };
}

let warrantyCache = { data: null, fetchedAt: 0 };

function addWarrantyRow(categories, category, product, yearsText, sourceUrl) {
  const productText = String(product || '').trim();
  if (!productText) return;
  const years = Number(String(yearsText).replace(/[^0-9.]/g, ''));
  categories.push({
    category: category || '',
    product: productText,
    years: Number.isFinite(years) ? years : 0,
    durationText: String(yearsText || '').trim(),
    sourceUrl,
    status: 'verified',
  });
}

export async function getWarrantyData() {
  const now = Date.now();
  if (warrantyCache.data && now - warrantyCache.fetchedAt < WARRANTY_TTL_MS) {
    return warrantyCache.data;
  }
  const html = await fetchPage(WARRANTY_SOURCE_URL);
  const $ = loadCheerio(html);
  const categories = [];
  const sourceUrl = `${OFFICIAL_BASE}${WARRANTY_SOURCE_URL}`;

  $('table').each((tableIndex, table) => {
    if (tableIndex !== 0) return;
    let category = '';
    $('tr', table).each((_, row) => {
      const cells = $(row)
        .children('td,th')
        .map((_, cell) => $(cell).text().replace(/\s+/g, ' ').trim())
        .get();
      if (cells.length >= 4) {
        category = cells[1];
        addWarrantyRow(categories, category, cells[2], cells[3], sourceUrl);
      } else if (cells.length >= 2) {
        addWarrantyRow(categories, category, cells[0], cells[1], sourceUrl);
      }
    });
  });

  const data = { categories, sourceUrl, fetchedAt: new Date().toISOString() };
  warrantyCache = { data, fetchedAt: now };
  return data;
}

export async function verifyProduct(input = {}) {
  const productCode = normalizeCode(input.productCode || input.code);
  const hints = {
    name: input.name || '',
    finish: input.finish || '',
    productType: input.productType || '',
    range: input.range || '',
  };
  const result = {
    ok: false,
    status: 'not_found',
    productCode,
    official: null,
    sourceUrl: '',
    sourceUrls: [],
    conflicts: [],
    verificationRecords: [],
    warranty: null,
    closest: [],
    verificationTimestamp: new Date().toISOString(),
    message: '',
  };

  if (!productCode) {
    result.message = 'Product code is required for official verification';
    return result;
  }

  let resolved;
  try {
    resolved = await resolveProductByCode(productCode, hints);
  } catch (err) {
    result.message = err.message;
    return result;
  }

  if (!resolved.ok) {
    result.status = 'not_found';
    const closest = resolved.closest?.[0];
    if (closest) {
      result.warranty = await verifyWarrantyForProduct(closest.code, {
        name: closest.name,
        finish: closest.finish || hints.finish,
        productType: hints.productType || '',
        sourceUrl: closest.sourceUrl,
      });
      result.warrantyBasedOnClosest = true;
      result.message = `No official Jaquar page found for ${productCode} — closest official variant: ${closest.code} (${closest.name}). The warranty shown is for that variant.`;
    } else {
      result.message = resolved.message;
    }
    result.closest = resolved.closest || [];
    result.searchedUrls = resolved.searchedUrls || [];
    return result;
  }

  const official = resolved.official;
  result.ok = true;
  result.status = 'verified';
  result.official = official;
  result.sourceUrl = official.sourceUrl;
  result.sourceUrls = official.sourceUrls || [];
  result.message = 'Official product page found and matched.';

  const entered = {
    productCode: input.productCode || input.code || '',
    name: input.name || '',
    range: input.range || '',
    finish: input.finish || '',
    description: input.description || '',
    mrp: input.mrp ?? input.mrpValue ?? '',
    dimensions: input.dimensions || '',
    compatibility: input.compatibility || '',
  };

  const checks = [
    compareField('productCode', entered.productCode, official.code),
    compareField('name', entered.name, official.name),
    compareField('range', entered.range, official.range),
    compareField('finish', entered.finish, official.finish),
    compareField('description', entered.description, official.description),
    compareField('mrp', entered.mrp, official.mrp),
    compareField('dimensions', entered.dimensions, official.dimensions),
    compareField('compatibility', entered.compatibility, official.compatibility),
  ].filter((c) => c.status !== 'unavailable' || c.official);

  result.verificationRecords = checks;
  result.conflicts = checks
    .filter((c) => c.status === 'conflict')
    .map((c) => ({
      field: c.field,
      entered: c.entered,
      official: c.official,
      sourceUrl: official.sourceUrl,
    }));

  if (result.conflicts.length) {
    result.status = 'conflict';
    result.ok = false;
    result.message = 'The pasted details differ from the official page. Review the highlighted fields before publishing.';
  }

  result.warranty = await verifyWarrantyForProduct(productCode, {
    ...hints,
    name: official.name || entered.name || hints.name,
    finish: official.finish || entered.finish || hints.finish,
    productType: hints.productType || '',
    sourceUrl: official.sourceUrl,
  });

  return result;
}

export { CUSTOMER_CARE_NUMBER, OFFICIAL_BASE };
export default { verifyProduct, verifyWarrantyForProduct, getWarrantyData, resolveProductByCode };