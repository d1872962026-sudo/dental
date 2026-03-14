/**
 * ============================================================
 * X-RAYS PAGE — src/pages/XRays.js
 * Phase 10: X-ray image management with Storage upload
 * ============================================================
 */

import { uploadXRay, getPatientXRays,
         deleteXRay }               from '../services/xrayService.js';
import { getPatients }              from '../services/patientService.js';
import { t, getLang } from '../utils/i18n.js';
import { showToast }                from '../utils/toast.js';
import { formatDate, todayISO }    from '../utils/helpers.js';
import { db }                       from '../firebase/firebase.js';
import { collection, getDocs,
         query, orderBy }           from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let allPatients = [];
let selectedFile = null;

export async function render(container, params = {}) {
  const patientFilter = params.id || '';

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">X-Ray Management</h1>
          <p class="page-subtitle">Upload, view, and manage patient X-ray images</p>
        </div>
        <button class="btn btn-accent" id="btn-upload-xray">
          📤 Upload X-Ray
        </button>
      </div>

      <!-- Filter -->
      <div class="filter-bar">
        <div class="form-group" style="margin:0;">
          <select class="form-control" id="xray-patient-filter" style="width:220px;">
            <option value="">All Patients</option>
          </select>
        </div>
        <span id="xray-count" style="margin-left:auto;color:var(--text-muted);
              font-size:var(--size-sm);"></span>
      </div>

      <div id="xrays-grid">
        <div class="loading-screen"><div class="spinner spinner-lg"></div></div>
      </div>
    </div>

    <!-- Upload Modal -->
    <div class="modal-overlay" id="xray-modal">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">Upload X-Ray Image</h3>
          <button class="modal-close" id="xray-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;flex-direction:column;gap:16px;">

            <div class="form-group">
              <label class="form-label">Patient *</label>
              <select id="xray-patient" class="form-control">
                <option value="">Select patient…</option>
              </select>
            </div>

            <!-- Dropzone -->
            <div id="dropzone" style="
              border:2px dashed var(--border-strong);
              border-radius:var(--radius-xl);
              padding:40px 24px;
              text-align:center;
              cursor:pointer;
              transition:all .15s;
              background:var(--slate-50);"
              onclick="document.getElementById('xray-file').click()"
              ondragover="event.preventDefault();this.style.borderColor='var(--navy-400)';this.style.background='var(--navy-50)'"
              ondragleave="this.style.borderColor='var(--border-strong)';this.style.background='var(--slate-50)'"
              ondrop="window._handleDrop(event)">
              <div style="font-size:40px;margin-bottom:12px;">🩻</div>
              <div style="font-weight:600;margin-bottom:6px;">Drop X-ray image here</div>
              <div style="font-size:var(--size-sm);color:var(--text-muted);">
                or click to browse — JPEG, PNG, WebP
              </div>
              <input type="file" id="xray-file" accept="image/*"
                style="display:none;" />
            </div>

            <!-- Preview -->
            <div id="xray-preview" class="hidden">
              <div style="display:flex;align-items:center;gap:12px;
                          padding:12px;background:var(--slate-50);
                          border-radius:var(--radius-lg);border:1px solid var(--border);">
                <img id="preview-img" style="width:60px;height:60px;object-fit:cover;
                  border-radius:var(--radius-md);filter:grayscale(0.5);" alt="preview" />
                <div style="flex:1;">
                  <div id="preview-name" style="font-size:var(--size-sm);font-weight:600;"></div>
                  <div id="preview-size" style="font-size:var(--size-xs);color:var(--text-muted);"></div>
                </div>
                <button type="button" onclick="window._clearXrayFile()"
                  style="border:none;background:var(--rose-100);color:var(--rose-600);
                         border-radius:50%;width:24px;height:24px;cursor:pointer;font-size:14px;">
                  ×
                </button>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
              <div class="form-group">
                <label class="form-label">Date</label>
                <input type="date" id="xray-date" class="form-control" value="${todayISO()}" />
              </div>
              <div class="form-group">
                <label class="form-label">Tooth Number</label>
                <input type="number" id="xray-tooth" class="form-control"
                  min="1" max="32" placeholder="e.g. 14 (optional)" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea id="xray-notes" class="form-control" rows="2"
                placeholder="Clinical observations, technique notes…"></textarea>
            </div>

            <!-- Upload progress -->
            <div id="upload-progress" class="hidden">
              <div style="font-size:var(--size-sm);color:var(--text-secondary);
                          margin-bottom:8px;" id="upload-status">Uploading…</div>
              <div class="progress-bar">
                <div class="progress-fill" id="progress-fill"
                  style="width:0%;background:var(--navy-500);"></div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" id="xray-cancel-btn">Cancel</button>
          <button class="btn btn-accent" id="xray-save-btn" disabled>
            <span id="xray-save-text">Select Image First</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Lightbox -->
    <div id="lightbox" class="hidden" style="
      position:fixed;inset:0;background:rgba(0,0,0,0.92);
      z-index:1000;display:flex;align-items:center;justify-content:center;
      cursor:zoom-out;"
      onclick="document.getElementById('lightbox').classList.add('hidden')">
      <img id="lightbox-img" style="max-width:90vw;max-height:90vh;
        object-fit:contain;border-radius:var(--radius-lg);" />
    </div>
  `;

  try {
    allPatients = (await getPatients()).patients || await getPatients();
  } catch { allPatients = []; }

  populatePatients();
  await loadXRays(patientFilter);
  attachEvents();
}

async function loadXRays(patientId = '') {
  const el = document.getElementById('xrays-grid');
  try {
    let xrays = [];
    if (patientId) {
      xrays = await getPatientXRays(patientId);
    } else {
      // Load for all patients (limited to first 20 patients for performance)
      const patients = allPatients.slice(0, 20);
      const results  = await Promise.all(patients.map(p => getPatientXRays(p.id).catch(() => [])));
      xrays = results.flat().map((x, i) => x);
    }

    const count = document.getElementById('xray-count');
    if (count) count.textContent = `${xrays.length} image${xrays.length !== 1 ? 's' : ''}`;

    if (!xrays.length) {
      el.innerHTML = `
        <div class="empty-state" style="background:var(--white);border:1px solid var(--border);
             border-radius:var(--radius-xl);">
          <div class="empty-state-icon">🩻</div>
          <div class="empty-state-title">No X-rays uploaded</div>
          <div class="empty-state-desc">Upload X-ray images to keep a digital record for your patients.</div>
        </div>`;
      return;
    }

    el.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;">
        ${xrays.map(x => `
          <div class="card" style="overflow:hidden;cursor:pointer;"
            onclick="window._openLightbox('${x.imageUrl}')">
            <div style="
              aspect-ratio:4/3;background:var(--slate-900);overflow:hidden;
              position:relative;">
              <img src="${x.imageUrl}" alt="X-ray" loading="lazy"
                style="width:100%;height:100%;object-fit:cover;
                       filter:grayscale(0.3);transition:transform .2s;
                       opacity:0.85;"
                onmouseover="this.style.transform='scale(1.03)';this.style.opacity='1'"
                onmouseout="this.style.transform='';this.style.opacity='.85'" />
              <div style="
                position:absolute;top:8px;right:8px;
                background:rgba(0,0,0,0.5);color:white;
                font-size:10px;font-weight:700;
                padding:3px 8px;border-radius:var(--radius-full);">
                🔍 View
              </div>
            </div>
            <div style="padding:12px;">
              <div style="display:flex;justify-content:space-between;align-items:start;">
                <div>
                  <div style="font-size:var(--size-xs);color:var(--text-muted);">
                    ${x.date || formatDate(x.uploadedAt)}
                    ${x.toothNumber ? ` · Tooth #${x.toothNumber}` : ''}
                  </div>
                  ${x.notes ? `<div style="font-size:var(--size-xs);margin-top:4px;
                    color:var(--text-secondary);">${x.notes}</div>` : ''}
                </div>
                <button onclick="event.stopPropagation();window._deleteXray('${x.patientId}','${x.id}','${x.storagePath}')"
                  style="border:none;background:var(--rose-100);color:var(--rose-600);
                         border-radius:var(--radius-sm);padding:3px 7px;cursor:pointer;
                         font-size:11px;font-weight:700;flex-shrink:0;">
                  ×
                </button>
              </div>
            </div>
          </div>`).join('')}
      </div>`;
  } catch (err) {
    el.innerHTML = `<div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <div class="empty-state-title">Failed to load X-rays</div>
      <div class="empty-state-desc">${err.message}</div>
    </div>`;
  }
}

