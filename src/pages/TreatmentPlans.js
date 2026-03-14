/**
 * ============================================================
 * TREATMENT PLANS PAGE — src/pages/TreatmentPlans.js
 * Phase 7: Treatment plan builder with cost calculation
 * ============================================================
 */

import { getPatients }                        from '../services/patientService.js';
import { t, getLang } from '../utils/i18n.js';
import { createTreatmentPlan,
         deleteTreatmentPlan, updateTreatmentPlan,
         PROCEDURE_PRICES }                   from '../services/treatmentPlanService.js';
import { db }                                 from '../firebase/firebase.js';
import { collection, getDocs, query,
         orderBy }                            from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { showToast }                          from '../utils/toast.js';
import { formatCurrency, formatDate,
         statusBadge }                        from '../utils/helpers.js';

let allPlans    = [];
let allPatients = [];
let procedures  = [];  // dynamic list of procedures for the current plan form

export async function render(container) {
  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Treatment Plans</h1>
          <p class="page-subtitle">Create and manage multi-step treatment plans</p>
        </div>
        <button class="btn btn-accent" id="btn-new-plan">+ New Plan</button>
      </div>

      <div id="plans-content">
        <div class="loading-screen"><div class="spinner spinner-lg"></div></div>
      </div>
    </div>

    <!-- Plan Builder Modal -->
    <div class="modal-overlay" id="plan-modal">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3 class="modal-title">Create Treatment Plan</h3>
          <button class="modal-close" id="plan-modal-close">✕</button>
        </div>
        <div class="modal-body">

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:20px;">
            <div class="form-group">
              <label class="form-label">Patient *</label>
              <select id="plan-patient" class="form-control">
                <option value="">Select patient…</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Doctor *</label>
              <input type="text" id="plan-doctor" class="form-control" placeholder="Dr. Smith" />
            </div>
            <div class="form-group col-span-2">
              <label class="form-label">Plan Title</label>
              <input type="text" id="plan-title" class="form-control"
                value="Treatment Plan" placeholder="e.g. Phase 1 — Restorations" />
            </div>
          </div>

          <!-- Procedure List -->
          <div style="margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;
                        margin-bottom:12px;">
              <div style="font-size:var(--size-sm);font-weight:700;">Procedures</div>
              <button class="btn btn-sm btn-outline" id="add-procedure-btn">
                + Add Procedure
              </button>
            </div>

            <div id="procedures-list" style="display:flex;flex-direction:column;gap:8px;">
              <div style="text-align:center;padding:20px;color:var(--text-muted);
                          font-size:var(--size-sm);background:var(--slate-50);
                          border-radius:var(--radius-lg);border:1px dashed var(--border);">
                Click "+ Add Procedure" to start building the plan
              </div>
            </div>
          </div>

          <!-- Total -->
          <div style="
            background:var(--navy-50);border:1px solid var(--navy-100);
            border-radius:var(--radius-lg);padding:16px;
            display:flex;justify-content:space-between;align-items:center;">
            <div style="font-weight:600;color:var(--navy-700);">Total Estimated Cost</div>
            <div style="font-family:var(--font-display);font-size:var(--size-2xl);
                        font-weight:700;color:var(--navy-800);" id="plan-total">
              $0
            </div>
          </div>

          <div class="form-group" style="margin-top:16px;">
            <label class="form-label">Notes</label>
            <textarea id="plan-notes" class="form-control" rows="2"
              placeholder="Insurance notes, phasing, patient preferences…"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="plan-cancel-btn">Cancel</button>
          <button class="btn btn-accent" id="plan-save-btn">Save Treatment Plan</button>
        </div>
      </div>
    </div>
  `;

  try {
    const [plansSnap, patientsResult] = await Promise.all([
      getDocs(query(collection(db, 'treatmentPlans'), orderBy('createdAt', 'desc'))),
      getPatients(),
    ]);
    allPlans    = plansSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    allPatients = patientsResult.patients || patientsResult;
  } catch (err) {
    allPlans = []; allPatients = [];
  }

  renderPlans();
  populatePatients();
  attachEvents();
}

function renderPlans() {
  const el = document.getElementById('plans-content');
  if (!allPlans.length) {
    el.innerHTML = `
      <div class="empty-state" style="background:var(--white);border:1px solid var(--border);
           border-radius:var(--radius-xl);">
        <div class="empty-state-icon">📋</div>
        <div class="empty-state-title">No treatment plans yet</div>
        <div class="empty-state-desc">Create treatment plans to help patients understand their care options.</div>
        <button class="btn btn-accent" onclick="document.getElementById('btn-new-plan').click()">
          Create First Plan
        </button>
      </div>`;
    return;
  }

  el.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${allPlans.map(plan => `
        <div class="card">
          <div class="card-header">
            <div>
              <div style="display:flex;align-items:center;gap:10px;">
                <div class="card-title">${plan.title || 'Treatment Plan'}</div>
                ${statusBadge(plan.status)}
              </div>
              <div style="font-size:var(--size-sm);color:var(--text-secondary);margin-top:4px;">
                👤 <strong style="cursor:pointer;color:var(--navy-700);"
                  onclick="window._navigate('patient-profile',{id:'${plan.patientId}'})">
                  ${plan.patientName || '—'}
                </strong>
                &nbsp;·&nbsp; 🩺 Dr. ${plan.doctor || '—'}
                &nbsp;·&nbsp; 📅 ${formatDate(plan.createdAt)}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:16px;">
              <div style="text-align:right;">
                <div style="font-size:var(--size-xs);color:var(--text-muted);">Total Cost</div>
                <div style="font-family:var(--font-display);font-size:var(--size-xl);
                            font-weight:700;color:var(--text-primary);">
                  ${formatCurrency(plan.totalCost)}
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;">
                <button class="btn btn-xs btn-danger" data-action="delete" data-id="${plan.id}">
                  Delete
                </button>
              </div>
            </div>
          </div>

          <div class="card-body">
            ${plan.procedures?.length ? `
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:var(--slate-50);">
                    <th style="padding:8px 12px;font-size:var(--size-xs);font-weight:700;
                               text-align:left;color:var(--text-secondary);text-transform:uppercase;">
                      Procedure
                    </th>
                    <th style="padding:8px 12px;font-size:var(--size-xs);font-weight:700;
                               text-align:left;color:var(--text-secondary);text-transform:uppercase;">
                      Tooth
                    </th>
                    <th style="padding:8px 12px;font-size:var(--size-xs);font-weight:700;
                               text-align:left;color:var(--text-secondary);text-transform:uppercase;">
                      Notes
                    </th>
                    <th style="padding:8px 12px;font-size:var(--size-xs);font-weight:700;
                               text-align:right;color:var(--text-secondary);text-transform:uppercase;">
                      Cost
                    </th>
                  </tr>
                </thead>
                <tbody>
                  ${plan.procedures.map((proc, i) => `
                    <tr style="border-top:1px solid var(--slate-100);">
                      <td style="padding:10px 12px;font-size:var(--size-sm);">
                        ${i + 1}. ${proc.name}
                      </td>
                      <td style="padding:10px 12px;font-size:var(--size-sm);color:var(--text-muted);">
                        ${proc.toothNumber ? `Tooth #${proc.toothNumber}` : '—'}
                      </td>
                      <td style="padding:10px 12px;font-size:var(--size-sm);color:var(--text-muted);">
                        ${proc.notes || '—'}
                      </td>
                      <td style="padding:10px 12px;font-size:var(--size-sm);
                                 font-weight:600;text-align:right;">
                        ${formatCurrency(proc.cost)}
                      </td>
                    </tr>`).join('')}
                </tbody>
                <tfoot>
                  <tr style="border-top:2px solid var(--border);background:var(--slate-50);">
                    <td colspan="3" style="padding:10px 12px;font-weight:700;
                                           font-size:var(--size-sm);">
                      Total
                    </td>
                    <td style="padding:10px 12px;font-family:var(--font-display);
                               font-size:var(--size-lg);font-weight:700;text-align:right;
                               color:var(--navy-700);">
                      ${formatCurrency(plan.totalCost)}
                    </td>
                  </tr>
                </tfoot>
              </table>` : `
              <p style="color:var(--text-muted);font-size:var(--size-sm);">
                No procedures listed.
              </p>`}
            ${plan.notes ? `
              <div style="margin-top:12px;padding:12px;background:var(--amber-100);
                          border-radius:var(--radius-md);font-size:var(--size-sm);">
                📝 ${plan.notes}
              </div>` : ''}
          </div>
        </div>`).join('')}
    </div>`;

  // Delete delegation
  document.getElementById('plans-content').addEventListener('click', async e => {
    const btn = e.target.closest('[data-action="delete"]');
    if (!btn) return;
    if (!confirm('Delete this treatment plan?')) return;
    try {
      await deleteTreatmentPlan(btn.dataset.id);
      allPlans = allPlans.filter(p => p.id !== btn.dataset.id);
      showToast('Plan deleted.', 'success');
      renderPlans();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

function populatePatients() {
  const sel = document.getElementById('plan-patient');
  if (!sel) return;
  sel.innerHTML = `<option value="">Select patient…</option>` +
    allPatients.map(p => `<option value="${p.id}" data-name="${p.name}">${p.name}</option>`).join('');
}

function addProcedureRow() {
  const id = Date.now();
  procedures.push({ id, name: '', cost: 0, toothNumber: '', notes: '' });

  const el = document.getElementById('procedures-list');
  const isEmpty = el.querySelector('[style*="dashed"]');
  if (isEmpty) el.innerHTML = '';

  const row = document.createElement('div');
  row.id = `proc-row-${id}`;
  row.style.cssText = `
    display:grid;grid-template-columns:1fr 80px 80px 1fr 32px;
    gap:8px;align-items:end;
    padding:10px;background:var(--slate-50);
    border-radius:var(--radius-md);border:1px solid var(--border);`;

  row.innerHTML = `
    <div class="form-group" style="margin:0;">
      <label class="form-label">Procedure</label>
      <select class="form-control proc-name" data-id="${id}">
        <option value="">Select…</option>
        ${Object.keys(PROCEDURE_PRICES).map(p =>
          `<option value="${p}" data-price="${PROCEDURE_PRICES[p]}">${p}</option>`
        ).join('')}
      </select>
    </div>
    <div class="form-group" style="margin:0;">
      <label class="form-label">Tooth #</label>
      <input type="number" class="form-control proc-tooth" data-id="${id}"
        min="1" max="32" placeholder="—" style="padding:8px 10px;" />
    </div>
    <div class="form-group" style="margin:0;">
      <label class="form-label">Cost ($)</label>
      <input type="number" class="form-control proc-cost" data-id="${id}"
        min="0" step="10" placeholder="0" style="padding:8px 10px;" />
    </div>
    <div class="form-group" style="margin:0;">
      <label class="form-label">Notes</label>
      <input type="text" class="form-control proc-notes" data-id="${id}"
        placeholder="Optional" />
    </div>
    <button type="button" style="
      width:32px;height:36px;background:var(--rose-100);color:var(--rose-600);
      border:none;border-radius:var(--radius-md);cursor:pointer;
      display:flex;align-items:center;justify-content:center;font-size:16px;
      margin-top:22px;flex-shrink:0;" data-remove="${id}">×</button>
  `;

  el.appendChild(row);

  // Auto-fill cost when procedure selected
  row.querySelector('.proc-name').addEventListener('change', e => {
    const price = e.target.options[e.target.selectedIndex]?.dataset.price || 0;
    row.querySelector('.proc-cost').value = price;
    updateProcedure(id);
    updateTotal();
  });

  row.querySelector('.proc-cost').addEventListener('input', () => { updateProcedure(id); updateTotal(); });
  row.querySelector('.proc-tooth').addEventListener('input', () => updateProcedure(id));
  row.querySelector('.proc-notes').addEventListener('input', () => updateProcedure(id));

  row.querySelector(`[data-remove="${id}"]`).addEventListener('click', () => {
    procedures = procedures.filter(p => p.id !== id);
    row.remove();
    updateTotal();
    if (!procedures.length) {
      el.innerHTML = `<div style="text-align:center;padding:20px;color:var(--text-muted);
        font-size:var(--size-sm);background:var(--slate-50);border-radius:var(--radius-lg);
        border:1px dashed var(--border);">Click "+ Add Procedure" to start building the plan</div>`;
    }
  });
}

function updateProcedure(id) {
  const proc = procedures.find(p => p.id === id);
  if (!proc) return;
  proc.name        = document.querySelector(`.proc-name[data-id="${id}"]`)?.value || '';
  proc.cost        = parseFloat(document.querySelector(`.proc-cost[data-id="${id}"]`)?.value) || 0;
  proc.toothNumber = document.querySelector(`.proc-tooth[data-id="${id}"]`)?.value || '';
  proc.notes       = document.querySelector(`.proc-notes[data-id="${id}"]`)?.value || '';
}

function updateTotal() {
  const total = procedures.reduce((sum, p) => sum + (p.cost || 0), 0);
  const el    = document.getElementById('plan-total');
  if (el) el.textContent = formatCurrency(total);
}

function attachEvents() {
  const modal = document.getElementById('plan-modal');

  document.getElementById('btn-new-plan').addEventListener('click', () => {
    procedures = [];
    document.getElementById('procedures-list').innerHTML = `
      <div style="text-align:center;padding:20px;color:var(--text-muted);
        font-size:var(--size-sm);background:var(--slate-50);border-radius:var(--radius-lg);
        border:1px dashed var(--border);">Click "+ Add Procedure" to start building the plan</div>`;
    document.getElementById('plan-total').textContent = '$0';
    modal.classList.add('open');
  });

  ['plan-modal-close', 'plan-cancel-btn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => modal.classList.remove('open'));
  });

  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

  document.getElementById('add-procedure-btn').addEventListener('click', addProcedureRow);

  document.getElementById('plan-save-btn').addEventListener('click', async () => {
    const patientEl = document.getElementById('plan-patient');
    const patientId = patientEl.value;
    const patientName = patientEl.options[patientEl.selectedIndex]?.dataset.name || '';
    const doctor    = document.getElementById('plan-doctor').value.trim();

    if (!patientId) { showToast('Please select a patient.', 'warning'); return; }
    if (!doctor)    { showToast('Please enter the doctor name.', 'warning'); return; }
    if (!procedures.length) { showToast('Add at least one procedure.', 'warning'); return; }

    // Sync procedure data from DOM
    procedures.forEach(p => updateProcedure(p.id));
    const validProcs = procedures.filter(p => p.name);
    if (!validProcs.length) { showToast('Select a procedure name for each item.', 'warning'); return; }

    try {
      const id = await createTreatmentPlan({
        patientId, patientName, doctor,
        title:      document.getElementById('plan-title').value.trim(),
        procedures: validProcs,
        notes:      document.getElementById('plan-notes').value.trim(),
      });
      showToast('Treatment plan created.', 'success');
      modal.classList.remove('open');

      // Reload plans
      const snap = await getDocs(query(collection(db, 'treatmentPlans'), orderBy('createdAt', 'desc')));
      allPlans   = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderPlans();
    } catch (err) {
      showToast('Error creating plan: ' + err.message, 'error');
    }
  });
}
