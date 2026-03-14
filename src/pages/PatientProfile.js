/**
 * ============================================================
 * PATIENT PROFILE PAGE — src/pages/PatientProfile.js
 * Phase 5: Full patient profile with tabs
 * ============================================================
 */

import { getPatient }                from '../services/patientService.js';
import { t, getLang } from '../utils/i18n.js';
import { getAppointments }           from '../services/appointmentService.js';
import { getInvoices }               from '../services/invoiceService.js';
import { getPatientTreatmentPlans }  from '../services/treatmentPlanService.js';
import { getPatientXRays }           from '../services/xrayService.js';
import { formatDate, formatCurrency,
         calcAge, getInitials,
         avatarColor, statusBadge }  from '../utils/helpers.js';

export async function render(container, params = {}) {
  const patientId = params.id;

  if (!patientId) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">👤</div>
        <div class="empty-state-title">No patient selected</div>
        <div class="empty-state-desc">Please select a patient from the patients list.</div>
        <button class="btn btn-primary" onclick="window._navigate('patients')">Go to Patients</button>
      </div>`;
    return;
  }

  // Show loading
  container.innerHTML = `
    <div class="loading-screen" style="min-height:400px;">
      <div class="spinner spinner-lg"></div>
      <span class="loading-text">Loading patient profile…</span>
    </div>`;

  try {
    const patient = await getPatient(patientId);
    renderProfile(container, patient);
  } catch (err) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <div class="empty-state-title">Patient not found</div>
        <div class="empty-state-desc">${err.message}</div>
        <button class="btn btn-primary" onclick="window._navigate('patients')">Back to Patients</button>
      </div>`;
  }
}

function renderProfile(container, patient) {
  const init     = getInitials(patient.name);
  const [bg, fg] = avatarColor(patient.name || '');
  const age      = calcAge(patient.dob);

  container.innerHTML = `
    <div>
      <!-- Back Button -->
      <div style="margin-bottom:20px;">
        <button class="btn btn-ghost btn-sm" onclick="window._navigate('patients')"
          style="gap:6px;padding:6px 10px;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
          All Patients
        </button>
      </div>

      <!-- Profile Header Card -->
      <div class="card" style="margin-bottom:24px;">
        <div style="
          background:linear-gradient(135deg,var(--navy-800),var(--navy-900));
          padding:32px 32px 0;
          border-radius:var(--radius-xl) var(--radius-xl) 0 0;">

          <div style="display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap;">
            <!-- Avatar -->
            <div style="
              width:80px;height:80px;border-radius:50%;
              background:${bg};color:${fg};
              display:flex;align-items:center;justify-content:center;
              font-size:28px;font-weight:700;
              border:3px solid rgba(255,255,255,0.15);
              flex-shrink:0;
              margin-bottom:-24px;">
              ${init}
            </div>

            <!-- Name & quick info -->
            <div style="flex:1;padding-bottom:24px;">
              <h2 style="
                font-family:var(--font-display);font-size:var(--size-2xl);
                font-weight:700;color:var(--white);letter-spacing:-0.02em;
                margin-bottom:6px;">
                ${patient.name}
              </h2>
              <div style="display:flex;flex-wrap:wrap;gap:16px;">
                ${patient.phone  ? infoChip('📞', patient.phone)  : ''}
                ${patient.email  ? infoChip('✉️', patient.email)  : ''}
                ${age !== '—'   ? infoChip('🎂', `${age} years old`) : ''}
                ${patient.gender ? infoChip('👤', patient.gender, true) : ''}
              </div>
            </div>

            <!-- Action buttons -->
            <div style="display:flex;gap:10px;padding-bottom:24px;flex-wrap:wrap;">
              <button class="btn btn-accent btn-sm"
                onclick="window._navigate('dental-chart',{id:'${patient.id}'})">
                🦷 Dental Chart
              </button>
              <button class="btn btn-outline btn-sm"
                style="border-color:rgba(255,255,255,0.2);color:var(--white);"
                onclick="window._navigate('appointments')">
                📅 New Appointment
              </button>
              <button class="btn btn-outline btn-sm"
                style="border-color:rgba(255,255,255,0.2);color:var(--white);"
                onclick="window._navigate('invoices')">
                💰 Create Invoice
              </button>
            </div>
          </div>
        </div>

        <!-- Quick Stats Bar -->
        <div style="
          display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));
          border-top:1px solid var(--border);
          padding:0 32px;">
          ${quickStat('Blood Type', patient.bloodType || '—')}
          ${quickStat('Allergies', patient.allergies  || 'None known')}
          ${quickStat('Emergency', patient.emergencyContact || '—')}
          ${quickStat('Address', patient.address || '—')}
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs" id="profile-tabs">
        <button class="tab-btn active" data-tab="overview">Overview</button>
        <button class="tab-btn" data-tab="appointments">Appointments</button>
        <button class="tab-btn" data-tab="invoices">Invoices</button>
        <button class="tab-btn" data-tab="xrays">X-Rays</button>
        <button class="tab-btn" data-tab="treatments">Treatment Plans</button>
      </div>

      <!-- Tab Content -->
      <div id="tab-content">
        <div class="loading-screen">
          <div class="spinner"></div>
        </div>
      </div>

    </div>
  `;

  // Tab switching
  document.getElementById('profile-tabs').addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn[data-tab]');
    if (!btn) return;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadTab(btn.dataset.tab, patient);
  });

  // Load default tab
  loadTab('overview', patient);
}

