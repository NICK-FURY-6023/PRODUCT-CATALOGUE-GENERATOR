// Builds the HTML for a Jaquar product poster (A4 portrait) used for PDF/PNG export.
// The same layout contract is implemented in the client-side JaquarProductPoster component.

const JAQUAR_TEAL = '#004650';

const ICONS = {
  droplet: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z"/></svg>',
  shower: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3 3.5 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5.5 5-9z"/><path d="M12 12v6"/></svg>',
  flow: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h4l2-8v8l2-8h4"/><path d="M18 12h4l2-8v8l2-8h4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  layers: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5z"/><path d="M3 12l9 5 9-5M12 22V12"/></svg>',
};

function featureIcon(heading) {
  const h = String(heading || '').toLowerCase();
  if (h.includes('flow')) return ICONS.flow;
  if (h.includes('rubit') || h.includes('clean')) return ICONS.shower;
  if (h.includes('shield') || h.includes('warr')) return ICONS.shield;
  if (h.includes('install') || h.includes('mount') || h.includes('wrench')) return ICONS.wrench;
  if (h.includes('material') || h.includes('design') || h.includes('build')) return ICONS.layers;
  if (h.includes('drop') || h.includes('water') || h.includes('pressure')) return ICONS.droplet;
  if (h.includes('head') || h.includes('shower') || h.includes('clean')) return ICONS.shower;
  return ICONS.drop;
}

function formatMrp(mrp, currency) {
  if (mrp === null || mrp === undefined || Number.isNaN(Number(mrp))) return '';
  const value = Number(mrp);
  const rounded = Number(value.toFixed(2));
  const text = rounded.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const prefix = currency === 'INR' ? '₹' : currency || '₹';
  return `${prefix} ${text}`;
}