function populatePatients() {
  const sel = document.getElementById('xray-patient');
  const filter = document.getElementById('xray-patient-filter');
  const opts = allPatients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
  if (sel) sel.innerHTML = `<option value="">Select patient…</option>` + opts;
  if (filter) filter.innerHTML = `<option value="">All Patients</option>` + opts;
}

function attachEvents() {
  const modal = document.getElementById('xray-modal');

  document.getElementById('btn-upload-xray').addEventListener('click', () => {
    selectedFile = null;
    document.getElementById('xray-preview').classList.add('hidden');
    document.getElementById('xray-save-btn').disabled = true;
    document.getElementById('xray-save-text').textContent = 'Select Image First';
    modal.classList.add('open');
  });

  ['xray-modal-close','xray-cancel-btn'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => modal.classList.remove('open'));
  });

  document.getElementById('xray-file').addEventListener('change', e => {
    handleFile(e.target.files[0]);
  });

  document.getElementById('xray-patient-filter').addEventListener('change', e => {
    loadXRays(e.target.value);
  });

  document.getElementById('xray-save-btn').addEventListener('click', uploadXRayHandler);

  // Globals
  window._handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  };

  window._clearXrayFile = () => {
    selectedFile = null;
    document.getElementById('xray-file').value = '';
    document.getElementById('xray-preview').classList.add('hidden');
    document.getElementById('xray-save-btn').disabled = true;
    document.getElementById('xray-save-text').textContent = 'Select Image First';
  };

  window._openLightbox = (url) => {
    document.getElementById('lightbox-img').src = url;
    document.getElementById('lightbox').classList.remove('hidden');
  };

  window._deleteXray = async (patientId, xrayId, storagePath) => {
    if (!confirm('Delete this X-ray image?')) return;
    try {
      await deleteXRay(patientId, xrayId, storagePath);
      showToast('X-ray deleted.', 'success');
      loadXRays();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };
}

