/**
 * TOPBAR COMPONENT — src/components/Topbar.js
 * Full Arabic/English support
 */

import { t, getLang } from '../utils/i18n.js';

export function renderTopbar(activePage = 'dashboard') {
  const PAGE_TITLES = {
    'dashboard':       t('page.dashboard'),
    'patients':        t('page.patients'),
    'patient-profile': t('page.patient_profile'),
    'appointments':    t('page.appointments'),
    'dental-chart':    t('page.dental_chart'),
    'treatment-plans': t('page.treatment_plans'),
    'xrays':           t('page.xrays'),
    'invoices':        t('page.invoices'),
    'reports':         t('page.reports'),
    'notifications':   t('page.notifications'),
    'settings':        t('page.settings'),
  };

  const isAr = getLang() === 'ar';
  const now  = new Date();
  const date = now.toLocaleDateString(isAr ? 'ar-SA' : 'en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  return `
    <header class="topbar" id="topbar">
      <button class="topbar-toggle" id="sidebar-toggle" aria-label="Toggle sidebar">
        <span></span><span></span><span></span>
      </button>
      <div class="topbar-page-title" id="topbar-title">
        ${PAGE_TITLES[activePage] || t('page.dashboard')}
      </div>
      <div class="topbar-actions">
        <span class="topbar-date">${date}</span>
        <div class="topbar-divider"></div>
        <button class="topbar-icon-btn" id="notif-topbar-btn" title="${t('nav.notifications')}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span class="notif-badge hidden" id="topbar-notif-dot"></span>
        </button>
      </div>
    </header>`;
}

export function initTopbar(navigate) {
  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    document.getElementById('sidebar')?.classList.toggle('collapsed');
    document.getElementById('main-wrapper')?.classList.toggle('expanded');
  });
  document.getElementById('notif-topbar-btn')?.addEventListener('click', () => {
    navigate('notifications');
  });
}

export function updateTopbarTitle(page) {
  const PAGE_TITLES = {
    'dashboard':       t('page.dashboard'),
    'patients':        t('page.patients'),
    'patient-profile': t('page.patient_profile'),
    'appointments':    t('page.appointments'),
    'dental-chart':    t('page.dental_chart'),
    'treatment-plans': t('page.treatment_plans'),
    'xrays':           t('page.xrays'),
    'invoices':        t('page.invoices'),
    'reports':         t('page.reports'),
    'notifications':   t('page.notifications'),
    'settings':        t('page.settings'),
  };
  const el = document.getElementById('topbar-title');
  if (el) el.textContent = PAGE_TITLES[page] || '';
}

export function showNotifDot(show) {
  const dot = document.getElementById('topbar-notif-dot');
  if (dot) dot.classList.toggle('hidden', !show);
}
