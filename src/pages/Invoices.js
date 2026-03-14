/**
 * ============================================================
 * INVOICES PAGE — src/pages/Invoices.js
 * Phase 9: Complete financial management system
 * ============================================================
 */

import { getInvoices, createInvoice, addPayment } from '../services/invoiceService.js';
import { t, getLang } from '../utils/i18n.js';
import { createNotification } from '../services/notificationService.js';
import { getPatients }                             from '../services/patientService.js';
import { PROCEDURE_PRICES }                        from '../services/treatmentPlanService.js';
import { showToast }                               from '../utils/toast.js';
import { formatCurrency, formatDate, statusBadge } from '../utils/helpers.js';

let allInvoices = [];
let allPatients = [];
let lineItems   = [];

export async function render(container) {

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Invoices & Payments</h1>
          <p class="page-subtitle">Manage billing and track payments</p>
        </div>
        <button class="btn btn-accent" id="btn-new-invoice">+ Create Invoice</button>
      </div>

      <!-- Summary Cards -->
      <div class="stats-grid" id="invoice-stats" style="grid-template-columns:repeat(3,1fr);">
        ${skeleton()} ${skeleton()} ${skeleton()}
      </div>

      <!-- Filters -->
      <div class="filter-bar">
        <select class="form-control" id="invoice-status-filter" style="width:160px;">
          <option value="">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="partial">Partial</option>
          <option value="unpaid">Unpaid</option>
        </select>
        <span id="invoice-count" style="margin-left:auto;color:var(--text-muted);font-size:var(--size-sm);"></span>
      </div>

      <!-- Invoice Table -->
      <div id="invoices-content">
        <div class="loading-screen"><div class="spinner spinner-lg"></div></div>
      </div>
    </div>

    <!-- Create Invoice Modal -->
    <div class="modal-overlay" id="invoice-modal">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3 class="modal-title">Create Invoice</h3>
          <button class="modal-close" id="inv-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
            <div class="form-group">
              <label class="form-label">Patient *</label>
              <select id="inv-patient" class="form-control">
                <option value="">Select patient…</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Initial Payment ($)</label>
              <input type="number" id="inv-payment" class="form-control"
                min="0" step="10" placeholder="0" value="0" />
            </div>
          </div>

          <!-- Line Items -->
          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <div style="font-size:var(--size-sm);font-weight:700;">Treatments / Services</div>
              <button class="btn btn-sm btn-outline" id="add-line-btn">+ Add Item</button>
            </div>
            <div id="line-items-list">
              <div id="empty-line-msg" style="text-align:center;padding:16px;color:var(--text-muted);
                font-size:var(--size-sm);background:var(--slate-50);border-radius:var(--radius-lg);
                border:1px dashed var(--border);">
                Click "+ Add Item" to add treatments to this invoice
              </div>
            </div>
          </div>

          <!-- Totals -->
          <div style="background:var(--navy-50);border:1px solid var(--navy-100);
                      border-radius:var(--radius-lg);padding:16px;">
            <div style="display:flex;justify-content:space-between;
                        padding:6px 0;border-bottom:1px solid var(--navy-100);">
              <span style="color:var(--text-secondary);font-size:var(--size-sm);">Subtotal</span>
              <span style="font-weight:600;" id="inv-subtotal">$0</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:6px 0;
                        border-bottom:1px solid var(--navy-100);">
              <span style="color:var(--text-secondary);font-size:var(--size-sm);">Initial Payment</span>
              <span style="color:var(--teal-600);font-weight:600;" id="inv-paid-display">$0</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:10px 0 0;">
              <span style="font-weight:700;">Balance Due</span>
              <span style="font-family:var(--font-display);font-size:var(--size-xl);
                           font-weight:700;color:var(--navy-800);" id="inv-balance">$0</span>
            </div>
          </div>

          <div class="form-group" style="margin-top:16px;">
            <label class="form-label">Notes</label>
            <textarea id="inv-notes" class="form-control" rows="2"
              placeholder="Insurance info, due date, special instructions…"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="inv-cancel-btn">Cancel</button>
          <button class="btn btn-accent" id="inv-save-btn">Create Invoice</button>
        </div>
      </div>
    </div>

    <!-- Add Payment Modal -->
    <div class="modal-overlay" id="payment-modal">
      <div class="modal modal-sm">
        <div class="modal-header">
          <h3 class="modal-title">Record Payment</h3>
          <button class="modal-close" id="pay-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--text-secondary);margin-bottom:16px;font-size:var(--size-sm);">
            Recording payment for: <strong id="pay-patient-name"></strong>
          </p>
          <div class="form-group" style="margin-bottom:12px;">
            <label class="form-label">
              Remaining Balance:
              <strong id="pay-remaining" style="color:var(--rose-600);"></strong>
            </label>
          </div>
          <div class="form-group">
            <label class="form-label">Payment Amount ($) *</label>
            <input type="number" id="pay-amount" class="form-control"
              min="0" step="10" placeholder="Enter amount" />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="pay-cancel-btn">Cancel</button>
          <button class="btn btn-accent" id="pay-confirm-btn">Record Payment</button>
        </div>
      </div>
    </div>
  `;

  try {
    const [invResult, patResult] = await Promise.all([
      getInvoices(),
      getPatients(),
    ]);
    allInvoices = invResult;
    allPatients = patResult.patients || patResult;
  } catch { allInvoices = []; allPatients = []; }

  renderStats();
  renderInvoices(allInvoices);
  populatePatients();
  attachEvents();
}

function renderStats() {
  const total    = allInvoices.reduce((s, i) => s + (i.totalCost || 0), 0);
  const paid     = allInvoices.reduce((s, i) => s + (i.paidAmount || 0), 0);
  const unpaid   = allInvoices.reduce((s, i) => s + (i.remainingAmount || 0), 0);

  document.getElementById('invoice-stats').innerHTML = `
    ${statCard('💰', 'teal',  'Total Billed', formatCurrency(total))}
    ${statCard('✓',  'navy',  'Total Collected', formatCurrency(paid))}
    ${statCard('⚠',  'rose',  'Outstanding Balance', formatCurrency(unpaid))}
  `;
}

function renderInvoices(invoices) {
  const el    = document.getElementById('invoices-content');
  const count = document.getElementById('invoice-count');
  if (count) count.textContent = `${invoices.length} invoice${invoices.length !== 1 ? 's' : ''}`;

  if (!invoices.length) {
    el.innerHTML = `
      <div class="empty-state" style="background:var(--white);border:1px solid var(--border);
           border-radius:var(--radius-xl);">
        <div class="empty-state-icon">💰</div>
        <div class="empty-state-title">No invoices yet</div>
        <div class="empty-state-desc">Create your first invoice to start tracking revenue.</div>
      </div>`;
    return;
  }

  el.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead><tr>
          <th>Patient</th><th>Date</th><th>Treatments</th>
          <th>Total</th><th>Paid</th><th>Balance</th>
          <th>Status</th><th style="text-align:right;">Actions</th>
        </tr></thead>
        <tbody>
          ${invoices.map(inv => `
            <tr>
              <td>
                <div style="font-weight:600;cursor:pointer;color:var(--navy-700);"
                  onclick="window._navigate('patient-profile',{id:'${inv.patientId}'})">
                  ${inv.patientName || '—'}
                </div>
              </td>
              <td style="color:var(--text-muted);">${formatDate(inv.createdAt)}</td>
              <td style="color:var(--text-secondary);font-size:var(--size-xs);max-width:180px;">
                <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                  ${inv.treatments?.map(t=>t.name).join(', ') || '—'}
                </div>
              </td>
              <td style="font-weight:600;">${formatCurrency(inv.totalCost)}</td>
              <td style="color:var(--teal-700);font-weight:600;">
                ${formatCurrency(inv.paidAmount)}
              </td>
              <td style="color:${inv.remainingAmount > 0 ? 'var(--rose-600)' : 'var(--text-muted)'};
                         font-weight:${inv.remainingAmount > 0 ? 700 : 400};">
                ${formatCurrency(inv.remainingAmount)}
              </td>
              <td>${statusBadge(inv.status)}</td>
              <td>
                <div style="display:flex;justify-content:flex-end;gap:6px;">
                  ${inv.remainingAmount > 0 ? `
                    <button class="btn btn-xs btn-accent"
                      data-action="payment"
                      data-id="${inv.id}"
                      data-patient="${inv.patientName}"
                      data-remaining="${inv.remainingAmount}">
                      + Pay
                    </button>` : ''}
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  el.addEventListener('click', e => {
    const btn = e.target.closest('[data-action="payment"]');
    if (!btn) return;
    document.getElementById('pay-patient-name').textContent = btn.dataset.patient;
    document.getElementById('pay-remaining').textContent     = formatCurrency(btn.dataset.remaining);
    document.getElementById('pay-amount').value              = '';
    document.getElementById('pay-confirm-btn').dataset.id    = btn.dataset.id;
    document.getElementById('payment-modal').classList.add('open');
  });
}