function handleFile(file) {
  if (!file) return;
  selectedFile = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('preview-img').src = e.target.result;
  };
  reader.readAsDataURL(file);

  document.getElementById('preview-name').textContent = file.name;
  document.getElementById('preview-size').textContent =
    `${(file.size / 1024).toFixed(1)} KB — will be compressed before upload`;
  document.getElementById('xray-preview').classList.remove('hidden');
  document.getElementById('xray-save-btn').disabled = false;
  document.getElementById('xray-save-text').textContent = 'Upload X-Ray';
}

async function uploadXRayHandler() {
  const patientId = document.getElementById('xray-patient').value;
  if (!patientId) { showToast('Please select a patient.', 'warning'); return; }
  if (!selectedFile) { showToast('Please select an image.', 'warning'); return; }

  const btn  = document.getElementById('xray-save-btn');
  const txt  = document.getElementById('xray-save-text');
  const prog = document.getElementById('upload-progress');
  const fill = document.getElementById('progress-fill');
  const stat = document.getElementById('upload-status');

  btn.disabled = true;
  prog.classList.remove('hidden');

  // Simulate progress
  let p = 0;
  const interval = setInterval(() => {
    p = Math.min(p + 15, 85);
    fill.style.width = p + '%';
    stat.textContent = p < 50 ? 'Compressing image…' : 'Uploading to Firebase Storage…';
  }, 200);

  try {
    await uploadXRay(patientId, selectedFile, {
      date:        document.getElementById('xray-date').value,
      toothNumber: document.getElementById('xray-tooth').value,
      notes:       document.getElementById('xray-notes').value.trim(),
    });

    clearInterval(interval);
    fill.style.width = '100%';
    stat.textContent = '✓ Upload complete!';

    setTimeout(() => {
      document.getElementById('xray-modal').classList.remove('open');
      showToast('X-ray uploaded successfully.', 'success');
      loadXRays();
    }, 800);

  } catch (err) {
    clearInterval(interval);
    prog.classList.add('hidden');
    btn.disabled = false;
    txt.textContent = 'Upload X-Ray';
    showToast('Upload failed: ' + err.message, 'error');
  }
}
