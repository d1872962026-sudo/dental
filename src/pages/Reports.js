/**
 * ============================================================
 * REPORTS PAGE — src/pages/Reports.js
 * Phase 11: Analytics and reporting dashboard
 * ============================================================
 */
const role = localStorage.getItem("role");

if (role === "receptionist") {
  document.body.innerHTML = "<h2 style='text-align:center;margin-top:100px'>ليس لديك صلاحية لرؤية هذه الصفحة</h2>";
  throw new Error("Access denied");
}
import { getRevenueByMonth, getInvoices } from '../services/invoiceService.js';
import { t, getLang } from '../utils/i18n.js';
import { getPatientCount }                from '../services/patientService.js';
import { getAppointments }                from '../services/appointmentService.js';
import { formatCurrency, formatDate,
         chartColor }                     from '../utils/helpers.js';

export async function render(container) {
  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Reports & Analytics</h1>
          <p class="page-subtitle">Financial summaries and clinic performance metrics</p>
        </div>
        <button class="btn btn-outline" onclick="window.print()">🖨 Export / Print</button>
      </div>

      <div id="reports-content">
        <div class="loading-screen" style="min-height:400px;">
          <div class="spinner spinner-lg"></div>
          <span class="loading-text">Loading report data…</span>
        </div>
      </div>
    </div>
  `;

  try {
    const [monthlyData, invoices, patientCount, appointments] = await Promise.all([
      getRevenueByMonth(),
      getInvoices(),
      getPatientCount(),
      getAppointments(),
    ]);

    renderReports(container.querySelector('#reports-content'), {
      monthlyData, invoices, patientCount, appointments
    });
  } catch (err) {
    container.querySelector('#reports-content').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <div class="empty-state-title">Could not load reports</div>
        <div class="empty-state-desc">${err.message}</div>
      </div>`;
  }
}

function renderReports(el, { monthlyData, invoices, patientCount, appointments }) {
  // Computed metrics
  const totalRevenue = invoices.reduce((s, i) => s + (i.paidAmount  || 0), 0);
  const totalBilled  = invoices.reduce((s, i) => s + (i.totalCost   || 0), 0);
  const outstanding  = invoices.reduce((s, i) => s + (i.remainingAmount || 0), 0);
  const collectionRate = totalBilled > 0 ? ((totalRevenue / totalBilled) * 100).toFixed(1) : 0;

  const maxRev = Math.max(...monthlyData.map(d => d.revenue), 1);

  // Treatment frequency
  const treatFreq = {};
  invoices.forEach(inv => {
    (inv.treatments || []).forEach(t => {
      treatFreq[t.name] = (treatFreq[t.name] || 0) + 1;
    });
  });
  const topTreatments = Object.entries(treatFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  // Appointment status breakdown
  const apptStatus = {};
  appointments.forEach(a => {
    const s = a.status || 'unknown';
    apptStatus[s] = (apptStatus[s] || 0) + 1;
  });

  el.innerHTML = `
    <!-- KPI Cards -->
    <div class="stats-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr));
         margin-bottom:24px;">
      ${kpi('Total Revenue',       formatCurrency(totalRevenue), 'teal',  '💰')}
      ${kpi('Total Billed',        formatCurrency(totalBilled),  'navy',  '📄')}
      ${kpi('Outstanding',         formatCurrency(outstanding),  'rose',  '⚠')}
      ${kpi('Collection Rate',     collectionRate + '%',         'gold',  '📊')}
      ${kpi('Total Patients',      patientCount,                 'navy',  '👥')}
      ${kpi('Total Appointments',  appointments.length,          'amber', '📅')}
    </div>

    <!-- Revenue Chart + Treatment Breakdown -->
    <div style="display:grid;grid-template-columns:1.5fr 1fr;gap:24px;margin-bottom:24px;">

      <!-- Monthly Revenue Chart -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Monthly Revenue</span>
          <span style="font-size:var(--size-xs);color:var(--text-muted);">Last 6 months</span>
        </div>
        <div class="card-body">
          <div class="bar-chart" style="height:220px;align-items:flex-end;gap:16px;">
            ${monthlyData.map((d, i) => {
              const pct   = Math.max((d.revenue / maxRev) * 100, 2);
              const color = chartColor(i);
              return `
                <div class="chart-bar-wrap">
                  <div class="chart-bar-value">${d.revenue > 0 ? formatCurrency(d.revenue) : ''}</div>
                  <div class="chart-bar" style="height:${pct}%;background:${color};"></div>
                  <div class="chart-bar-label">${d.label}</div>
                </div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Treatment Frequency -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Top Treatments</span>
        </div>
        <div class="card-body">
          ${topTreatments.length ? topTreatments.map(([name, count], i) => {
            const max = topTreatments[0][1];
            const pct = Math.max((count / max) * 100, 4);
            return `
              <div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;
                            font-size:var(--size-sm);margin-bottom:5px;">
                  <span style="font-weight:500;">${name}</span>
                  <span style="color:var(--text-muted);font-weight:700;">${count}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill"
                    style="width:${pct}%;background:${chartColor(i)};"></div>
                </div>
              </div>`;
          }).join('') : `<p style="color:var(--text-muted);">No treatment data yet.</p>`}
        </div>
      </div>
    </div>

    <!-- Appointment Status + Invoices Table -->
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:24px;">

      <!-- Appointment Status Breakdown -->
      <div class="card">
        <div class="card-header"><span class="card-title">Appointment Status</span></div>
        <div class="card-body">
          ${Object.entries(apptStatus).map(([status, count], i) => `
            <div style="display:flex;align-items:center;justify-content:space-between;
                        padding:10px 0;border-bottom:1px solid var(--slate-100);">
              <div style="display:flex;align-items:center;gap:8px;">
                <div style="width:10px;height:10px;border-radius:50%;
                            background:${chartColor(i)};flex-shrink:0;"></div>
                <span style="font-size:var(--size-sm);text-transform:capitalize;">
                  ${status}
                </span>
              </div>
              <span style="font-weight:700;font-size:var(--size-sm);">${count}</span>
            </div>`).join('') || '<p style="color:var(--text-muted);">No appointments yet.</p>'}
        </div>
      </div>

      <!-- Recent Invoices -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Recent Invoices</span>
          <button class="btn btn-sm btn-outline"
            onclick="window._navigate('invoices')">View All</button>
        </div>
        <div style="overflow-x:auto;">
          <table>
            <thead><tr>
              <th>Patient</th><th>Date</th><th>Total</th>
              <th>Paid</th><th>Status</th>
            </tr></thead>
            <tbody>
              ${invoices.slice(0, 8).map(inv => `
                <tr>
                  <td style="font-weight:500;">${inv.patientName || '—'}</td>
                  <td style="color:var(--text-muted);">${formatDate(inv.createdAt)}</td>
                  <td>${formatCurrency(inv.totalCost)}</td>
                  <td style="color:var(--teal-700);font-weight:600;">
                    ${formatCurrency(inv.paidAmount)}
                  </td>
                  <td>
                    <span class="badge badge-${inv.status === 'paid' ? 'success'
                      : inv.status === 'partial' ? 'warning' : 'danger'}">
                      ${inv.status}
                    </span>
                  </td>
                </tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);">No invoices.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function kpi(label, value, theme, icon) {
  return `
    <div class="stat-card">
      <div class="stat-icon-wrap ${theme}">${icon}</div>
      <div class="stat-info">
        <div class="stat-label">${label}</div>
        <div class="stat-value" style="font-size:var(--size-xl);">${value}</div>
      </div>
    </div>`;
}