function addLineItem() {
  const id = Date.now();
  lineItems.push({ id, name: '', cost: 0 });

  const listEl = document.getElementById('line-items-list');
  const emptyMsg = document.getElementById('empty-line-msg');
  if (emptyMsg) emptyMsg.remove();

  const row = document.createElement('div');
  row.id = `line-${id}`;
  row.style.cssText = `
    display:grid;grid-template-columns:1fr 100px 32px;gap:8px;align-items:end;
    padding:8px;background:var(--slate-50);border-radius:var(--radius-md);
    border:1px solid var(--border);margin-bottom:8px;`;

  row.innerHTML = `
    <div class="form-group" style="margin:0;">
      <label class="form-label">Service / Treatment</label>
      <select class="form-control line-name" data-id="${id}">
        <option value="">Select…</option>
        ${Object.keys(PROCEDURE_PRICES).map(p =>
          `<option value="${p}" data-price="${PROCEDURE_PRICES[p]}">${p}</option>`
        ).join('')}
      </select>
    </div>
    <div class="form-group" style="margin:0;">
      <label class="form-label">Cost ($)</label>
      <input type="number" class="form-control line-cost" data-id="${id}"
        min="0" step="5" placeholder="0" style="padding:8px 10px;" />
    </div>
    <button type="button" data-remove="${id}" style="
      width:32px;height:36px;background:var(--rose-100);color:var(--rose-600);
      border:none;border-radius:var(--radius-md);cursor:pointer;
      font-size:16px;margin-top:22px;flex-shrink:0;">×</button>
  `;

  listEl.appendChild(row);

  row.querySelector('.line-name').addEventListener('change', e => {
    const price = e.target.options[e.target.selectedIndex]?.dataset.price || 0;
    row.querySelector('.line-cost').value = price;
    syncLine(id); updateInvTotals();
  });

  row.querySelector('.line-cost').addEventListener('input', () => { syncLine(id); updateInvTotals(); });

  row.querySelector(`[data-remove="${id}"]`).addEventListener('click', () => {
    lineItems = lineItems.filter(l => l.id !== id);
    row.remove();
    updateInvTotals();
  });
}

