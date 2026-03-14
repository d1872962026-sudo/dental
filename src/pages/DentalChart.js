/**
 * ============================================================
 * DENTAL CHART PAGE — src/pages/DentalChart.js
 * Phase 6: Interactive 32-tooth diagram with condition tracking
 * ============================================================
 */

import { getPatient }         from '../services/patientService.js';
import { t, getLang } from '../utils/i18n.js';
import { getPatientChart,
         saveToothRecord }    from '../services/dentalChartService.js';
import { getCurrentUserData } from '../services/authService.js';
import { showToast }          from '../utils/toast.js';
import { todayISO }           from '../utils/helpers.js';

// ── Tooth conditions configuration ───────────────────────────
const CONDITIONS = {
  healthy:    { label: 'Healthy',     color: '#12a090', fill: '#d4f5f0', dot: '#12a090' },
  cavity:     { label: 'Cavity',      color: '#e8a800', fill: '#fff3cc', dot: '#e8a800' },
  filling:    { label: 'Filling',     color: '#2c5890', fill: '#dce8f8', dot: '#2c5890' },
  crown:      { label: 'Crown',       color: '#7c3aed', fill: '#ede9fe', dot: '#7c3aed' },
  root_canal: { label: 'Root Canal',  color: '#e53e3e', fill: '#fed7d7', dot: '#e53e3e' },
  extraction: { label: 'Extracted',   color: '#94a3b8', fill: '#f1f5f9', dot: '#94a3b8' },
  implant:    { label: 'Implant',     color: '#0891b2', fill: '#cffafe', dot: '#0891b2' },
  missing:    { label: 'Missing',     color: '#cbd5e1', fill: 'none',    dot: '#cbd5e1' },
  bridge:     { label: 'Bridge',      color: '#d97706', fill: '#fef3c7', dot: '#d97706' },
  veneer:     { label: 'Veneer',      color: '#059669', fill: '#d1fae5', dot: '#059669' },
};

// Universal Numbering System
// Upper: 1(UR3rd molar) → 16(UL 3rd molar)
// Lower: 17(LL 3rd molar) → 32(LR 3rd molar)
const UPPER = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16];
const LOWER = [32,31,30,29,28,27,26,25,24,23,22,21,20,19,18,17];

let chartData     = {};
let selectedTooth = null;
let patientId     = null;
let patientName   = '';

