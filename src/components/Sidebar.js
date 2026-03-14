/**
 * SIDEBAR COMPONENT — src/components/Sidebar.js
 * Full Arabic/English support with RTL
 */

import { signOut }                      from '../services/authService.js';
import { getInitials, avatarColor }     from '../utils/helpers.js';
import { t, getLang, setLang, applyLang } from '../utils/i18n.js';

function getNavItems() {
  return [
    {
      group: t('nav.group.overview'),
      items: [
        { id: 'dashboard',       label: t('nav.dashboard'),       icon: iconDashboard() },
      ]
    },
    {
      group: t('nav.group.clinical'),
      items: [
        { id: 'patients',        label: t('nav.patients'),        icon: iconPatients() },
        { id: 'appointments',    label: t('nav.appointments'),    icon: iconCalendar() },
        { id: 'dental-chart',    label: t('nav.dental_chart'),    icon: iconTooth() },
        { id: 'treatment-plans', label: t('nav.treatment_plans'), icon: iconClipboard() },
        { id: 'xrays',           label: t('nav.xrays'),           icon: iconXray() },
      ]
    },
    {
      group: t('nav.group.finance'),
      items: [
        { id: 'invoices',        label: t('nav.invoices'),        icon: iconInvoice() },
        { id: 'reports',         label: t('nav.reports'),         icon: iconChart() },
      ]
    },
    {
      group: t('nav.group.system'),
      items: [
        { id: 'notifications',   label: t('nav.notifications'),   icon: iconBell(), badge: true },
        { id: 'settings',        label: t('nav.settings'),        icon: iconSettings() },
      ]
    },
  ];
}

export function renderSidebar(userData, activePage = 'dashboard') {
  const name     = userData?.name || userData?.email?.split('@')[0] || 'User';
  const rawRole  = userData?.role || 'staff';
  const roleLabel = rawRole === 'admin' ? t('role.admin')
    : rawRole === 'doctor' ? t('role.doctor')
    : rawRole === 'receptionist' ? t('role.receptionist')
    : rawRole;
  const initials = getInitials(name);
  const [bgColor, textColor] = avatarColor(name);

  const navHTML = getNavItems().map(group => `
    <div class="nav-group">
      <div class="nav-group-label">${group.group}</div>
      ${group.items.map(item => `
        <div class="nav-item ${activePage === item.id ? 'active' : ''}"
             data-page="${item.id}"
             role="button"
             tabindex="0"
             title="${item.label}">
          <span class="nav-item-icon">${item.icon}</span>
          <span class="nav-item-label">${item.label}</span>
          ${item.badge ? `<span class="nav-badge" id="notif-count" style="display:none">0</span>` : ''}
        </div>`).join('')}
    </div>`).join('');

  const isAr   = getLang() === 'ar';
  const langLabel = isAr ? 'English' : 'عربي';
  const langFlag  = isAr ? '🇺🇸' : '🇸🇦';

  return `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <div class="sidebar-logo">🦷</div>
        <div class="sidebar-brand-text">
          <div class="sidebar-brand-name">${t('brand.name')}</div>
          <div class="sidebar-brand-tag">${t('brand.tagline')}</div>
        </div>
      </div>

      <nav class="sidebar-nav" id="sidebar-nav">
        ${navHTML}
      </nav>

      <!-- Language Toggle -->
      <button class="sidebar-lang-btn" id="lang-toggle-btn" title="Switch Language">
        <span class="lang-icon">${langFlag}</span>
        <span class="nav-item-label">${langLabel}</span>
      </button>

      <div class="sidebar-footer">
        <div class="user-avatar" style="background:${bgColor};color:${textColor}">${initials}</div>
        <div class="user-info">
          <div class="user-name">${name}</div>
          <div class="user-role">${roleLabel}</div>
        </div>
        <button class="logout-btn" id="logout-btn" title="${t('topbar.logout')}">
          ${iconLogout()}
        </button>
      </div>
    </aside>`;
}

export function initSidebar(navigate) {
  // Navigation click
  document.getElementById('sidebar-nav')?.addEventListener('click', e => {
    const item = e.target.closest('.nav-item[data-page]');
    if (!item) return;
    navigate(item.dataset.page);
    setActiveNav(item.dataset.page);
  });

  // Keyboard nav
  document.getElementById('sidebar-nav')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const item = e.target.closest('.nav-item[data-page]');
      if (item) { navigate(item.dataset.page); e.preventDefault(); }
    }
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    const msg = getLang() === 'ar' ? 'هل تريد تسجيل الخروج؟' : 'Sign out?';
    if (confirm(msg)) await signOut();
  });

  // Language toggle
  document.getElementById('lang-toggle-btn')?.addEventListener('click', () => {
    const newLang = getLang() === 'ar' ? 'en' : 'ar';
    setLang(newLang);
    applyLang(newLang);
    // Re-render entire app shell
    window.location.reload();
  });
}

export function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
}

export function updateNotifBadge(count) {
  const badge = document.getElementById('notif-count');
  if (!badge) return;
  if (count > 0) {
    badge.textContent = count > 99 ? '99+' : count;
    badge.style.display = 'inline-flex';
  } else {
    badge.style.display = 'none';
  }
}

// ── SVG Icons ─────────────────────────────────────────────────
function iconDashboard() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
}
function iconPatients() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
}
function iconCalendar() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
}
function iconTooth() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M12 2C8.5 2 6 4.5 6 7c0 2 .5 3.5 1 5s1 4 1 6c0 1.5.5 2 1 2 1 0 1.5-1 2-3 .5 2 1 3 2 3 .5 0 1-.5 1-2 0-2 .5-4.5 1-6s1-3 1-5c0-2.5-2.5-5-6-5z"/></svg>`;
}
function iconClipboard() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></svg>`;
}
function iconXray() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h10M7 12h10M7 17h6"/><circle cx="18" cy="17" r="2" fill="currentColor" stroke="none"/></svg>`;
}
function iconInvoice() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`;
}
function iconChart() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polyline points="22,12 18,12 15,21 9,3 6,12 2,12"/></svg>`;
}
function iconBell() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;
}
function iconSettings() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;
}
function iconLogout() {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;
}
