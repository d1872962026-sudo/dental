/**
 * ============================================================
 * TOAST NOTIFICATIONS — src/utils/toast.js
 * ============================================================
 * Usage:
 *   import { showToast } from '../utils/toast.js';
 *   showToast('Patient saved!', 'success');
 *   showToast('Error saving', 'error', 'Check your connection');
 * ============================================================
 */

const ICONS = {
  success: '✓',
  error:   '✕',
  warning: '⚠',
  info:    'ℹ',
};

const TITLES = {
  success: 'Success',
  error:   'Error',
  warning: 'Warning',
  info:    'Info',
};

/**
 * Display a toast notification.
 * @param {string} message   - Main message text
 * @param {'success'|'error'|'warning'|'info'} type
 * @param {string} [detail]  - Optional secondary text
 * @param {number} [duration] - Auto-dismiss ms (0 = no auto-dismiss)
 */
export function showToast(message, type = 'info', detail = '', duration = 4000) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  toast.innerHTML = `
    <div class="toast-icon">${ICONS[type] || 'ℹ'}</div>
    <div class="toast-content">
      <div class="toast-title">${message}</div>
      ${detail ? `<div class="toast-message">${detail}</div>` : ''}
    </div>
    <button class="toast-dismiss" aria-label="Dismiss">×</button>
  `;

  container.appendChild(toast);

  const dismiss = () => {
    toast.classList.add('leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };

  toast.querySelector('.toast-dismiss').addEventListener('click', dismiss);

  if (duration > 0) {
    setTimeout(dismiss, duration);
  }

  return dismiss; // caller can programmatically dismiss
}

/** Shorthand variants */
export const toastSuccess = (msg, detail) => showToast(msg, 'success', detail);
export const toastError   = (msg, detail) => showToast(msg, 'error',   detail);
export const toastWarning = (msg, detail) => showToast(msg, 'warning', detail);
export const toastInfo    = (msg, detail) => showToast(msg, 'info',    detail);