export async function render(container, params = {}) {
  patientId   = params.id || null;
  patientName = '';

  // Load patient name if ID provided
  if (patientId) {
    try {
      const p = await getPatient(patientId);
      patientName = p.name;
    } catch { /* standalone chart */ }
  }

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Dental Chart</h1>
          <p class="page-subtitle">
            ${patientName ? `Patient: ${patientName}` : 'Interactive full-mouth examination chart'}
          </p>
        </div>
        <div style="display:flex;gap:10px;">
          ${patientId ? `
            <button class="btn btn-outline btn-sm"
              onclick="window._navigate('patient-profile',{id:'${patientId}'})">
              ← Patient Profile
            </button>` : ''}
          <button class="btn btn-outline btn-sm" onclick="window.print()">
            🖨 Print Chart
          </button>
        </div>
      </div>

      <!-- Legend -->
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px;"
        id="condition-legend">
        ${Object.entries(CONDITIONS).map(([key, cfg]) => `
          <div class="legend-pill" data-condition="${key}"
            style="
              display:inline-flex;align-items:center;gap:6px;
              padding:5px 12px;border-radius:var(--radius-full);
              background:${cfg.fill || '#f8fafc'};
              border:1.5px solid ${cfg.color};
              cursor:pointer;transition:all .15s;
              font-size:11px;font-weight:700;color:${cfg.color};">
            <span style="
              width:8px;height:8px;border-radius:50%;
              background:${cfg.dot};flex-shrink:0;"></span>
            ${cfg.label}
          </div>`).join('')}
        <div class="legend-pill" data-condition=""
          style="
            display:inline-flex;align-items:center;gap:6px;
            padding:5px 12px;border-radius:var(--radius-full);
            background:var(--slate-100);border:1.5px solid var(--slate-300);
            cursor:pointer;font-size:11px;font-weight:700;color:var(--text-muted);">
          ✕ Clear Filter
        </div>
      </div>

      <!-- Main Layout -->
      <div style="display:grid;grid-template-columns:1fr 320px;gap:24px;align-items:start;">

        <!-- Tooth Diagram -->
        <div class="card dental-chart-wrapper">
          <div class="card-header">
            <span class="card-title">Full Mouth Diagram</span>
            <span style="font-size:var(--size-xs);color:var(--text-muted);">
              Universal Numbering System (UNS)
            </span>
          </div>
          <div style="padding:24px;" id="chart-diagram">
            <div class="loading-screen">
              <div class="spinner"></div>
            </div>
          </div>
        </div>

        <!-- Tooth Detail Panel -->
        <div class="card" style="position:sticky;top:calc(var(--topbar-h) + 16px);"
          id="tooth-panel">
          <div class="card-header">
            <span class="card-title" id="panel-title">Select a Tooth</span>
          </div>
          <div id="panel-body" style="padding:24px;">
            <div style="text-align:center;padding:40px 0;">
              <div style="font-size:52px;margin-bottom:16px;">🦷</div>
              <p style="color:var(--text-muted);font-size:var(--size-sm);line-height:1.6;">
                Click any tooth on the<br>diagram to view or<br>update its record.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  `;

  await loadAndRenderChart();
  attachLegendFilter();
}

async function loadAndRenderChart() {
  try {
    if (patientId) {
      chartData = await getPatientChart(patientId);
    } else {
      chartData = {};
    }
    renderDiagram();
  } catch (err) {
    console.warn('[DentalChart] Load failed:', err.message);
    chartData = {};
    renderDiagram();
  }
}

function renderDiagram() {
  const el = document.getElementById('chart-diagram');

  el.innerHTML = `
    <!-- Upper Jaw Label -->
    <div style="text-align:center;font-size:var(--size-xs);font-weight:700;
                color:var(--text-muted);letter-spacing:.1em;text-transform:uppercase;
                margin-bottom:12px;">
      Upper Jaw (Maxilla) — Right to Left
    </div>

    <!-- Upper Teeth -->
    <div class="tooth-row" id="upper-row">
      ${UPPER.map(n => toothItem(n, 'upper')).join('')}
    </div>

    <!-- Jaw Divider -->
    <div class="jaw-divider">
      <div class="jaw-divider-line"></div>
      <div class="jaw-divider-label">← Right &nbsp; Left →</div>
      <div class="jaw-divider-line"></div>
    </div>

    <!-- Lower Teeth -->
    <div class="tooth-row" id="lower-row">
      ${LOWER.map(n => toothItem(n, 'lower')).join('')}
    </div>

    <div style="text-align:center;font-size:var(--size-xs);font-weight:700;
                color:var(--text-muted);letter-spacing:.1em;text-transform:uppercase;
                margin-top:12px;">
      Lower Jaw (Mandible) — Right to Left
    </div>

    <!-- Summary Bar -->
    <div style="
      margin-top:28px;padding:16px;
      background:var(--slate-50);border-radius:var(--radius-lg);
      border:1px solid var(--border);">
      <div style="font-size:var(--size-xs);font-weight:700;text-transform:uppercase;
                  letter-spacing:.08em;color:var(--text-muted);margin-bottom:12px;">
        Condition Summary
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        ${Object.entries(CONDITIONS).map(([key, cfg]) => {
          const count = Object.values(chartData).filter(t => t.condition === key).length;
          if (count === 0) return '';
          return `
            <div style="
              display:flex;align-items:center;gap:6px;
              padding:4px 10px;background:${cfg.fill || '#f8fafc'};
              border-radius:var(--radius-full);border:1px solid ${cfg.color}40;">
              <span style="font-size:9px;font-weight:700;color:${cfg.color};">
                ${count}
              </span>
              <span style="font-size:var(--size-xs);color:${cfg.color};font-weight:600;">
                ${cfg.label}
              </span>
            </div>`;
        }).join('')}
        ${Object.values(chartData).length === 0
          ? '<span style="font-size:var(--size-xs);color:var(--text-muted);">No conditions recorded yet.</span>'
          : ''}
      </div>
    </div>
  `;

  // Attach click handlers
  el.querySelectorAll('.tooth-item').forEach(item => {
    item.addEventListener('click', () => {
      selectTooth(parseInt(item.dataset.tooth));
    });
  });
}

function toothItem(num, jaw) {
  const record    = chartData[num] || {};
  const condition = record.condition || 'healthy';
  const cfg       = CONDITIONS[condition] || CONDITIONS.healthy;
  const isSelected = selectedTooth === num;

  const isUpper   = jaw === 'upper';
  const hasCrown  = condition !== 'healthy' && condition !== 'missing' && condition !== 'extraction';

  return `
    <div class="tooth-item ${isSelected ? 'selected' : ''}"
      data-tooth="${num}"
      title="Tooth #${num} — ${cfg.label}${record.treatment ? '\n' + record.treatment : ''}">

      <!-- Tooth number -->
      <div class="tooth-number">${num}</div>

      <!-- Tooth SVG -->
      <svg class="tooth-svg" viewBox="0 0 30 55" fill="none"
        xmlns="http://www.w3.org/2000/svg" style="${isUpper ? '' : 'transform:scaleY(-1);'}">

        <!-- Roots -->
        ${isUpper ? `
          <path d="M10 36 C10 36 8 42 7 50" stroke="${cfg.color}" stroke-width="1.5"
            stroke-linecap="round" opacity="0.5"/>
          <path d="M15 37 C15 37 15 44 15 52" stroke="${cfg.color}" stroke-width="1.5"
            stroke-linecap="round" opacity="0.5"/>
          <path d="M20 36 C20 36 22 42 23 50" stroke="${cfg.color}" stroke-width="1.5"
            stroke-linecap="round" opacity="0.5"/>
        ` : `
          <path d="M11 18 C11 18 9 12 8 4" stroke="${cfg.color}" stroke-width="1.5"
            stroke-linecap="round" opacity="0.5"/>
          <path d="M19 18 C19 18 21 12 22 4" stroke="${cfg.color}" stroke-width="1.5"
            stroke-linecap="round" opacity="0.5"/>
        `}

        <!-- Crown (main tooth body) -->
        <rect x="7" y="${isUpper ? 12 : 19}" width="16" height="20"
          rx="3"
          fill="${condition === 'missing' ? 'none' : cfg.fill}"
          stroke="${cfg.color}"
          stroke-width="${isSelected ? 2.5 : 1.5}"
          ${condition === 'missing' ? 'stroke-dasharray="3 2"' : ''}
          ${condition === 'extraction' ? 'opacity="0.4"' : ''}/>

        <!-- Condition indicator dot (for non-healthy teeth) -->
        ${hasCrown ? `
          <circle cx="15" cy="${isUpper ? 22 : 29}" r="3"
            fill="${cfg.dot}" opacity="0.85"/>
        ` : ''}

        <!-- Selection ring -->
        ${isSelected ? `
          <rect x="5" y="${isUpper ? 10 : 17}" width="20" height="24"
            rx="4" fill="none" stroke="var(--navy-400)" stroke-width="2"
            stroke-dasharray="4 2"/>
        ` : ''}
      </svg>

      <!-- Status dot -->
      <div style="
        width:6px;height:6px;border-radius:50%;
        background:${condition === 'healthy' ? 'transparent' : cfg.dot};
        border:${condition === 'healthy' ? '1.5px solid var(--border)' : 'none'};
        margin-top:1px;">
      </div>
    </div>`;
}

function selectTooth(num) {
  selectedTooth = num;

  // Re-render all teeth to reflect selection
  document.querySelectorAll('.tooth-item').forEach(item => {
    const n = parseInt(item.dataset.tooth);
    item.classList.toggle('selected', n === num);

    // Update selection ring in SVG
    const ring = item.querySelector('[stroke-dasharray="4 2"]');
    if (n === num && !ring) {
      // Will be rerendered
    }
  });

  renderToothPanel(num);
}

function renderToothPanel(num) {
  const record    = chartData[num] || {};
  const condition = record.condition || 'healthy';
  const cfg       = CONDITIONS[condition] || CONDITIONS.healthy;
  const jaw       = UPPER.includes(num) ? 'Upper' : 'Lower';
  const pos       = getToothPosition(num);
  const user      = getCurrentUserData();

  document.getElementById('panel-title').textContent = `Tooth #${num}`;

  document.getElementById('panel-body').innerHTML = `
    <!-- Current status -->
    <div style="
      display:inline-flex;align-items:center;gap:8px;
      padding:6px 14px;border-radius:var(--radius-full);
      background:${cfg.fill || '#f8fafc'};
      border:1.5px solid ${cfg.color};
      margin-bottom:20px;">
      <span style="width:10px;height:10px;border-radius:50%;
                   background:${cfg.dot};flex-shrink:0;"></span>
      <span style="font-weight:700;font-size:var(--size-sm);color:${cfg.color};">
        ${cfg.label}
      </span>
    </div>

    <!-- Position info -->
    <div style="
      display:flex;gap:10px;margin-bottom:20px;
      font-size:var(--size-xs);color:var(--text-muted);">
      <span style="
        padding:3px 8px;background:var(--slate-100);
        border-radius:var(--radius-md);">
        ${jaw} jaw
      </span>
      <span style="
        padding:3px 8px;background:var(--slate-100);
        border-radius:var(--radius-md);">
        ${pos}
      </span>
    </div>

    ${record.treatment ? `
      <div style="margin-bottom:14px;">
        <div style="font-size:var(--size-xs);font-weight:700;text-transform:uppercase;
                    letter-spacing:.08em;color:var(--text-muted);margin-bottom:5px;">
          Treatment
        </div>
        <div style="font-size:var(--size-sm);color:var(--text-primary);">
          ${record.treatment}
        </div>
      </div>` : ''}

    ${record.notes ? `
      <div style="margin-bottom:14px;">
        <div style="font-size:var(--size-xs);font-weight:700;text-transform:uppercase;
                    letter-spacing:.08em;color:var(--text-muted);margin-bottom:5px;">
          Notes
        </div>
        <div style="font-size:var(--size-sm);color:var(--text-secondary);line-height:1.5;">
          ${record.notes}
        </div>
      </div>` : ''}

    ${record.doctor ? `
      <div style="margin-bottom:14px;">
        <div style="font-size:var(--size-xs);font-weight:700;text-transform:uppercase;
                    letter-spacing:.08em;color:var(--text-muted);margin-bottom:5px;">
          Doctor
        </div>
        <div style="font-size:var(--size-sm);">Dr. ${record.doctor}</div>
      </div>` : ''}

    ${record.date ? `
      <div style="margin-bottom:20px;">
        <div style="font-size:var(--size-xs);font-weight:700;text-transform:uppercase;
                    letter-spacing:.08em;color:var(--text-muted);margin-bottom:5px;">
          Date
        </div>
        <div style="font-size:var(--size-sm);">${record.date}</div>
      </div>` : ''}

    <!-- Edit form -->
    ${patientId ? `
      <div style="border-top:1px solid var(--border);padding-top:20px;">
        <div style="font-size:var(--size-sm);font-weight:700;margin-bottom:14px;">
          Update Record
        </div>

        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label">Condition</label>
          <select id="tooth-condition" class="form-control">
            ${Object.entries(CONDITIONS).map(([key, c]) =>
              `<option value="${key}" ${condition === key ? 'selected' : ''}>${c.label}</option>`
            ).join('')}
          </select>
        </div>

        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label">Treatment Performed</label>
          <input type="text" id="tooth-treatment" class="form-control"
            value="${record.treatment || ''}"
            placeholder="e.g. Composite filling" />
        </div>

        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label">Doctor</label>
          <input type="text" id="tooth-doctor" class="form-control"
            value="${record.doctor || user?.name || ''}"
            placeholder="Dr. Smith" />
        </div>

        <div class="form-group" style="margin-bottom:12px;">
          <label class="form-label">Date</label>
          <input type="date" id="tooth-date" class="form-control"
            value="${record.date || todayISO()}" />
        </div>

        <div class="form-group" style="margin-bottom:16px;">
          <label class="form-label">Clinical Notes</label>
          <textarea id="tooth-notes" class="form-control" rows="3"
            placeholder="Observations, measurements…">${record.notes || ''}</textarea>
        </div>

        <button class="btn btn-accent w-full" id="save-tooth-btn">
          <span id="save-tooth-text">Save Tooth Record</span>
          <div class="spinner spinner-sm hidden" id="save-tooth-spinner"
            style="border-top-color:var(--navy-900);border-color:rgba(0,0,0,.2);"></div>
        </button>
      </div>
    ` : `
      <div style="
        padding:12px;background:var(--amber-100);border-radius:var(--radius-md);
        font-size:var(--size-xs);color:#92400e;">
        ⚠️ Open this chart from a patient's profile to edit tooth records.
      </div>`}
  `;

  if (patientId) {
    document.getElementById('save-tooth-btn')?.addEventListener('click', () => saveTooth(num));
  }
}

