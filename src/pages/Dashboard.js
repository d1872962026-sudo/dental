/**
 * DASHBOARD PAGE — src/pages/Dashboard.js
 * Phase 3 + Arabic i18n support
 */

import { getPatientCount, getRecentPatients } from '../services/patientService.js';
import { getTodayAppointments, getAppointmentCount } from '../services/appointmentService.js';
import { getDailyRevenue, getMonthlyRevenue, getRevenueByMonth } from '../services/invoiceService.js';
import { formatCurrency, formatDate, statusBadge, getInitials, avatarColor } from '../utils/helpers.js';
import { t, getLang } from '../utils/i18n.js';

export async function render(container) {
  const now  = new Date();
  const hour = now.getHours();
  const isAr = getLang() === 'ar';

  const greeting = hour < 12
    ? t('dash.greeting.morning')
    : hour < 17
    ? t('dash.greeting.afternoon')
    : t('dash.greeting.evening');

  const dateStr = now.toLocaleDateString(isAr ? 'ar-SA' : 'en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">${greeting} 👋</h1>
          <p class="page-subtitle">${dateStr}</p>
        </div>
        <button class="btn btn-accent" onclick="window._navigate('appointments')">
          ${t('dash.new_appt')}
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-grid" id="stats-grid">
        ${[1,2,3,4].map(() => `
          <div class="stat-card">
            <div class="stat-icon-wrap navy skeleton" style="width:52px;height:52px;border-radius:var(--radius-lg);"></div>
            <div class="stat-info">
              <div class="skeleton" style="height:12px;width:80px;margin-bottom:8px;"></div>
              <div class="skeleton" style="height:28px;width:60px;"></div>
            </div>
          </div>`).join('')}
      </div>

      <!-- Two columns -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">

        <!-- Today appointments -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${t('dash.todays_appts')}</span>
            <button class="btn btn-sm btn-outline" onclick="window._navigate('appointments')">
              ${t('dash.view_all')}
            </button>
          </div>
          <div class="card-body" id="today-appts" style="padding:0;">
            <div class="loading-screen" style="min-height:120px;">
              <div class="spinner"></div>
            </div>
          </div>
        </div>

        <!-- Recent patients -->
        <div class="card">
          <div class="card-header">
            <span class="card-title">${t('dash.recent_patients')}</span>
            <button class="btn btn-sm btn-outline" onclick="window._navigate('patients')">
              ${t('dash.view_all')}
            </button>
          </div>
          <div class="card-body" id="recent-patients" style="padding:0;">
            <div class="loading-screen" style="min-height:120px;">
              <div class="spinner"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue Chart -->
      <div class="card" style="margin-top:24px;">
        <div class="card-header">
          <span class="card-title">${t('dash.revenue_chart')}</span>
          <span style="font-size:var(--size-xs);color:var(--text-muted);">${isAr ? 'آخر 6 أشهر' : 'Last 6 months'}</span>
        </div>
        <div class="card-body" id="revenue-chart">
          <div class="loading-screen" style="min-height:180px;"><div class="spinner"></div></div>
        </div>
      </div>
    </div>`;

  // Load all data in parallel
  await Promise.allSettled([
    loadStats(),
    loadTodayAppointments(),
    loadRecentPatients(),
    loadRevenueChart(),
  ]);
}

async function loadStats() {
  const today = new Date().toISOString().split('T')[0];
  try {
    const [patients, appts, daily, monthly] = await Promise.all([
      getPatientCount(),
      getAppointmentCount(today),
      getDailyRevenue(),
      getMonthlyRevenue(),
    ]);

    document.getElementById('stats-grid').innerHTML = `
      ${stat('👥', 'navy',  t('dash.total_patients'),  patients, '')}
      ${stat('📅', 'gold',  t('dash.appts_today'),     appts,    '')}
      ${stat('💰', 'teal',  t('dash.daily_revenue'),   formatCurrency(daily), '')}
      ${stat('📊', 'amber', t('dash.monthly_revenue'), formatCurrency(monthly), '')}`;
  } catch {
    document.getElementById('stats-grid').innerHTML = `
      ${stat('👥','navy', t('dash.total_patients'),  '—','')}
      ${stat('📅','gold', t('dash.appts_today'),     '—','')}
      ${stat('💰','teal', t('dash.daily_revenue'),   '—','')}
      ${stat('📊','amber',t('dash.monthly_revenue'), '—','')}`;
  }
}

function stat(icon, theme, label, value, delta) {
  return `
    <div class="stat-card">
      <div class="stat-icon-wrap ${theme}">${icon}</div>
      <div class="stat-info">
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
        ${delta ? `<span class="stat-delta flat">${delta}</span>` : ''}
      </div>
    </div>`;
}

async function loadTodayAppointments() {
  const el = document.getElementById('today-appts');
  try {
    const appts = await getTodayAppointments();
    if (!appts.length) {
      el.innerHTML = `<div class="empty-state" style="padding:32px 16px;">
        <div class="empty-state-icon">📅</div>
        <div class="empty-state-title">${t('dash.no_appts')}</div>
      </div>`;
      return;
    }
    el.innerHTML = appts.slice(0,6).map(a => `
      <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;
        border-bottom:1px solid var(--slate-100);cursor:pointer;"
        onclick="window._navigate('appointments')">
        <div style="background:var(--navy-50);color:var(--navy-700);border-radius:var(--radius-md);
          padding:4px 8px;font-size:var(--size-xs);font-weight:700;white-space:nowrap;flex-shrink:0;">
          ${a.time || '—'}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:var(--size-sm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${a.patientName || '—'}
          </div>
          <div style="font-size:var(--size-xs);color:var(--text-muted);">${a.doctor || '—'}</div>
        </div>
        ${statusBadge(a.status)}
      </div>`).join('');
  } catch (e) {
    el.innerHTML = `<p style="padding:20px;color:var(--text-muted);font-size:var(--size-sm);">${e.message}</p>`;
  }
}

async function loadRecentPatients() {
  const el = document.getElementById('recent-patients');
  try {
    const patients = await getRecentPatients(5);
    if (!patients.length) {
      el.innerHTML = `<div class="empty-state" style="padding:32px 16px;">
        <div class="empty-state-icon">👥</div>
        <div class="empty-state-title">${t('empty.no_data')}</div>
      </div>`;
      return;
    }
    el.innerHTML = patients.map(p => {
      const [bg, fg] = avatarColor(p.name || '');
      return `
        <div style="display:flex;align-items:center;gap:12px;padding:12px 20px;
          border-bottom:1px solid var(--slate-100);cursor:pointer;"
          onclick="window._navigate('patient-profile',{id:'${p.id}'})">
          <div class="patient-avatar" style="background:${bg};color:${fg};">
            ${getInitials(p.name)}
          </div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:600;font-size:var(--size-sm);">${p.name || '—'}</div>
            <div style="font-size:var(--size-xs);color:var(--text-muted);">${p.phone || '—'}</div>
          </div>
          <div style="font-size:var(--size-xs);color:var(--text-muted);">${formatDate(p.createdAt)}</div>
        </div>`}).join('');
  } catch (e) {
    el.innerHTML = `<p style="padding:20px;color:var(--text-muted);font-size:var(--size-sm);">${e.message}</p>`;
  }
}

async function loadRevenueChart() {
  const el  = document.getElementById('revenue-chart');
  const isAr = getLang() === 'ar';
  try {
    const data   = await getRevenueByMonth();
    const maxRev = Math.max(...data.map(d => d.revenue), 1);

    const COLORS = ['#163058','#c48a00','#0e7e72','#9e6e00','#2c5890','#12a090'];

    el.innerHTML = `
      <div class="bar-chart" style="height:200px;align-items:flex-end;gap:12px;padding-bottom:28px;">
        ${data.map((d, i) => {
          const pct = Math.max((d.revenue / maxRev) * 100, 2);
          return `
            <div class="chart-bar-wrap">
              <div class="chart-bar-value" style="font-size:10px;color:var(--text-muted);margin-bottom:4px;">
                ${d.revenue > 0 ? formatCurrency(d.revenue) : ''}
              </div>
              <div class="chart-bar" style="height:${pct}%;background:${COLORS[i]};border-radius:4px 4px 0 0;width:100%;"></div>
              <div class="chart-bar-label" style="margin-top:6px;">${d.label}</div>
            </div>`;
        }).join('')}
      </div>`;
  } catch {
    el.innerHTML = `<p style="color:var(--text-muted);font-size:var(--size-sm);">${t('err.try_again')}</p>`;
  }
}
