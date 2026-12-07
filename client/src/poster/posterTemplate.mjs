/**
 * Shared poster layout used by the React preview and the Puppeteer PDF/PNG exports.
 * Keep this file free of React imports so the server can reuse it directly.
 */

export const JAQUAR_TEAL = '#004650';
export const DEFAULT_CUSTOMER_CARE = '1800-120-332222';

const ICONS = {
  droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  shower: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3 3.5 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5.5 5-9z"/><path d="M12 12v6"/></svg>',
  flow: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2-8v8l2-8h4"/><path d="M18 12h4l2-8v8l2-8h4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M3 12l9 5 9-5M12 22V12"/></svg>',
  ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17L17 3l4 4L7 21l-4-4z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>',
};

function featureIcon(heading) {
  const h = String(heading || '').toLowerCase();
  if (h.includes('flow') || h.includes('pressure') || h.includes('water')) return ICONS.flow;
  if (h.includes('rubit') || h.includes('clean') || h.includes('head') || h.includes('shower')) return ICONS.shower;
  if (h.includes('shield') || h.includes('warr') || h.includes('safety')) return ICONS.shield;
  if (h.includes('install') || h.includes('mount') || h.includes('wrench')) return ICONS.wrench;
  if (h.includes('material') || h.includes('design') || h.includes('build') || h.includes('body')) return ICONS.layers;
  if (h.includes('dimension') || h.includes('size') || h.includes('measure')) return ICONS.ruler;
  if (h.includes('compat')) return ICONS.check;
  return ICONS.droplet;
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatMoney(value, currency = 'INR') {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '';
  const rounded = Number(value).toFixed(2);
  const text = Number(rounded).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const prefix = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
  return `${prefix} ${text}`;
}

function asText(value) {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join('; ');
  if (typeof value === 'object') {
    return Object.entries(value)
      .filter(([, v]) => v !== null && v !== undefined && v !== '')
      .map(([k, v]) => `${k}: ${asText(v)}`)
      .join('; ');
  }
  return String(value).trim();
}

function buildFeatures(features) {
  return (Array.isArray(features) ? features : [])
    .map((f) => ({
      heading: asText(f?.heading || f?.title || f?.name),
      description: asText(f?.description || f?.text || f?.value),
    }))
    .filter((f) => f.heading);
}

function buildSpecs(product) {
  const rows = [];
  const add = (label, value) => {
    const text = asText(value);
    if (text) rows.push({ label: String(label), value: text });
  };

  add('Product Type', product.productType || product.type);
  add('Range', product.range);
  add('Material', product.material);
  add('Dimensions', product.dimensions);
  add('Compatibility', product.compatibility);
  add('Working Pressure', product.workingPressure);
  add('Water Temperature', product.waterTemperature);
  add('Flow Type', product.flowType);
  add('Flow Rate', product.flowRate || product.flowRates);
  add('Special Technology', product.specialTechnology);
  add('Cleaning System', product.cleaningSystem);
  add('Installation Requirement', product.installationRequirement);
  return rows;
}

function buildOverview(product) {
  const parts = [];
  const type = asText(product.productType || product.type);
  if (type) {
    parts.push(`This ${type.toLowerCase()} is part of the ${asText(product.range || 'Jaquar')} range.`);
  }
  if (product.dimensions) parts.push(`The head measures ${asText(product.dimensions)}.`);
  const material = asText(product.material);
  if (material) {
    const lowerMaterial = material.toLowerCase();
    if (lowerMaterial.includes('face plate') && lowerMaterial.includes('abs')) {
      parts.push('It has a stainless steel face plate and an ABS body.');
    } else {
      parts.push(`It is made with ${material}.`);
    }
  }
  if (product.finish) parts.push(`It is finished in ${asText(product.finish)}.`);
  if (product.flowType) parts.push(`It operates in ${asText(product.flowType).toLowerCase()} mode.`);
  if (product.compatibility) parts.push(`It is compatible with ${asText(product.compatibility)}.`);
  if (product.workingPressure) parts.push(`It is rated for a working pressure of ${asText(product.workingPressure)}.`);
  if (product.waterTemperature) parts.push(`It operates across a water temperature of ${asText(product.waterTemperature)}.`);
  if (product.specialTechnology) parts.push(`It includes the ${asText(product.specialTechnology)}.`);
  if (parts.length) return parts.join(' ');
  return asText(product.description || product.overview);
}

function densityFor(config) {
  const featureCount = config.features.length;
  const specCount = config.specs.length;
  const overviewLength = config.overview.length;
  if (featureCount > 5 || specCount > 10 || overviewLength > 1100) return 'dense';
  if (featureCount > 2 || specCount > 6 || overviewLength > 650) return 'compact';
  return 'standard';
}

function verificationLabel(status) {
  if (status === 'verified' || status === 'official') return 'OFFICIAL VERIFIED';
  if (status === 'partially_verified' || status === 'partial') return 'PARTIALLY VERIFIED';
  return 'UNVERIFIED DETAILS';
}

function buildWarrantyBlock(product) {
  const warranty = product.warranty || {};
  const duration = asText(warranty.durationText || product.warrantyDurationText);
  const category = asText(warranty.category || product.warrantyCategory);
  const warrantyProduct = asText(warranty.product || product.warrantyProduct);
  const status = String(warranty.status || product.warrantyStatus || '').toLowerCase();
  const hasWarranty = Boolean(duration) && (status === 'verified' || status === 'official' || status === 'partially_verified');

  if (!hasWarranty) {
    return `
      <div class="poster-warranty poster-warranty-pending">
        <div class="poster-warranty-title">Warranty</div>
        <div class="poster-warranty-duration">To be confirmed</div>
        <div class="poster-warranty-category">Warranty details pending verification. Coverage depends on the product and component; please refer to the official Jaquar warranty certificate.</div>
      </div>`;
  }

  return `
    <div class="poster-warranty">
      <div class="poster-warranty-title">Warranty</div>
      <div class="poster-warranty-duration">${esc(duration)}</div>
      ${category ? `<div class="poster-warranty-category">${esc(category)}</div>` : ''}
      ${warrantyProduct ? `<div class="poster-warranty-product">${esc(warrantyProduct)}</div>` : ''}
      <div class="poster-warranty-note">Warranty applies to the components indicated. Please refer to the official Jaquar warranty certificate for terms and conditions.</div>
    </div>`;
}

function buildFeatureGrid(features) {
  if (!features.length) return '';
  const lastIsOdd = features.length % 2 === 1;
  return features
    .map(
      (f, index) => `
      <div class="poster-feature${lastIsOdd && index === features.length - 1 ? ' poster-feature--full' : ''}">
        <div class="poster-feature-icon">${featureIcon(f.heading)}</div>
        <div class="poster-feature-body">
          <div class="poster-feature-heading">${esc(f.heading)}</div>
          ${f.description ? `<div class="poster-feature-desc">${esc(f.description)}</div>` : ''}
        </div>
      </div>`
    )
    .join('');
}

function buildSpecTable(specs) {
  if (!specs.length) return '';
  const rows = [];
  for (let i = 0; i < specs.length; i += 2) {
    const left = specs[i];
    const right = specs[i + 1];
    rows.push(`
      <tr>
        <td class="spec-label">${esc(left.label)}</td>
        <td class="spec-value">${esc(left.value)}</td>
        ${right ? `<td class="spec-label">${esc(right.label)}</td><td class="spec-value">${esc(right.value)}</td>` : '<td class="spec-label spec-label-empty"></td><td class="spec-value spec-value-empty"></td>'}
      </tr>`);
  }
  return `<table class="poster-specs"><tbody>${rows.join('')}</tbody></table>`;
}

export function buildPosterConfig(product = {}, settings = {}) {
  const features = buildFeatures(product.features);
  const specs = buildSpecs(product);
  const warranty = product.warranty || {
    durationText: product.warrantyDurationText,
    category: product.warrantyCategory,
    product: product.warrantyProduct,
    status: product.warrantyStatus,
  };
  const config = {
    productName: asText(product.name || product.productName),
    productRange: asText(product.range || product.productRange),
    productCode: asText(product.productCode || product.code),
    finish: asText(product.finish),
    flowType: asText(product.flowType),
    dimensions: asText(product.dimensions),
    mrp: product.mrp ?? product.mrpValue ?? null,
    mrpCurrency: product.mrpCurrency || 'INR',
    inclusiveOfTaxes: product.inclusiveOfTaxes !== false,
    features,
    specs,
    warranty,
    overview: asText(product.overview || buildOverview(product)),
    customerCareNumber: asText(settings.customerCareNumber || DEFAULT_CUSTOMER_CARE),
    dealerName: asText(settings.dealerName),
    logoUrl: asText(settings.dealerLogo?.url || product.dealerLogo?.url || product.logoUrl),
    verificationStatus: String(product.verificationStatus || product.status || 'unverified').toLowerCase(),
    verificationTimestamp: product.verificationTimestamp || null,
    sourceUrls: Array.isArray(product.sourceUrls) ? product.sourceUrls : [],
    unverifiedFields: Array.isArray(product.unverifiedFields) ? product.unverifiedFields : [],
    verificationNote: asText(product.verificationNote || product.verification_notes),
  };
  config.density = densityFor(config);
  return config;
}

export function buildPosterHtml(configInput = {}, logoUrl = '') {
  const isConfig = Boolean(configInput && (configInput.productName || configInput.specs || configInput.features));
  const base = isConfig ? { ...buildPosterConfig({}), ...configInput } : buildPosterConfig(configInput);
  const merged = { ...base, logoUrl: logoUrl || base.logoUrl || '' };
  const zoom = merged.density === 'dense' ? 0.9 : merged.density === 'compact' ? 0.96 : 1;
  const year = new Date().getFullYear();
  const verifiedDate = merged.verificationTimestamp
    ? new Date(merged.verificationTimestamp).toISOString().slice(0, 10)
    : '';
  const mrpText = formatMoney(merged.mrp, merged.mrpCurrency);
  const badge = verificationLabel(merged.verificationStatus);
  const badgeClass = merged.verificationStatus === 'verified' || merged.verificationStatus === 'official'
    ? 'poster-badge poster-badge-verified'
    : merged.verificationStatus === 'partially_verified' || merged.verificationStatus === 'partial'
      ? 'poster-badge poster-badge-partial'
      : 'poster-badge poster-badge-unverified';

  const featuresHtml = buildFeatureGrid(merged.features);
  const specsHtml = buildSpecTable(merged.specs);
  const warrantyHtml = buildWarrantyBlock(merged);
  const kpiValues = [
    { label: 'Warranty', value: asText(merged.warranty?.durationText || merged.warrantyDurationText) },
    { label: 'Finish', value: merged.finish },
    { label: 'Flow type', value: merged.flowType },
    { label: 'Head size', value: merged.dimensions },
  ].filter((item) => item.value);
  const kpiHtml = kpiValues.length
    ? `<div class="poster-kpis" style="grid-template-columns: repeat(${kpiValues.length}, 1fr)">${kpiValues
        .map(
          (item) =>
            `<div class="poster-kpi"><div class="poster-kpi-label">${esc(item.label)}</div><div class="poster-kpi-value">${esc(item.value)}</div></div>`
        )
        .join('')}</div>`
    : '';
  const sourceRows = (Array.isArray(merged.sourceUrls) ? merged.sourceUrls : [])
    .slice(0, 3)
    .map((source) => `<tr><th>${esc(source.label || 'Source')}</th><td>${esc(source.url)}</td></tr>`)
    .join('');
  const verifiedRow = verifiedDate
    ? `<tr><th>Verified on</th><td>${esc(verifiedDate)}</td></tr>`
    : '';
  const sourcesHtml = sourceRows || verifiedRow
    ? `<div class="poster-section"><div class="poster-section-header">Verification &amp; sources</div><div class="poster-section-body"><table class="poster-sources"><tbody>${sourceRows}${verifiedRow}</tbody></table></div></div>`
    : '';
  const specLabels = { flowRate: 'Flow rate', workingPressure: 'Working pressure', waterTemperature: 'Water temperature' };
  const unverified = Array.isArray(merged.unverifiedFields) ? merged.unverifiedFields : [];
  const specNote = unverified.length
    ? `<div class="poster-spec-note">Dealer-supplied, not published on the official page: ${unverified
        .map((field) => esc(specLabels[field] || field))
        .join(', ')}.</div>`
    : '';
  const dealerLogo = merged.logoUrl
    ? `<img class="poster-dealer-logo" src="${esc(merged.logoUrl)}" alt="${esc(merged.dealerName || 'Authorised dealer')} logo" />`
    : `<div class="poster-dealer-logo poster-dealer-logo-placeholder">Dealer<br />Logo</div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(merged.productName)}</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #ffffff; }
  body { font-family: Arial, Helvetica, sans-serif; color: #000; }
  .poster {
    width: 794px;
    height: 1123px;
    padding: 30px 34px 24px;
    background: #fff;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    zoom: ${zoom};
  }
  .poster-top { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid #000; padding-bottom: 12px; }
  .poster-dealer { display: flex; align-items: center; gap: 12px; min-width: 0; }
  .poster-dealer-logo { width: 58px; height: 58px; object-fit: contain; display: block; }
  .poster-dealer-logo-placeholder { width: 58px; height: 58px; border: 2px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 8px; line-height: 1.15; font-weight: 700; letter-spacing: .5px; }
  .poster-dealer-name { font-size: 9px; letter-spacing: 1.4px; text-transform: uppercase; color: #333; max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .poster-brand { text-align: right; color: ${JAQUAR_TEAL}; font-size: 25px; font-weight: 700; letter-spacing: 7px; line-height: 1; }
  .poster-brand-sub { font-size: 7px; letter-spacing: 2.2px; color: #555; margin-top: 5px; text-transform: uppercase; }
  .poster-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; padding: 16px 0 12px; }
  .poster-title { flex: 1 1 auto; min-width: 0; }
  .poster-title h1 { margin: 0; font-size: 25px; line-height: 1.16; letter-spacing: -0.2px; }
  .poster-range { margin-top: 6px; font-size: 10px; letter-spacing: 2.2px; text-transform: uppercase; color: #444; }
  .poster-price { text-align: right; flex: 0 0 auto; padding-top: 2px; }
  .poster-mrp-label { font-size: 8px; letter-spacing: 2px; text-transform: uppercase; color: #555; }
  .poster-mrp { font-size: 24px; font-weight: 700; line-height: 1.05; margin-top: 3px; }
  .poster-tax { font-size: 8.5px; color: #444; margin-top: 4px; }
  .poster-codebar { display: flex; align-items: stretch; background: #000; color: #fff; border-radius: 8px; padding: 11px 16px; gap: 18px; }
  .poster-code-item { flex: 1 1 0; min-width: 0; }
  .poster-code-label { font-size: 7.5px; letter-spacing: 1.8px; text-transform: uppercase; color: #c9c9c9; }
  .poster-code-value { font-size: 15px; font-weight: 700; margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .poster-badge { margin-left: auto; align-self: center; border: 1.5px solid #fff; border-radius: 20px; padding: 6px 11px; font-size: 8px; font-weight: 700; letter-spacing: 1.2px; white-space: nowrap; }
  .poster-badge-verified { background: #fff; color: #000; }
  .poster-badge-partial { background: #e6e6e6; color: #000; }
  .poster-badge-unverified { background: #fff; color: #000; }
  .poster-note { font-size: 8.5px; color: #333; margin-top: 6px; min-height: 0; }
  .poster-section { margin-top: 18px; }
  .poster-section-header { background: #000; color: #fff; border-radius: 6px 6px 0 0; padding: 7px 13px; font-size: 11px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase; }
  .poster-section-body { border: 1px solid #000; border-top: none; border-radius: 0 0 6px 6px; padding: 12px 12px 14px; }
  .poster-feature-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 22px; }
  .poster-feature--full { grid-column: 1 / -1; }
  .poster-feature { display: flex; gap: 9px; padding: 9px 0; border-bottom: 1px dashed #bbb; break-inside: avoid; }
  .poster-feature:nth-last-child(-n+2) { border-bottom: none; }
  .poster-feature-icon { width: 29px; height: 29px; flex: 0 0 29px; display: flex; align-items: center; justify-content: center; }
  .poster-feature-icon svg { width: 24px; height: 24px; }
  .poster-feature-heading { font-size: 11.5px; font-weight: 700; line-height: 1.2; }
  .poster-feature-desc { font-size: 9.8px; color: #222; line-height: 1.35; margin-top: 2px; }
  .poster-specs { width: 100%; border-collapse: collapse; }
  .poster-specs td { padding: 6.5px 5px; vertical-align: top; font-size: 10px; border-bottom: 1px solid #ddd; }
  .poster-specs tr:nth-child(even) td { background: #f6f6f6; }
  .poster-specs tr:last-child td { border-bottom: none; }
  .poster-specs .spec-label { width: 17%; color: #444; font-size: 8.2px; letter-spacing: .5px; text-transform: uppercase; }
  .poster-specs .spec-value { width: 33%; font-weight: 700; padding-right: 12px; }
  .poster-specs .spec-label-empty, .poster-specs .spec-value-empty { background: transparent !important; }
  .poster-warranty { background: #000; color: #fff; border-radius: 8px; padding: 16px 16px; margin-top: 18px; text-align: center; }
  .poster-warranty-title { font-size: 8.5px; letter-spacing: 3px; text-transform: uppercase; color: #cfcfcf; }
  .poster-warranty-duration { font-size: 25px; font-weight: 700; margin-top: 3px; line-height: 1.1; }
  .poster-warranty-category { font-size: 11px; margin-top: 4px; }
  .poster-warranty-product { font-size: 9px; color: #d0d0d0; margin-top: 3px; }
  .poster-warranty-note { font-size: 8.2px; color: #d0d0d0; margin-top: 6px; line-height: 1.35; }
  .poster-warranty-pending .poster-warranty-duration { color: #fff; }
  .poster-overview { font-size: 11px; line-height: 1.55; color: #111; text-align: justify; }
  .poster-kpis { display: grid; border: 1px solid #000; border-top: none; margin-top: 10px; }
  .poster-kpi { padding: 7px 10px; border-right: 1px solid #bbb; min-width: 0; }
  .poster-kpi:last-child { border-right: none; }
  .poster-kpi-label { font-size: 7.5px; letter-spacing: 1px; text-transform: uppercase; color: #555; }
  .poster-kpi-value { font-size: 11px; font-weight: 700; margin-top: 2px; }
  .poster-sources { width: 100%; border-collapse: collapse; }
  .poster-sources th { width: 22%; text-align: left; font-size: 7.5px; letter-spacing: .5px; text-transform: uppercase; color: #555; padding: 4px 6px; border-bottom: 1px solid #ddd; vertical-align: top; }
  .poster-sources td { font-size: 8px; padding: 4px 6px; border-bottom: 1px solid #ddd; word-break: break-all; }
  .poster-spec-note { font-size: 8px; color: #555; margin-top: 6px; line-height: 1.4; }
  .poster-source { font-size: 8px; color: #555; margin-top: 8px; line-height: 1.4; }
  .poster-footer { margin-top: auto; border-top: 1.5px solid #000; padding-top: 8px; text-align: center; }
  .poster-footer-number { font-size: 13px; font-weight: 700; letter-spacing: .3px; }
  .poster-footer-label { font-size: 8px; letter-spacing: 1.8px; text-transform: uppercase; color: #444; margin-bottom: 2px; }
  .poster-dense .poster-section { margin-top: 9px; }
  .poster-dense .poster-section-body { padding: 7px 9px 9px; }
  .poster-dense .poster-feature { padding: 5px 0; }
  .poster-dense .poster-feature-heading { font-size: 10.8px; }
  .poster-dense .poster-feature-desc { font-size: 9.2px; }
  .poster-dense .poster-title h1 { font-size: 23px; }
  .poster-dense .poster-specs td { padding: 4px 5px; font-size: 9.4px; }
  .poster-dense .poster-warranty { padding: 10px 14px; }
  .poster-dense .poster-warranty-duration { font-size: 22px; }
  .poster-compact .poster-section { margin-top: 11px; }
  .poster-compact .poster-feature { padding: 6px 0; }
  @media print {
    .poster { zoom: 1; }
  }
</style>
</head>
<body>
  <div class="poster poster-${esc(merged.density)}">
    <div class="poster-top">
      <div class="poster-dealer">
        ${dealerLogo}
        <div class="poster-dealer-name">${esc(merged.dealerName || 'Authorised Jaquar Dealer')}</div>
      </div>
      <div>
        <div class="poster-brand">JAQUAR</div>
        <div class="poster-brand-sub">Product Information</div>
      </div>
    </div>

    <div class="poster-head">
      <div class="poster-title">
        <h1>${esc(merged.productName || 'Jaquar Product')}</h1>
        <div class="poster-range">${esc(merged.productRange || 'Product Range')}</div>
      </div>
      <div class="poster-price">
        <div class="poster-mrp-label">MRP</div>
        <div class="poster-mrp">${esc(mrpText || '—')}</div>
        ${merged.inclusiveOfTaxes ? '<div class="poster-tax">Inclusive of all taxes</div>' : ''}
      </div>
    </div>

    <div class="poster-codebar">
      <div class="poster-code-item">
        <div class="poster-code-label">Product Code</div>
        <div class="poster-code-value">${esc(merged.productCode || '—')}</div>
      </div>
      <div class="poster-code-item">
        <div class="poster-code-label">Finish</div>
        <div class="poster-code-value">${esc(merged.finish || '—')}</div>
      </div>
      <div class="poster-badge ${badgeClass}">${esc(badge)}</div>
    </div>
    ${kpiHtml}
    ${featuresHtml ? `<div class="poster-section"><div class="poster-section-header">Product Features</div><div class="poster-section-body"><div class="poster-feature-grid">${featuresHtml}</div></div></div>` : ''}
    ${specsHtml ? `<div class="poster-section"><div class="poster-section-header">Technical Specifications</div><div class="poster-section-body">${specsHtml}${specNote}</div></div>` : ''}
    ${warrantyHtml}
    ${merged.overview ? `<div class="poster-section"><div class="poster-section-header">Product Overview</div><div class="poster-section-body"><div class="poster-overview">${esc(merged.overview)}</div><div class="poster-source">${verifiedDate ? `Verified against the official Jaquar product page and warranty table · ${verifiedDate}` : 'Source: official Jaquar product page and warranty table.'}</div></div></div>` : ''}

    ${sourcesHtml}
    <div class="poster-footer">
      <div class="poster-footer-label">Jaquar Product Assistance</div>
      <div class="poster-footer-number">${esc(merged.customerCareNumber)}</div>
    </div>
  </div>
</body>
</html>`;

  return html;
}

export default { buildPosterHtml, buildPosterConfig };