/**
 * APP.JS — Main Application Entry Point & Router
 * With Arabic/English i18n support
 */

import { onAuthStateChanged }            from './services/authService.js';
import { getUnreadCount }                from './services/notificationService.js';
import { renderSidebar, initSidebar,
         setActiveNav, updateNotifBadge } from './components/Sidebar.js';
import { renderTopbar, initTopbar,
         updateTopbarTitle, showNotifDot } from './components/Topbar.js';
import { getLang, applyLang }            from './utils/i18n.js';

// Apply saved language immediately
applyLang(getLang());
const role = localStorage.getItem("role")
// ── Page Registry ────────────────────────────────────────────
const PAGES = {
  'dashboard':       () => import('./pages/Dashboard.js'),
  'patients':        () => import('./pages/Patients.js'),
  'patient-profile': () => import('./pages/PatientProfile.js'),
  'appointments':    () => import('./pages/Appointments.js'),
  'dental-chart':    () => import('./pages/DentalChart.js'),
  'treatment-plans': () => import('./pages/TreatmentPlans.js'),
  'xrays':           () => import('./pages/XRays.js'),
  'invoices':        () => import('./pages/Invoices.js'),
  'reports': () => {
  const role = localStorage.getItem("role");

  if (role === "receptionist") {
    alert("ليس لديك صلاحية لرؤية التقارير");
    window.location.hash = "/#dashboard";
    return;
  }
  return import('./pages/Reports.js');
},
  'notifications':   () => import('./pages/Notifications.js'),
  'settings':        () => import('./pages/Settings.js'),
};

let currentPage   = 'dashboard';
let currentParams = {};

export async function navigate(page, params = {}) {
  if (!PAGES[page]) page = 'dashboard';
  currentPage   = page;
  currentParams = params;

  const hash = params.id ? `#${page}/${params.id}` : `#${page}`;
  if (location.hash !== hash) history.pushState({ page, params }, '', hash);

  setActiveNav(page);
  updateTopbarTitle(page);

  const content = document.getElementById('page-content');
  if (!content) return;

  content.innerHTML = `
    <div class="loading-screen">
      <div class="spinner spinner-lg"></div>
    </div>`;

  try {
    const mod = await PAGES[page]();
    await mod.render(content, params);
  } catch (err) {
    console.error('[Router]', err);
    const isAr = getLang() === 'ar';
    content.innerHTML = `
      <div style="padding:60px;text-align:center">
        <div style="font-size:48px;margin-bottom:16px">⚠️</div>
        <h2 style="font-family:var(--font-display);margin-bottom:8px;">
          ${isAr ? 'فشل تحميل الصفحة' : 'Failed to load page'}
        </h2>
        <p style="color:var(--text-secondary)">${err.message}</p>
        <button class="btn btn-primary" style="margin-top:24px"
          onclick="window._navigate('dashboard')">
          ${isAr ? 'الرئيسية' : 'Dashboard'}
        </button>
      </div>`;
  }

  // Refresh notification badge
  try {
    const count = await getUnreadCount();
    updateNotifBadge(count);
    showNotifDot(count > 0);
  } catch { /* ignore */ }
}

function renderAppShell(userData) {
  const app = document.getElementById('app');
  app.innerHTML = `
    ${renderSidebar(userData)}
    <div class="main-wrapper" id="main-wrapper">
      ${renderTopbar('dashboard')}
      <main class="page-content" id="page-content"></main>
    </div>`;

  initSidebar(navigate);
  initTopbar(navigate);
  window._navigate = navigate;
}

function parseHash() {
  const raw   = location.hash.replace('#', '') || 'dashboard';
  const parts = raw.split('/');
  return { page: parts[0] || 'dashboard', params: parts[1] ? { id: parts[1] } : {} };
}

window.addEventListener('popstate', () => {
  const { page, params } = parseHash();
  navigate(page, params);
});

onAuthStateChanged(async (authState) => {
  if (authState) {
    renderAppShell(authState.userData);
    const { page, params } = parseHash();
    await navigate(page, params);
  } else {
    const { renderLogin } = await import('./pages/Login.js');
    const app = document.getElementById('app');
    app.innerHTML = '';
    renderLogin(app);
  }
});