async function saveTooth(num) {
  const condition = document.getElementById('tooth-condition').value;
  const treatment = document.getElementById('tooth-treatment').value.trim();
  const doctor    = document.getElementById('tooth-doctor').value.trim();
  const date      = document.getElementById('tooth-date').value;
  const notes     = document.getElementById('tooth-notes').value.trim();

  const saveBtn   = document.getElementById('save-tooth-btn');
  const saveTxt   = document.getElementById('save-tooth-text');
  const saveSpin  = document.getElementById('save-tooth-spinner');

  saveBtn.disabled        = true;
  saveTxt.textContent     = 'Saving…';
  saveSpin.classList.remove('hidden');

  try {
    await saveToothRecord(patientId, num, { condition, treatment, doctor, date, notes });

    // Update local cache
    chartData[num] = { condition, treatment, doctor, date, notes };

    // Re-render diagram and panel
    renderDiagram();

    // Re-attach click handlers (they got replaced)
    document.querySelectorAll('.tooth-item').forEach(item => {
      item.addEventListener('click', () => selectTooth(parseInt(item.dataset.tooth)));
    });

    // Mark selected
    const newItem = document.querySelector(`[data-tooth="${num}"]`);
    if (newItem) newItem.classList.add('selected');

    renderToothPanel(num);
    showToast(`Tooth #${num} record saved.`, 'success');
  } catch (err) {
    showToast('Save failed: ' + err.message, 'error');
    saveBtn.disabled    = false;
    saveTxt.textContent = 'Save Tooth Record';
    saveSpin.classList.add('hidden');
  }
}