function syncLine(id) {
  const line = lineItems.find(l => l.id === id);
  if (!line) return;
  line.name = document.querySelector(`.line-name[data-id="${id}"]`)?.value || '';
  line.cost = parseFloat(document.querySelector(`.line-cost[data-id="${id}"]`)?.value) || 0;
}

function updateInvTotals() {
  const subtotal = lineItems.reduce((s, l) => s + (l.cost || 0), 0);
  const payment  = parseFloat(document.getElementById('inv-payment')?.value) || 0;
  const balance  = Math.max(0, subtotal - payment);

  const s = document.getElementById('inv-subtotal');
  const p = document.getElementById('inv-paid-display');
  const b = document.getElementById('inv-balance');
  if (s) s.textContent = formatCurrency(subtotal);
  if (p) p.textContent = formatCurrency(payment);
  if (b) b.textContent = formatCurrency(balance);
}

function populatePatients() {
  const sel = document.getElementById('inv-patient');
  if (!sel) return;
  sel.innerHTML = `<option value="">Select patient…</option>` +
    allPatients.map(p => `<option value="${p.id}" data-name="${p.name}">${p.name}</option>`).join('');
}

function attachEvents() {
  const modal    = document.getElementById('invoice-modal');
  const payModal = document.getElementById('payment-modal');

  document.getElementById('btn-new-invoice').addEventListener('click', () => {
    lineItems = [];
    document.getElementById('line-items-list').innerHTML = `
      <div id="empty-line-msg" style="text-align:center;padding:16px;color:var(--text-muted);
        font-size:var(--size-sm);background:var(--slate-50);border-radius:var(--radius-lg);
        border:1px dashed var(--border);">
        Click "+ Add Item" to add treatments to this invoice
      </div>`;
    document.getElementById('inv-payment').value = '0';
    updateInvTotals();
    modal.classList.add('open');
  });

  ['inv-modal-close','inv-cancel-btn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => modal.classList.remove('open'));
  });
  ['pay-modal-close','pay-cancel-btn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => payModal.classList.remove('open'));
  });

  document.getElementById('add-line-btn').addEventListener('click', addLineItem);
  document.getElementById('inv-payment').addEventListener('input', updateInvTotals);

  document.getElementById('invoice-status-filter').addEventListener('change', e => {
    const status = e.target.value;
    renderInvoices(status ? allInvoices.filter(i => i.status === status) : allInvoices);
  });

  document.getElementById('inv-save-btn').addEventListener('click', async () => {
    const patientEl   = document.getElementById('inv-patient');
    const patientId   = patientEl.value;
    const patientName = patientEl.options[patientEl.selectedIndex]?.dataset.name || '';

    if (!patientId) { showToast('Please select a patient.', 'warning'); return; }

    lineItems.forEach(l => syncLine(l.id));
    const valid = lineItems.filter(l => l.name);
    if (!valid.length) { showToast('Add at least one treatment.', 'warning'); return; }

    try {
      await createInvoice({
        patientId, patientName,
        treatments: valid,
        paidAmount: parseFloat(document.getElementById('inv-payment').value) || 0,
        notes:      document.getElementById('inv-notes').value.trim(),
      });
      showToast(getLang()==='ar' ? 'تم إنشاء الفاتورة' : 'Invoice created.', 'success');
      // 🔔 Auto notification
      createNotification({
        type: 'invoice',
        title: getLang()==='ar' ? 'فاتورة جديدة' : 'New Invoice Created',
        message: getLang()==='ar'
          ? `تم إنشاء فاتورة للمريض ${patientName}`
          : `Invoice created for ${patientName}`,
        link: 'invoices',
      }).catch(() => {});
      modal.classList.remove('open');
      allInvoices = await getInvoices();
      renderStats();
      renderInvoices(allInvoices);
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  });

  document.getElementById('pay-confirm-btn').addEventListener('click', async () => {
    const invoiceId = document.getElementById('pay-confirm-btn').dataset.id;
    const amount    = parseFloat(document.getElementById('pay-amount').value);
    if (!amount || amount <= 0) { showToast('Enter a valid amount.', 'warning'); return; }

    try {
      await addPayment(invoiceId, amount);
      const isAr = getLang() === 'ar';
      showToast(isAr ? `تم تسجيل دفعة ${formatCurrency(amount)}` : `Payment of ${formatCurrency(amount)} recorded.`, 'success');
      // 🔔 Auto notification
      const inv = allInvoices.find(i => i.id === invoiceId);
      createNotification({
        type: 'invoice',
        title: isAr ? 'دفعة جديدة' : 'Payment Recorded',
        message: isAr
          ? `تم استلام ${formatCurrency(amount)} من ${inv?.patientName || ''}`
          : `Payment of ${formatCurrency(amount)} received from ${inv?.patientName || ''}`,
        link: 'invoices',
      }).catch(() => {});
      payModal.classList.remove('open');
      allInvoices = await getInvoices();
      renderStats();
      renderInvoices(allInvoices);
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    }
  });
}

function statCard(icon, theme, label, value) {
  return `
    <div class="stat-card">
      <div class="stat-icon-wrap ${theme}">${icon}</div>
      <div class="stat-info">
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
      </div>
    </div>`;
}

function skeleton() {
  return `<div class="stat-card" style="pointer-events:none;">
    <div class="stat-icon-wrap" style="background:var(--slate-100);"></div>
    <div style="flex:1;">
      <div class="skeleton" style="height:12px;width:80px;margin-bottom:10px;"></div>
      <div class="skeleton" style="height:28px;width:100px;"></div>
    </div>
  </div>`;
}