/**
 * PATIENTS PAGE — src/pages/Patients.js
 * Full Arabic + English support
 */

import { getPatients, createPatient, updatePatient, deletePatient, searchPatients } from '../services/patientService.js';
import { showToast }    from '../utils/toast.js';
import { formatDate, calcAge, getInitials, avatarColor, debounce, todayISO } from '../utils/helpers.js';
import { t, getLang }  from '../utils/i18n.js';
import { createNotification } from '../services/notificationService.js';

let allPatients  = [];
let editingId    = null;
let deleteTarget = null;

export async function render(container) {
  const isAr = getLang() === 'ar';

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">${t('patients.title')}</h1>
          <p class="page-subtitle">${t('patients.subtitle')}</p>
        </div>
        <button class="btn btn-accent" id="btn-add-patient">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          ${t('patients.add')}
        </button>
      </div>

      <!-- Filter bar -->
      <div class="filter-bar">
        <div class="search-bar">
          <svg class="search-bar-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="search" id="search-input" class="form-control"
            placeholder="${t('patients.search')}">
        </div>
        <select id="gender-filter" class="form-control" style="width:160px;">
          <option value="">${t('patients.all_genders')}</option>
          <option value="male">${t('patients.male')}</option>
          <option value="female">${t('patients.female')}</option>
          <option value="other">${t('patients.other')}</option>
        </select>
        <span id="patient-count" style="color:var(--text-muted);font-size:var(--size-sm);margin-${isAr?'left':'right'}:auto;"></span>
      </div>

      <!-- Table -->
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>${t('patients.name')}</th>
              <th>${t('patients.phone')}</th>
              <th>${t('patients.age')}</th>
              <th>${t('patients.gender')}</th>
              <th>${t('patients.registered')}</th>
              <th style="text-align:${isAr?'left':'right'}">${t('patients.actions')}</th>
            </tr>
          </thead>
          <tbody id="patients-tbody">
            <tr><td colspan="6" style="text-align:center;padding:48px;">
              <div style="display:flex;align-items:center;justify-content:center;gap:10px;color:var(--text-muted);">
                <div class="spinner"></div>
              </div>
            </td></tr>
          </tbody>
        </table>
      </div>

      <!-- Load More -->
      <div id="load-more-wrap" class="hidden" style="text-align:center;margin-top:20px;">
        <button class="btn btn-outline" id="load-more-btn">${isAr ? 'تحميل المزيد' : 'Load More'}</button>
      </div>
    </div>

    <!-- Add / Edit Modal -->
    <div class="modal-overlay" id="patient-modal">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3 class="modal-title" id="modal-title">${t('form.add_patient')}</h3>
          <button class="modal-close" id="modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">${t('form.full_name')} *</label>
              <input type="text" id="f-name" class="form-control" placeholder="${t('form.placeholder.name')}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('form.phone')} *</label>
              <input type="tel" id="f-phone" class="form-control" placeholder="${t('form.placeholder.phone')}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('form.dob')}</label>
              <input type="date" id="f-dob" class="form-control" max="${todayISO()}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('form.gender')}</label>
              <select id="f-gender" class="form-control">
                <option value="">${t('form.select')}</option>
                <option value="male">${t('patients.male')}</option>
                <option value="female">${t('patients.female')}</option>
                <option value="other">${t('patients.other')}</option>
              </select>
            </div>
            <div class="form-group span-full">
              <label class="form-label">${t('form.address')}</label>
              <input type="text" id="f-address" class="form-control" placeholder="${t('form.placeholder.addr')}">
            </div>
            <div class="form-group">
              <label class="form-label">${t('form.email')}</label>
              <input type="email" id="f-email" class="form-control" placeholder="patient@email.com">
            </div>
            <div class="form-group">
              <label class="form-label">${t('form.blood_type')}</label>
              <select id="f-blood" class="form-control">
                <option value="">${t('form.select')}</option>
                ${['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=>`<option value="${b}">${b}</option>`).join('')}
              </select>
            </div>
            <div class="form-group span-full">
              <label class="form-label">${t('form.emergency')}</label>
              <input type="text" id="f-emergency" class="form-control"
                placeholder="${isAr ? 'الاسم — رقم الهاتف' : 'Name — Phone'}">
            </div>
            <div class="form-group span-full">
              <label class="form-label">${t('form.allergies')}</label>
              <input type="text" id="f-allergies" class="form-control"
                placeholder="${isAr ? 'البنسلين، الأسبرين…' : 'Penicillin, Aspirin…'}">
            </div>
            <div class="form-group span-full">
              <label class="form-label">${t('form.notes')}</label>
              <textarea id="f-notes" class="form-control" rows="3"
                placeholder="${t('form.placeholder.notes')}"></textarea>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="modal-cancel">${t('form.cancel')}</button>
          <button class="btn btn-accent" id="modal-save">${t('form.save')}</button>
        </div>
      </div>
    </div>

    <!-- Delete Modal -->
    <div class="modal-overlay" id="delete-modal">
      <div class="modal modal-sm">
        <div class="modal-header">
          <h3 class="modal-title">${t('delete.title')}</h3>
          <button class="modal-close" id="delete-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <p style="color:var(--text-secondary);line-height:1.7;">
            ${t('delete.confirm')} <strong id="delete-name"></strong> ${t('delete.warning')}
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="delete-cancel">${t('form.cancel')}</button>
          <button class="btn btn-danger" id="delete-confirm">${t('delete.btn')}</button>
        </div>
      </div>
    </div>`;

  await loadPatients();
  attachEvents();
}

async function loadPatients() {
  try {
    const { patients, hasMore } = await getPatients();
    allPatients = patients;
    renderTable(allPatients);
    document.getElementById('load-more-wrap')?.classList.toggle('hidden', !hasMore);
  } catch (e) {
    document.getElementById('patients-tbody').innerHTML = `
      <tr><td colspan="6" style="text-align:center;padding:40px;color:var(--text-muted);">
        ${e.message}
      </td></tr>`;
  }
}

function renderTable(patients) {
  const tbody = document.getElementById('patients-tbody');
  const count = document.getElementById('patient-count');
  const isAr  = getLang() === 'ar';
  const lang  = isAr ? 'ar-SA' : 'en-US';

  if (count) {
    count.textContent = `${patients.length} ${patients.length === 1 ? t('patients.count') : t('patients.count_pl')}`;
  }

  if (!patients.length) {
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <div class="empty-state-icon">👥</div>
          <div class="empty-state-title">${t('patients.no_patients')}</div>
          <div class="empty-state-desc">${t('patients.add_first')}</div>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = patients.map(p => {
    const [bg, fg] = avatarColor(p.name || '');
    const age = calcAge(p.dob);
    const genderLabel = p.gender === 'male' ? t('patients.male')
      : p.gender === 'female' ? t('patients.female')
      : p.gender === 'other'  ? t('patients.other') : '—';

    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="patient-avatar" style="background:${bg};color:${fg};">${getInitials(p.name)}</div>
            <div>
              <div style="font-weight:600;cursor:pointer;color:var(--navy-700);"
                onclick="window._navigate('patient-profile',{id:'${p.id}'})">${p.name || '—'}</div>
              <div style="font-size:var(--size-xs);color:var(--text-muted);">${p.email || ''}</div>
            </div>
          </div>
        </td>
        <td>${p.phone || '—'}</td>
        <td>${age !== '—' ? age : '—'}</td>
        <td>${genderLabel}</td>
        <td style="color:var(--text-muted);">${formatDate(p.createdAt)}</td>
        <td>
          <div style="display:flex;gap:6px;justify-content:${isAr?'flex-start':'flex-end'};">
            <button class="btn btn-xs btn-outline" onclick="window._navigate('patient-profile',{id:'${p.id}'})">
              ${t('patients.profile')}
            </button>
            <button class="btn btn-xs btn-outline" data-edit="${p.id}">${t('patients.edit')}</button>
            <button class="btn btn-xs btn-danger"  data-delete="${p.id}" data-name="${p.name}">${t('patients.delete')}</button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function attachEvents() {
  const patientModal = document.getElementById('patient-modal');
  const deleteModal  = document.getElementById('delete-modal');

  const openPatientModal  = () => patientModal.classList.add('open');
  const closePatientModal = () => { patientModal.classList.remove('open'); resetForm(); editingId = null; };
  const openDeleteModal   = () => deleteModal.classList.add('open');
  const closeDeleteModal  = () => deleteModal.classList.remove('open');

  document.getElementById('btn-add-patient').addEventListener('click', () => {
    document.getElementById('modal-title').textContent = t('form.add_patient');
    editingId = null;
    resetForm();
    openPatientModal();
  });

  document.getElementById('modal-close').addEventListener('click', closePatientModal);
  document.getElementById('modal-cancel').addEventListener('click', closePatientModal);
  document.getElementById('delete-modal-close').addEventListener('click', closeDeleteModal);
  document.getElementById('delete-cancel').addEventListener('click', closeDeleteModal);

  // Search
  const doSearch = debounce(async () => {
    const q    = document.getElementById('search-input').value.trim();
    const gend = document.getElementById('gender-filter').value;
    if (q) {
      const { patients } = await searchPatients(q);
      const filtered = gend ? patients.filter(p => p.gender === gend) : patients;
      renderTable(filtered);
    } else {
      const filtered = gend ? allPatients.filter(p => p.gender === gend) : allPatients;
      renderTable(filtered);
    }
  }, 250);

  document.getElementById('search-input').addEventListener('input', doSearch);
  document.getElementById('gender-filter').addEventListener('change', doSearch);

  // Save
  document.getElementById('modal-save').addEventListener('click', async () => {
    const name  = document.getElementById('f-name').value.trim();
    const phone = document.getElementById('f-phone').value.trim();

    if (!name)  { showToast(t('form.full_name') + ' ' + t('form.required'), 'warning'); return; }
    if (!phone) { showToast(t('form.phone') + ' ' + t('form.required'), 'warning'); return; }

    const data = {
      name, phone,
      dob:       document.getElementById('f-dob').value,
      gender:    document.getElementById('f-gender').value,
      address:   document.getElementById('f-address').value.trim(),
      email:     document.getElementById('f-email').value.trim(),
      bloodType: document.getElementById('f-blood').value,
      emergencyContact: document.getElementById('f-emergency').value.trim(),
      allergies: document.getElementById('f-allergies').value.trim(),
      notes:     document.getElementById('f-notes').value.trim(),
    };

    const saveBtn = document.getElementById('modal-save');
    saveBtn.disabled = true;
    try {
      if (editingId) {
        await updatePatient(editingId, data);
        showToast(getLang()==='ar' ? 'تم تحديث المريض بنجاح' : 'Patient updated!', 'success');
        // 🔔 Auto notification
        createNotification({
          type: 'patient',
          title: getLang()==='ar' ? 'تحديث بيانات مريض' : 'Patient Profile Updated',
          message: getLang()==='ar'
            ? `تم تحديث بيانات ${name}`
            : `${name}'s profile was updated`,
          link: 'patients',
        }).catch(() => {});
      } else {
        await createPatient(data);
        showToast(getLang()==='ar' ? 'تم إضافة المريض بنجاح' : 'Patient added!', 'success');
        // 🔔 Auto notification
        createNotification({
          type: 'patient',
          title: getLang()==='ar' ? 'مريض جديد' : 'New Patient Registered',
          message: getLang()==='ar'
            ? `تم تسجيل ${name} في قاعدة بيانات المرضى`
            : `${name} was added to the patient database`,
          link: 'patients',
        }).catch(() => {});
      }
      closePatientModal();
      await loadPatients();
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      saveBtn.disabled = false;
    }
  });

  // Edit / Delete delegation
  document.getElementById('patients-tbody').addEventListener('click', e => {
    const editBtn   = e.target.closest('[data-edit]');
    const deleteBtn = e.target.closest('[data-delete]');

    if (editBtn) {
      const id = editBtn.dataset.edit;
      const p  = allPatients.find(x => x.id === id);
      if (!p) return;
      editingId = id;
      document.getElementById('modal-title').textContent = t('form.edit_patient');
      document.getElementById('f-name').value      = p.name || '';
      document.getElementById('f-phone').value     = p.phone || '';
      document.getElementById('f-dob').value       = p.dob || '';
      document.getElementById('f-gender').value    = p.gender || '';
      document.getElementById('f-address').value   = p.address || '';
      document.getElementById('f-email').value     = p.email || '';
      document.getElementById('f-blood').value     = p.bloodType || '';
      document.getElementById('f-emergency').value = p.emergencyContact || '';
      document.getElementById('f-allergies').value = p.allergies || '';
      document.getElementById('f-notes').value     = p.notes || '';
      document.getElementById('patient-modal').classList.add('open');
    }

    if (deleteBtn) {
      deleteTarget = deleteBtn.dataset.delete;
      document.getElementById('delete-name').textContent = deleteBtn.dataset.name || '';
      openDeleteModal();
    }
  });

  document.getElementById('delete-confirm').addEventListener('click', async () => {
    if (!deleteTarget) return;
    try {
      await deletePatient(deleteTarget);
      showToast(getLang()==='ar' ? 'تم حذف المريض' : 'Patient deleted.', 'success');
      closeDeleteModal();
      allPatients = allPatients.filter(p => p.id !== deleteTarget);
      renderTable(allPatients);
    } catch (e) {
      showToast(e.message, 'error');
    }
  });
}

function resetForm() {
  ['f-name','f-phone','f-dob','f-gender','f-address','f-email','f-blood','f-emergency','f-allergies','f-notes']
    .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}