async function loadTab(tab, patient) {
  const el = document.getElementById('tab-content');
  el.innerHTML = `<div class="loading-screen"><div class="spinner"></div></div>`;

  try {
    switch (tab) {
      case 'overview':     await renderOverview(el, patient);     break;
      case 'appointments': await renderAppointments(el, patient); break;
      case 'invoices':     await renderInvoices(el, patient);     break;
      case 'xrays':        await renderXRays(el, patient);        break;
      case 'treatments':   await renderTreatments(el, patient);   break;
    }
  } catch (err) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <div class="empty-state-title">Load failed</div>
      <div class="empty-state-desc">${err.message}</div>
    </div>`;
  }
}

async function renderOverview(el, patient) {
  el.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">

      <!-- Medical Notes -->
      <div class="card">
        <div class="card-header"><span class="card-title">Medical Notes</span></div>
        <div class="card-body">
          ${patient.notes
            ? `<p style="color:var(--text-secondary);line-height:1.7;white-space:pre-wrap;">${patient.notes}</p>`
            : `<p style="color:var(--text-muted);">No medical notes recorded.</p>`}
        </div>
      </div>

      <!-- Patient Details -->
      <div class="card">
        <div class="card-header"><span class="card-title">Patient Details</span></div>
        <div class="card-body">
          ${detailRow('Full Name',  patient.name    || '—')}
          ${detailRow('Date of Birth', patient.dob ? formatDate(patient.dob) + ` (Age ${calcAge(patient.dob)})` : '—')}
          ${detailRow('Gender',     patient.gender  || '—', true)}
          ${detailRow('Blood Type', patient.bloodType || '—')}
          ${detailRow('Phone',      patient.phone   || '—')}
          ${detailRow('Email',      patient.email   || '—')}
          ${detailRow('Address',    patient.address || '—')}
          ${detailRow('Emergency Contact', patient.emergencyContact || '—')}
          ${detailRow('Allergies',  patient.allergies || 'None known')}
          ${detailRow('Registered', formatDate(patient.createdAt))}
        </div>
      </div>
    </div>
  `;
}

