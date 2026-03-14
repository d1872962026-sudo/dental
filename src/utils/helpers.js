/**
 * ============================================================
 * UTILITY HELPERS — src/utils/helpers.js
 * ============================================================
 * Pure functions reused across all modules.
 * No Firebase dependencies here — keep it clean.
 * ============================================================
 */

/**
 * Format a Firestore Timestamp or Date object to a readable string.
 * @param {object|Date|null} value - Firestore Timestamp or Date
 * @param {object} options - Intl.DateTimeFormat options
 * @returns {string}
 */
export function formatDate(value, options = {}) {
  if (!value) return '—';
  let date;
  if (value?.toDate) date = value.toDate();
  else if (value instanceof Date) date = value;
  else date = new Date(value);
  if (isNaN(date)) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    ...options
  });
}

/**
 * Format currency in USD.
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Get initials from a full name (max 2 chars).
 */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
}

/**
 * Calculate age from a date-of-birth string (YYYY-MM-DD).
 */
export function calcAge(dob) {
  if (!dob) return '—';
  const diff = Date.now() - new Date(dob).getTime();
  const age  = Math.floor(diff / 31_557_600_000); // ms in a year
  return age >= 0 ? age : '—';
}

/**
 * Return today as YYYY-MM-DD (local time).
 */
export function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Return a consistent avatar color based on a string.
 */
const AVATAR_COLORS = [
  ['#c8d8ee', '#163058'], ['#fad878', '#7a5500'],
  ['#ccf2ee', '#0a5e55'], ['#fed7d7', '#991b1b'],
  ['#feebc8', '#7b341e'], ['#e9d8fd', '#44337a'],
];
export function avatarColor(str = '') {
  const idx = [...str].reduce((acc, c) => acc + c.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

/**
 * Debounce a function call.
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Pluralize a word.
 */
export function plural(count, word, suffix = 's') {
  return `${count} ${count === 1 ? word : word + suffix}`;
}

/**
 * Safe number formatter (returns 0 if NaN/null).
 */
export function toNum(val) {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

/**
 * Generate a random hex color for chart use.
 */
export function chartColor(index) {
  const palette = [
    '#2c5890', '#e8a800', '#12a090', '#c48a00',
    '#163058', '#1dbfac', '#4a78b8', '#f5bf30',
  ];
  return palette[index % palette.length];
}

/**
 * Compress an image File via canvas.
 * @param {File} file
 * @param {number} maxWidth  - max pixel width
 * @param {number} quality   - JPEG quality 0–1
 * @returns {Promise<Blob>}
 */
export async function compressImage(file, maxWidth = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round(height * (maxWidth / width));
        width  = maxWidth;
      }
      const canvas = document.createElement('canvas');
      canvas.width  = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('Compression failed')),
        'image/jpeg',
        quality
      );
    };
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Read a File as base64 DataURL.
 */
export function fileToBase64(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload  = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
}

/**
 * Status badge HTML string.
 */
export function statusBadge(status = '') {
  const map = {
    confirmed:  ['badge-info',    '●', 'Confirmed'],
    scheduled:  ['badge-info',    '●', 'Scheduled'],
    completed:  ['badge-success', '●', 'Completed'],
    cancelled:  ['badge-danger',  '●', 'Cancelled'],
    pending:    ['badge-warning', '●', 'Pending'],
    paid:       ['badge-success', '●', 'Paid'],
    unpaid:     ['badge-danger',  '●', 'Unpaid'],
    partial:    ['badge-warning', '●', 'Partial'],
    active:     ['badge-success', '●', 'Active'],
    inactive:   ['badge-neutral', '●', 'Inactive'],
    healthy:    ['badge-success', '●', 'Healthy'],
    cavity:     ['badge-warning', '●', 'Cavity'],
    crown:      ['badge-info',    '●', 'Crown'],
    filling:    ['badge-gold',    '●', 'Filling'],
    root_canal: ['badge-danger',  '●', 'Root Canal'],
    extraction: ['badge-neutral', '●', 'Extracted'],
    implant:    ['badge-info',    '●', 'Implant'],
    missing:    ['badge-neutral', '●', 'Missing'],
  };
  const [cls, , label] = map[status.toLowerCase()] || ['badge-neutral', '●', capitalize(status)];
  return `<span class="badge ${cls}">${label}</span>`;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

/**
 * Generate a unique client-side ID (for UI purposes only).
 */
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
