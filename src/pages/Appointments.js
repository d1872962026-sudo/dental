/**
 * ============================================================
 * APPOINTMENTS PAGE — src/pages/Appointments.js
 * Phase 8: Full appointment management
 * ============================================================
 */

import { getAppointments, createAppointment,
         updateAppointment, cancelAppointment,
         deleteAppointment }        from '../services/appointmentService.js';
import { getPatients }              from '../services/patientService.js';
import { t, getLang } from '../utils/i18n.js';
import { createNotification } from '../services/notificationService.js';
import { showToast }                from '../utils/toast.js';
import { statusBadge, todayISO }   from '../utils/helpers.js';

let allAppointments = [];
let allPatients     = [];
let editingId       = null;
let currentView     = 'list'; // 'list' | 'calendar'
let calendarDate    = new Date();

export async function render(container) {
  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Appointments</h1>
          <p class="page-subtitle">Schedule and manage patient appointments</p>
        </div>
        <div style="display:flex;gap:10px;">
          <div style="display:flex;background:var(--slate-100);
                      border-radius:var(--radius-lg);padding:3px;gap:2px;">
            <button class="btn btn-sm ${currentView==='list'?'btn-primary':'btn-ghost'}"
              id="view-list" style="border-radius:var(--radius-md);">☰ List</button>
            <button class="btn btn-sm ${currentView==='calendar'?'btn-primary':'btn-ghost'}"
              id="view-calendar" style="border-radius:var(--radius-md);">📅 Calendar</button>
          </div>
          <button class="btn btn-accent" id="btn-new-appt">
            + New Appointment
          </button>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="filter-bar">
        <div>
          <label class="form-label" style="display:inline;">Date:</label>
          <input type="date" id="date-filter" class="form-control"
            value="${todayISO()}"
            style="width:160px;display:inline-block;margin-left:8px;" />
        </div>
        <select class="form-control" id="status-filter" style="width:160px;">
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
        </select>
        <button class="btn btn-outline btn-sm" id="clear-filters">Show All</button>
        <span id="appt-count" style="margin-left:auto;color:var(--text-muted);
              font-size:var(--size-sm);"></span>
      </div>

      <!-- Content Area -->
      <div id="appt-content">
        <div class="loading-screen">
          <div class="spinner spinner-lg"></div>
        </div>
      </div>
    </div>

    <!-- Appointment Modal -->
    <div class="modal-overlay" id="appt-modal">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title" id="appt-modal-title">New Appointment</h3>
          <button class="modal-close" id="appt-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;flex-direction:column;gap:16px;">

            <div class="form-group">
              <label class="form-label">Patient *</label>
              <select id="appt-patient" class="form-control">
                <option value="">Select patient…</option>
              </select>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div class="form-group">
                <label class="form-label">Date *</label>
                <input type="date" id="appt-date" class="form-control"
                  value="${todayISO()}" min="${todayISO()}" />
              </div>
              <div class="form-group">
                <label class="form-label">Time *</label>
                <input type="time" id="appt-time" class="form-control" value="09:00" />
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div class="form-group">
                <label class="form-label">Doctor *</label>
                <input type="text" id="appt-doctor" class="form-control"
                  placeholder="Dr. Smith" />
              </div>
              <div class="form-group">
                <label class="form-label">Duration (minutes)</label>
                <select id="appt-duration" class="form-control">
                  <option value="15">15 min</option>
                  <option value="30" selected>30 min</option>
                  <option value="45">45 min</option>
                  <option value="60">60 min</option>
                  <option value="90">90 min</option>
                  <option value="120">120 min</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Appointment Type</label>
              <select id="appt-type" class="form-control">
                <option value="">Select type…</option>
                <option>Examination / Check-up</option>
                <option>Cleaning</option>
                <option>X-Ray</option>
                <option>Filling</option>
                <option>Crown</option>
                <option>Root Canal</option>
                <option>Extraction</option>
                <option>Implant</option>
                <option>Whitening</option>
                <option>Orthodontics</option>
                <option>Emergency</option>
                <option>Follow-up</option>
                <option>Other</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Status</label>
              <select id="appt-status" class="form-control">
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea id="appt-notes" class="form-control" rows="2"
                placeholder="Special instructions, patient concerns…"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="appt-cancel-btn">Cancel</button>
          <button class="btn btn-accent" id="appt-save-btn">
            <span id="appt-save-text">Save Appointment</span>
            <div class="spinner spinner-sm hidden" id="appt-save-spinner"
              style="border-top-color:var(--navy-900);border-color:rgba(0,0,0,.2);"></div>
          </button>
        </div>
      </div>
    </div>
  `;

  // Load data
  try {
    const [apptResult, patResult] = await Promise.all([
      getAppointments(),
      getPatients(),
    ]);
    // Handle both array return and {appointments} object
    allAppointments = Array.isArray(apptResult) 
      ? apptResult 
      : (apptResult.appointments || []);
    
    // patientService returns { patients, hasMore } — extract the array
    allPatients = Array.isArray(patResult) 
      ? patResult 
      : (Array.isArray(patResult?.patients) ? patResult.patients : []);
    
    console.log('[Appts] Loaded:', allAppointments.length, 'appointments,', allPatients.length, 'patients');
  } catch (err) {
    allAppointments = [];
    allPatients     = [];
  }

  renderList(allAppointments);
  populatePatientSelect();
  attachEvents();
}

function renderList(appts) {
  const el = document.getElementById('appt-content');
  const count = document.getElementById('appt-count');
  if (count) count.textContent = `${appts.length} appointment${appts.length !== 1 ? 's' : ''}`;

  if (!appts.length) {
    el.innerHTML = `
      <div class="empty-state" style="background:var(--white);border:1px solid var(--border);
           border-radius:var(--radius-xl);">
        <div class="empty-state-icon">📅</div>
        <div class="empty-state-title">No appointments found</div>
        <div class="empty-state-desc">Schedule a new appointment to get started.</div>
        <button class="btn btn-accent" id="empty-new-appt">+ New Appointment</button>
      </div>`;
    document.getElementById('empty-new-appt')?.addEventListener('click', openModal);
    return;
  }

  // Group by date
  const grouped = {};
  appts.forEach(a => {
    const key = a.date || 'No Date';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(a);
  });

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  el.innerHTML = sortedDates.map(date => {
    const dayAppts = grouped[date].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    const isToday  = date === todayISO();

    return `
      <div style="margin-bottom:20px;">
        <div style="
          display:flex;align-items:center;gap:10px;
          margin-bottom:10px;">
          <div style="
            font-size:var(--size-sm);font-weight:700;
            color:${isToday ? 'var(--navy-600)' : 'var(--text-secondary)'};
            ${isToday ? 'background:var(--navy-50);padding:4px 12px;border-radius:var(--radius-full);' : ''}">
            ${isToday ? '📅 Today — ' : ''}${formatDisplayDate(date)}
          </div>
          <div style="flex:1;height:1px;background:var(--border);"></div>
          <div style="font-size:var(--size-xs);color:var(--text-muted);">
            ${dayAppts.length} appointment${dayAppts.length !== 1 ? 's' : ''}
          </div>
        </div>

        <div class="table-wrapper">
          <table>
            <thead><tr>
              <th>Time</th><th>Patient</th><th>Doctor</th>
              <th>Type</th><th>Duration</th><th>Status</th><th style="text-align:right;">Actions</th>
            </tr></thead>
            <tbody>
              ${dayAppts.map(a => `
                <tr>
                  <td style="font-weight:700;color:var(--navy-700);">${a.time || '—'}</td>
                  <td>
                    <div style="font-weight:600;cursor:pointer;color:var(--navy-700);"
                      onclick="window._navigate('patient-profile',{id:'${a.patientId}'})">
                      ${a.patientName || '—'}
                    </div>
                  </td>
                  <td style="color:var(--text-secondary);">${a.doctor || '—'}</td>
                  <td style="color:var(--text-secondary);">${a.type || 'General'}</td>
                  <td style="color:var(--text-muted);">${a.duration ? a.duration + ' min' : '—'}</td>
                  <td>${statusBadge(a.status)}</td>
                  <td>
                    <div style="display:flex;justify-content:flex-end;gap:6px;">
                      <button class="btn btn-xs btn-outline" data-action="edit" data-id="${a.id}">
                        Edit
                      </button>
                      <button class="btn btn-xs btn-danger" data-action="cancel" data-id="${a.id}">
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }).join('');

  // Delegation
  el.addEventListener('click', handleTableAction);
}

function handleTableAction(e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id     = btn.dataset.id;
  const action = btn.dataset.action;
  const appt   = allAppointments.find(a => a.id === id);

  if (action === 'edit' && appt) {
    editingId = id;
    fillApptForm(appt);
    document.getElementById('appt-modal-title').textContent = 'Edit Appointment';
    document.getElementById('appt-modal').classList.add('open');
  }

  if (action === 'cancel') {
    if (confirm('Cancel this appointment?')) {
      cancelAppointment(id).then(() => {
        showToast('Appointment cancelled.', 'success');
        return getAppointments();
      }).then(result => {
        allAppointments = result.appointments || result;
        renderList(allAppointments);
      }).catch(err => showToast(err.message, 'error'));
    }
  }
}

function populatePatientSelect() {
  const sel = document.getElementById('appt-patient');
  if (!sel) return;

  console.log('[Appointments] patients loaded:', allPatients.length, allPatients);

  const isAr = document.documentElement.lang === 'ar';
  const label = isAr ? 'اختر مريضاً…' : 'Select patient…';
  const noData = isAr ? '— لا يوجد مرضى مسجلين —' : '— No patients found —';

  if (!allPatients.length) {
    sel.innerHTML = `<option value="">${label}</option><option disabled>${noData}</option>`;
    return;
  }

  sel.innerHTML = `<option value="">${label}</option>` +
    allPatients.map(p => `<option value="${p.id}" data-name="${p.name || ''}">${p.name || p.id}</option>`).join('');
}

function fillApptForm(a) {
  document.getElementById('appt-patient').value  = a.patientId || '';
  document.getElementById('appt-date').value     = a.date      || todayISO();
  document.getElementById('appt-time').value     = a.time      || '09:00';
  document.getElementById('appt-doctor').value   = a.doctor    || '';
  document.getElementById('appt-duration').value = a.duration  || '30';
  document.getElementById('appt-type').value     = a.type      || '';
  document.getElementById('appt-status').value   = a.status    || 'confirmed';
  document.getElementById('appt-notes').value    = a.notes     || '';
}

function openModal() {
  editingId = null;
  clearApptForm();
  // Always re-populate patients when modal opens (in case data loaded late)
  populatePatientSelect();
  const isAr = document.documentElement.lang === 'ar';
  document.getElementById('appt-modal-title').textContent = isAr ? 'موعد جديد' : 'New Appointment';
  document.getElementById('appt-modal').classList.add('open');
}

function clearApptForm() {
  document.getElementById('appt-patient').value  = '';
  document.getElementById('appt-date').value     = todayISO();
  document.getElementById('appt-time').value     = '09:00';
  document.getElementById('appt-doctor').value   = '';
  document.getElementById('appt-duration').value = '30';
  document.getElementById('appt-type').value     = '';
  document.getElementById('appt-status').value   = 'confirmed';
  document.getElementById('appt-notes').value    = '';
}

function attachEvents() {
  const modal = document.getElementById('appt-modal');

  document.getElementById('btn-new-appt')?.addEventListener('click', openModal);

  ['appt-modal-close', 'appt-cancel-btn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => modal.classList.remove('open'));
  });

  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

  // Date filter
  document.getElementById('date-filter').addEventListener('change', e => {
    const date = e.target.value;
    const filtered = date
      ? allAppointments.filter(a => a.date === date)
      : allAppointments;
    renderList(filtered);
  });

  // Status filter
  document.getElementById('status-filter').addEventListener('change', e => {
    const status = e.target.value;
    const filtered = status
      ? allAppointments.filter(a => a.status === status)
      : allAppointments;
    renderList(filtered);
  });

  // Clear filters
  document.getElementById('clear-filters').addEventListener('click', () => {
    document.getElementById('date-filter').value  = '';
    document.getElementById('status-filter').value = '';
    renderList(allAppointments);
  });

  // Save
  document.getElementById('appt-save-btn').addEventListener('click', async () => {
    const patientEl = document.getElementById('appt-patient');
    const patientId = patientEl.value;
    const patientName = patientEl.options[patientEl.selectedIndex]?.dataset.name || '';
    const date      = document.getElementById('appt-date').value;
    const time      = document.getElementById('appt-time').value;
    const doctor    = document.getElementById('appt-doctor').value.trim();

    if (!patientId) { showToast('Please select a patient.', 'warning'); return; }
    if (!date)      { showToast('Please select a date.', 'warning'); return; }
    if (!time)      { showToast('Please select a time.', 'warning'); return; }
    if (!doctor)    { showToast('Please enter the doctor name.', 'warning'); return; }

    const data = {
      patientId, patientName, date, time, doctor,
      duration: parseInt(document.getElementById('appt-duration').value),
      type:     document.getElementById('appt-type').value,
      status:   document.getElementById('appt-status').value,
      notes:    document.getElementById('appt-notes').value.trim(),
    };

    setApptLoading(true);
    try {
      if (editingId) {
        await updateAppointment(editingId, data);
        showToast(getLang()==='ar' ? 'تم تحديث الموعد' : 'Appointment updated.', 'success');
        // 🔔 Auto notification
        createNotification({
          type: 'appointment',
          title: getLang()==='ar' ? 'تحديث موعد' : 'Appointment Updated',
          message: getLang()==='ar'
            ? `تم تحديث موعد ${patientName} إلى ${date} الساعة ${time}`
            : `${patientName}'s appointment updated to ${date} at ${time}`,
          link: 'appointments',
        }).catch(() => {});
      } else {
        await createAppointment(data);
        showToast(getLang()==='ar' ? 'تم حجز الموعد بنجاح' : 'Appointment created.', 'success');
        // 🔔 Auto notification
        createNotification({
          type: 'appointment',
          title: getLang()==='ar' ? 'موعد جديد' : 'New Appointment',
          message: getLang()==='ar'
            ? `تم حجز موعد لـ ${patientName} بتاريخ ${date} الساعة ${time}`
            : `Appointment booked for ${patientName} on ${date} at ${time}`,
          link: 'appointments',
        }).catch(() => {});
      }
      modal.classList.remove('open');
      const result = await getAppointments();
      allAppointments = result.appointments || result;
      renderList(allAppointments);
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    } finally {
      setApptLoading(false);
    }
  });
}

function setApptLoading(loading) {
  document.getElementById('appt-save-text').textContent = loading ? 'Saving…' : 'Save Appointment';
  document.getElementById('appt-save-spinner').classList.toggle('hidden', !loading);
  document.getElementById('appt-save-btn').disabled = loading;
}

function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' });
}