function attachLegendFilter() {
  document.getElementById('condition-legend').addEventListener('click', e => {
    const pill = e.target.closest('.legend-pill');
    if (!pill) return;
    const condition = pill.dataset.condition;

    document.querySelectorAll('.tooth-item').forEach(item => {
      const num    = parseInt(item.dataset.tooth);
      const record = chartData[num] || {};
      const cond   = record.condition || 'healthy';
      if (!condition || cond === condition) {
        item.style.opacity = '1';
        item.style.pointerEvents = '';
      } else {
        item.style.opacity = '0.2';
        item.style.pointerEvents = 'none';
      }
    });
  });
}

function getToothPosition(num) {
  const names = {
    1:'Upper Right 3rd Molar',2:'Upper Right 2nd Molar',3:'Upper Right 1st Molar',
    4:'Upper Right 2nd Premolar',5:'Upper Right 1st Premolar',6:'Upper Right Canine',
    7:'Upper Right Lateral Incisor',8:'Upper Right Central Incisor',
    9:'Upper Left Central Incisor',10:'Upper Left Lateral Incisor',
    11:'Upper Left Canine',12:'Upper Left 1st Premolar',13:'Upper Left 2nd Premolar',
    14:'Upper Left 1st Molar',15:'Upper Left 2nd Molar',16:'Upper Left 3rd Molar',
    17:'Lower Left 3rd Molar',18:'Lower Left 2nd Molar',19:'Lower Left 1st Molar',
    20:'Lower Left 2nd Premolar',21:'Lower Left 1st Premolar',22:'Lower Left Canine',
    23:'Lower Left Lateral Incisor',24:'Lower Left Central Incisor',
    25:'Lower Right Central Incisor',26:'Lower Right Lateral Incisor',
    27:'Lower Right Canine',28:'Lower Right 1st Premolar',29:'Lower Right 2nd Premolar',
    30:'Lower Right 1st Molar',31:'Lower Right 2nd Molar',32:'Lower Right 3rd Molar',
  };
  return names[num] || `Tooth #${num}`;
}