async function renderAppointments(el, patient) {
  const appts = await getAppointments({ patientId: patient.id });
  if (!appts.length) {
    el.innerHTML = emptyState('📅', 'No appointments', 'No appointments have been scheduled for this patient yet.');
    return;
  }
  el.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead><tr>
          <th>Date</th><th>Time</th><th>Doctor</th><th>Type</th>
          <th>Duration</th><th>Status</th>
        </tr></thead>
        <tbody>
          ${appts.map(a => `
            <tr>
              <td>${a.date || '—'}</td>
              <td>${a.time || '—'}</td>
              <td>${a.doctor || '—'}</td>
              <td>${a.type || 'General'}</td>
              <td>${a.duration ? a.duration + ' min' : '—'}</td>
              <td>${statusBadge(a.status)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

async function renderInvoices(el, patient) {
  const invoices = await getInvoices({ patientId: patient.id });
  if (!invoices.length) {
    el.innerHTML = emptyState('💰', 'No invoices', 'No invoices have been created for this patient yet.');
    return;
  }
  el.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead><tr>
          <th>Date</th><th>Treatments</th><th>Total</th>
          <th>Paid</th><th>Remaining</th><th>Status</th>
        </tr></thead>
        <tbody>
          ${invoices.map(inv => `
            <tr>
              <td>${formatDate(inv.createdAt)}</td>
              <td style="font-size:var(--size-xs);">
                ${inv.treatments?.map(t=>t.name).join(', ') || '—'}
              </td>
              <td>${formatCurrency(inv.totalCost)}</td>
              <td style="color:var(--teal-700);">${formatCurrency(inv.paidAmount)}</td>
              <td style="color:${inv.remainingAmount > 0 ? 'var(--rose-600)' : 'var(--text-muted)'};">
                ${formatCurrency(inv.remainingAmount)}
              </td>
              <td>${statusBadge(inv.status)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

async function renderXRays(el, patient) {
  const xrays = await getPatientXRays(patient.id);
  if (!xrays.length) {
    el.innerHTML = emptyState('🩻', 'No X-rays', 'No X-ray images have been uploaded for this patient.');
    return;
  }
  el.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;">
      ${xrays.map(x => `
        <div class="card" style="overflow:hidden;">
          <div style="aspect-ratio:4/3;background:var(--slate-900);overflow:hidden;cursor:pointer;"
            onclick="window.open('${x.imageUrl}','_blank')">
            <img src="${x.imageUrl}" alt="X-ray" loading="lazy"
              style="width:100%;height:100%;object-fit:cover;opacity:0.9;
                     filter:grayscale(0.3);transition:opacity .2s;"
              onmouseover="this.style.opacity='1'"
              onmouseout="this.style.opacity='.9'" />
          </div>
          <div style="padding:12px;">
            <div style="font-size:var(--size-xs);color:var(--text-muted);">
              ${x.date || formatDate(x.uploadedAt)}
              ${x.toothNumber ? ` · Tooth #${x.toothNumber}` : ''}
            </div>
            ${x.notes ? `<div style="font-size:var(--size-xs);margin-top:4px;">${x.notes}</div>` : ''}
          </div>
        </div>`).join('')}
    </div>`;
}

async function renderTreatments(el, patient) {
  const plans = await getPatientTreatmentPlans(patient.id);
  if (!plans.length) {
    el.innerHTML = emptyState('📋', 'No treatment plans', 'No treatment plans have been created for this patient.');
    return;
  }
  el.innerHTML = plans.map(plan => `
    <div class="card" style="margin-bottom:16px;">
      <div class="card-header">
        <div>
          <div class="card-title">${plan.title}</div>
          <div style="font-size:var(--size-xs);color:var(--text-muted);margin-top:3px;">
            Dr. ${plan.doctor || '—'} · ${formatDate(plan.createdAt)}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="font-family:var(--font-display);font-size:var(--size-xl);
                      font-weight:700;color:var(--text-primary);">
            ${formatCurrency(plan.totalCost)}
          </div>
          ${statusBadge(plan.status)}
        </div>
      </div>
      <div class="card-body">
        <table style="width:100%;border-collapse:collapse;">
          ${plan.procedures?.map(proc => `
            <tr style="border-bottom:1px solid var(--slate-100);">
              <td style="padding:8px 0;font-size:var(--size-sm);">
                ${proc.name}${proc.toothNumber ? ` — Tooth #${proc.toothNumber}` : ''}
              </td>
              <td style="padding:8px 0;font-size:var(--size-sm);color:var(--text-muted);">
                ${proc.notes || ''}
              </td>
              <td style="padding:8px 0;font-size:var(--size-sm);font-weight:600;text-align:right;">
                ${formatCurrency(proc.cost)}
              </td>
            </tr>`).join('') || '<tr><td>No procedures listed.</td></tr>'}
        </table>
      </div>
    </div>`).join('');
}

// ── Helpers ───────────────────────────────────────────────────
function infoChip(icon, text, capitalize = false) {
  return `
    <span style="
      display:inline-flex;align-items:center;gap:5px;
      font-size:var(--size-sm);color:var(--navy-200);">
      ${icon}
      <span style="${capitalize ? 'text-transform:capitalize;' : ''}">${text}</span>
    </span>`;
}

function quickStat(label, value) {
  return `
    <div style="padding:16px 0;border-right:1px solid var(--border);last-child:border:none;">
      <div style="font-size:var(--size-xs);color:var(--text-muted);margin-bottom:4px;">${label}</div>
      <div style="font-size:var(--size-sm);font-weight:600;color:var(--text-primary);
                  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${value}</div>
    </div>`;
}

function detailRow(label, value, capitalize = false) {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;
                padding:10px 0;border-bottom:1px solid var(--slate-100);">
      <span style="font-size:var(--size-sm);color:var(--text-muted);min-width:140px;">${label}</span>
      <span style="font-size:var(--size-sm);font-weight:500;text-align:right;
                   ${capitalize ? 'text-transform:capitalize;' : ''}">${value}</span>
    </div>`;
}

function emptyState(icon, title, desc) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">${icon}</div>
      <div class="empty-state-title">${title}</div>
      <div class="empty-state-desc">${desc}</div>
    </div>`;
}
