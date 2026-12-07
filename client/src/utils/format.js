export function formatINR(value, { maximumFractionDigits = 0 } = {}) {
  if (value === null || value === undefined || value === '') return '—';
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return `₹${number.toLocaleString('en-IN', { maximumFractionDigits })}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const STATUS_LABELS = {
  verified: 'Verified',
  partially_verified: 'Partially verified',
  unverified: 'Unverified',
  draft: 'Draft',
  not_found: 'No official page',
  conflict: 'Conflict',
  unavailable: 'Not published',
  needs_review: 'Needs review',
  official: 'Official',
  manual: 'Manual',
};

const STATUS_VARIANTS = {
  verified: 'success',
  partially_verified: 'warning',
  unverified: 'secondary',
  draft: 'light',
  not_found: 'danger',
  conflict: 'danger',
  unavailable: 'secondary',
  needs_review: 'warning',
  official: 'success',
  manual: 'info',
};

export function statusLabel(status) {
  return STATUS_LABELS[status] || String(status || '—');
}

export function statusVariant(status) {
  return STATUS_VARIANTS[status] || 'secondary';
}

const FIELD_LABELS = {
  productCode: 'Product code',
  name: 'Product name',
  range: 'Range',
  finish: 'Finish',
  description: 'Description',
  mrp: 'MRP',
  dimensions: 'Dimensions',
  compatibility: 'Compatibility',
  material: 'Material',
  warranty: 'Warranty',
  workingPressure: 'Working pressure',
  waterTemperature: 'Water temperature',
  flowType: 'Flow type',
  flowRate: 'Flow rate',
  specialTechnology: 'Special technology',
};

const FIELD_VARIANTS = {
  verified: 'success',
  conflict: 'danger',
  unavailable: 'secondary',
  unverified: 'warning',
};

export function fieldLabel(field) {
  return FIELD_LABELS[field] || String(field || '').replace(/([A-Z])/g, ' $1');
}

export function fieldStatusLabel(status) {
  if (status === 'verified') return 'Verified';
  if (status === 'conflict') return 'Conflict';
  if (status === 'unavailable') return 'Not published';
  if (status === 'unverified') return 'Unverified';
  return status || '—';
}

export function fieldStatusVariant(status) {
  return FIELD_VARIANTS[status] || 'secondary';
}

export function isVerifiedStatus(status) {
  return status === 'verified' || status === 'official';
}

export function downloadFile(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || '';
  document.body.appendChild(a);
  a.click();
  a.remove();
}