export function buildPosterHtml(config, logoUrl) {
  const {
    productName,
    productRange,
    productCode,
    finish,
    mrp,
    mrpCurrency,
    inclusiveOfTaxes,
    features = [],
    specs = [],
    warranty = null,
    overview = '',
    customerCareNumber = '1800-120-332222',
  } = config || {};

  const mrpText = formatMrp(mrp, mrpCurrency);
  const year = new Date().getFullYear();

  const headerHtml = `
    <div class="poster-header">
      <div class="poster-header-left">
        <div class="poster-brand">Jaquar</div>
        <div class="poster-name">${productName || 'Jaquar Product'}</div>
        <div class="poster-range">${productRange ? `Range: ${productRange}` : ''}</div>
      </div>
      <div class="poster-header-right">
        <div class="poster-mrp-label">MRP</div>
        <div class="poster-mrp">${mrpText || '—'}</div>
        ${inclusiveOfTaxes ? '<div class="poster-tax">Inclusive of all taxes</div>' : ''}
      </div>
    </div>`;

  const logoTag = logoUrl
    ? `<img class="poster-logo" src="${logoUrl}" alt="Dealer logo" />`
    : `<div class="poster-logo poster-logo-placeholder">J</div>`;

  const highlightHtml = productCode || finish
    ? `
      <div class="poster-highlight">
        <div class="poster-highlight-item">
          <div class="poster-highlight-label">Product Code</div>
          <div class="poster-highlight-value">${productCode || '—'}</div>
        </div>
        <div class="poster-highlight-item">
          <div class="poster-highlight-label">Finish</div>
          <div class="poster-highlight-value">${finish || '—'}</div>
        </div>
      </div>`
    : '';

  const featureItems = (features || [])
    .filter((f) => f && f.heading)
    .map(
      (f) => `
          <div class="poster-feature">
            <div class="poster-feature-icon">${featureIcon(f.heading)}</div>
            <div class="poster-feature-body">
              <div class="poster-feature-heading">${f.heading}</div>
              <div class="poster-feature-desc">${f.description || ''}</div>
            </div>
          </div>`
    )
    .join('');

  const featuresHtml = featureItems
    ? `
      <div class="poster-section">
        <div class="poster-section-header">Product Features</div>
        <div class="poster-section-body">
          ${featureItems}
        </div>
      </div>`
    : '';

  const specsRows = (specs || [])
    .map(
      (s) => `
          <tr>
            <td class="spec-label">${s.label}</td>
            <td class="spec-value">${s.value ?? ''}</td>
          </tr>`
    )
    .join('');

  const specsHtml = specsRows
    ? `
      <div class="poster-section">
        <div class="poster-section-header">Technical Specifications</div>
        <table class="poster-specs">
          <tbody>${specsRows}</tbody>
        </table>
      </div>`
    : '';

  const warrantyHtml = warranty && warranty.durationText
    ? `
      <div class="poster-warranty">
        <div class="poster-warranty-title">Warranty</div>
        <div class="poster-warranty-duration">${warranty.durationText}</div>
        ${warranty.category ? `<div class="poster-warranty-category">${warranty.category}</div>` : ''}
      </div>`
    : '';

  const overviewHtml = overview
    ? `<div class="poster-section"><div class="poster-section-header">Product Overview</div><div class="poster-overview">${overview}</div></div>`
    : '';

  const content = `
    <div class="poster">
      <div class="poster-header">${headerHtml}</div>
      ${highlightHtml}
      ${featuresHtml}
      ${specsHtml}
      ${warrantyHtml}
      ${overviewHtml}
      <div class="poster-footer">
        <div class="poster-footer-label">Jaquar Product Assistance</div>
        <div class="poster-footer-number">${customerCareNumber}</div>
        <div class="poster-footer-year">© ${year} Jaquar &amp; Company Private Limited</div>
      </div>
    </div>
  `;

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 0; background: #ffffff; }
  .poster { width: 794px; min-height: 1123px; background: #ffffff; padding: 48px; position: relative; font-family: Arial, Helvetica, sans-serif; color: #000000; }
  .poster-header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #000000; padding-bottom: 18px; }
  .poster-brand { font-size: 12px; letter-spacing: 4px; text-transform: uppercase; color: ${JAQUAR_TEAL}; font-weight: 700; }
  .poster-name { font-size: 30px; font-weight: 700; margin-top: 4px; line-height: 1.2; }
  .poster-range { font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: #444444; margin-top: 6px; }
  .poster-header-right { text-align: right; }
  .poster-mrp-label { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #666666; }
  .poster-mrp { font-size: 28px; font-weight: 700; margin-top: 2px; }
  .poster-tax { font-size: 11px; color: #666666; margin-top: 2px; }
  .poster-logo { width: 92px; height: 92px; object-fit: contain; }
  .poster-logo-placeholder { width: 92px; height: 92px; border: 2px solid ${JAQUAR_TEAL}; color: ${JAQUAR_TEAL}; font-size: 44px; font-weight: 700; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
  .poster-highlight { background: #000000; color: #ffffff; border-radius: 10px; padding: 16px 20px; margin: 20px 0 4px; display: flex; gap: 48px; }
  .poster-highlight-item .poster-highlight-label { font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #bbbbbb; }
  .poster-highlight-item .poster-highlight-value { font-size: 17px; font-weight: 700; margin-top: 4px; }
  .poster-section { margin-top: 18px; }
  .poster-section-header { background: #000000; color: #ffffff; border-radius: 8px; padding: 10px 16px; font-size: 14px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; }
  .poster-section-body { border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px; padding: 16px; }
  .poster-feature { display: flex; gap: 14px; padding: 10px 0; border-bottom: 1px dashed #dddddd; }
  .poster-feature:last-child { border-bottom: none; }
  .poster-feature-icon { width: 44px; height: 44px; flex: 0 0 44px; display: flex; align-items: center; justify-content: center; }
  .poster-feature-heading { font-size: 15px; font-weight: 700; }
  .poster-feature-desc { font-size: 13px; color: #333333; margin-top: 3px; line-height: 1.45; }
  .poster-specs { width: 100%; border-collapse: collapse; }
  .poster-specs td { padding: 9px 6px; border-bottom: 1px solid #eeeeee; font-size: 13px; vertical-align: top; }
  .poster-specs tr:last-child td { border-bottom: none; }
  .spec-label { width: 45%; color: #555555; text-transform: uppercase; font-size: 11px; letter-spacing: 1px; }
  .spec-value { color: #000000; font-weight: 600; }
  .poster-warranty { background: #000000; color: #ffffff; border-radius: 10px; padding: 18px; text-align: center; margin-top: 18px; }
  .poster-warranty-title { font-size: 12px; letter-spacing: 3px; text-transform: uppercase; color: #cccccc; }
  .poster-warranty-duration { font-size: 34px; font-weight: 700; margin-top: 4px; }
  .poster-warranty-category { font-size: 13px; color: #dddddd; margin-top: 4px; }
  .poster-overview { font-size: 13px; line-height: 1.6; color: #222222; }
  .poster-footer { position: absolute; bottom: 40px; left: 48px; right: 48px; text-align: center; }
  .poster-footer-label { font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #666666; }
  .poster-footer-number { font-size: 22px; font-weight: 700; margin-top: 6px; }
  .poster-footer-year { font-size: 10px; color: #888888; margin-top: 6px; }
</style>
</head>
<body>
${content}
</body>
</html>`;

  return html;
}

export default { buildPosterHtml };
