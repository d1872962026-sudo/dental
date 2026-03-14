/**
 * LOGIN PAGE — src/pages/Login.js
 * Full Arabic/English support
 */

import { signIn, resetPassword } from '../services/authService.js';
import { showToast }             from '../utils/toast.js';
import { t, getLang, setLang, applyLang } from '../utils/i18n.js';

export function renderLogin(container) {
  const isAr = getLang() === 'ar';

  container.innerHTML = `
    <div class="auth-shell">
      <!-- Left Branding Panel -->
      <div class="auth-left">
        <div class="auth-left-bg"></div>
        <div class="auth-left-grid"></div>
        <div class="auth-branding">
          <div class="auth-logo-wrap">
            <div class="auth-logo">🦷</div>
            <div>
              <div class="auth-brand-name">${t('brand.name')}</div>
              <div class="auth-brand-tag">${t('brand.tagline')}</div>
            </div>
          </div>
          <h1 class="auth-headline">
            ${isAr ? 'نظام إدارة<br><span>لعيادة الأسنان</span><br>الاحترافي' : 'Modern Dental<br><span>Clinic</span><br>Management'}
          </h1>
          <p class="auth-desc">
            ${isAr
              ? 'نظام متكامل لإدارة العيادات الأسنان — المرضى، المواعيد، الأشعة، الفواتير، ومخطط الأسنان في منصة واحدة.'
              : 'A complete digital solution for dental clinics — patients, appointments, x-rays, invoices, and dental charting.'}
          </p>
          <div class="auth-features">
            ${feat('🦷', isAr ? 'مخطط أسنان تفاعلي لـ 32 سناً' : 'Interactive 32-tooth dental charting')}
            ${feat('📅', isAr ? 'جدولة المواعيد الذكية' : 'Smart appointment scheduling')}
            ${feat('💰', isAr ? 'نظام الفواتير والمدفوعات' : 'Full invoicing and payment tracking')}
            ${feat('🩻', isAr ? 'إدارة صور الأشعة السينية' : 'X-Ray image management')}
            ${feat('📊', isAr ? 'تقارير الإيرادات والتحليلات' : 'Revenue reports and analytics')}
            ${feat('🔒', isAr ? 'تحكم في الصلاحيات حسب الدور' : 'Role-based access control')}
          </div>
        </div>
      </div>

      <!-- Right Login Form -->
      <div class="auth-right">
        <div class="auth-form-wrap">

          <!-- Language toggle -->
          <div style="display:flex;justify-content:flex-end;margin-bottom:24px;">
            <button id="login-lang-btn" class="lang-toggle-btn">
              <span class="lang-flag">${isAr ? '🇺🇸' : '🇸🇦'}</span>
              ${isAr ? 'English' : 'عربي'}
            </button>
          </div>

          <div class="auth-form-header">
            <h2 class="auth-form-title">${t('login.welcome')}</h2>
            <p class="auth-form-subtitle">${t('login.subtitle')}</p>
          </div>

          <div id="login-error" class="hidden" style="
            background:var(--rose-100);border:1px solid var(--rose-400);
            color:var(--rose-700);padding:12px 16px;border-radius:var(--radius-lg);
            font-size:var(--size-sm);margin-bottom:20px;
            display:flex;align-items:center;gap:8px;">
            <span>⚠</span><span id="login-error-text"></span>
          </div>

          <form class="auth-form" id="login-form" novalidate>
            <div class="form-group">
              <label class="form-label" for="login-email">${t('login.email')}</label>
              <input type="email" id="login-email" class="form-control"
                placeholder="doctor@clinic.com" autocomplete="email" required>
            </div>

            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <label class="form-label" style="margin-bottom:0;">${t('login.password')}</label>
                <button type="button" id="forgot-password-btn"
                  style="background:none;border:none;color:var(--navy-500);font-size:var(--size-sm);cursor:pointer;font-weight:600;padding:0;">
                  ${t('login.forgot')}
                </button>
              </div>
              <div style="position:relative;">
                <input type="password" id="login-password" class="form-control"
                  placeholder="••••••••" autocomplete="current-password" required
                  style="padding-${isAr?'right':'right'}:48px;">
                <button type="button" id="toggle-password" style="
                  position:absolute;${isAr?'left':'right'}:14px;top:50%;
                  transform:translateY(-50%);background:none;border:none;
                  cursor:pointer;color:var(--text-muted);font-size:var(--size-sm);font-weight:600;">
                  ${t('login.show')}
                </button>
              </div>
            </div>

            <button type="submit" class="btn btn-primary btn-lg w-full" id="login-btn" style="margin-top:8px;">
              <span id="login-btn-text">${t('login.btn')}</span>
              <div class="spinner spinner-sm hidden" id="login-spinner"
                style="border-color:rgba(255,255,255,0.3);border-top-color:white;"></div>
            </button>
          </form>

          <!-- reception accounts -->
          <div class="auth-form-footer">
            <div class="demo-accounts-title">${t('login.demo')}</div>
           <button class="demo-account-btn" data-email="s@gmail.com" data-pass="s12345">
           <div>
                           <span class="demo-account-role">${t('role.receptionist')}</span>
                           <span style="color:var(--text-muted);">receptionist ايميل </span>
                         </div>
          </div>
        </div>
      </div>
    </div>`;

  attachEvents();
}

function feat(icon, text) {
  return `<div class="auth-feature"><div class="auth-feature-icon">${icon}</div><span class="auth-feature-text">${text}</span></div>`;
}

function attachEvents() {
  const form      = document.getElementById('login-form');
  const emailEl   = document.getElementById('login-email');
  const passEl    = document.getElementById('login-password');
  const errorEl   = document.getElementById('login-error');
  const errorText = document.getElementById('login-error-text');
  const btn       = document.getElementById('login-btn');
  const btnText   = document.getElementById('login-btn-text');
  const spinner   = document.getElementById('login-spinner');

  // Language toggle
  document.getElementById('login-lang-btn')?.addEventListener('click', () => {
    const newLang = getLang() === 'ar' ? 'en' : 'ar';
    setLang(newLang);
    applyLang(newLang);
    window.location.reload();
  });

  // Show/hide password
  document.getElementById('toggle-password').addEventListener('click', function() {
    const isText = passEl.type === 'text';
    passEl.type  = isText ? 'password' : 'text';
    this.textContent = isText ? t('login.show') : t('login.hide');
  });

  // Demo fill
  document.querySelectorAll('.demo-account-btn').forEach(b => {
    b.addEventListener('click', () => {
      emailEl.value = b.dataset.email;
      passEl.value  = b.dataset.pass;
      hideError();
    });
  });

  // Forgot password
  document.getElementById('forgot-password-btn').addEventListener('click', async () => {
    const email = emailEl.value.trim();
    if (!email) { showError(t('login.err.invalid')); return; }
    try {
      await resetPassword(email);
      showToast(t('login.reset_sent'), 'success');
    } catch (err) {
      showError(getErrMsg(err));
    }
  });

  // Submit
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError();
    const email    = emailEl.value.trim();
    const password = passEl.value;
    if (!email || !password) { showError(t('login.err.general')); return; }

    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setLoading(false);
      showError(getErrMsg(err));
    }
  });

  function showError(msg) {
    errorText.textContent = msg;
    errorEl.classList.remove('hidden');
    errorEl.style.display = 'flex';
  }
  function hideError() {
    errorEl.classList.add('hidden');
    errorEl.style.display = 'none';
  }
  function setLoading(on) {
    btn.disabled = on;
    btnText.textContent = on ? t('login.loading') : t('login.btn');
    spinner.classList.toggle('hidden', !on);
  }
  function getErrMsg(err) {
    const map = {
      'auth/user-not-found':       t('login.err.no_user'),
      'auth/wrong-password':       t('login.err.wrong_pass'),
      'auth/invalid-email':        t('login.err.invalid'),
      'auth/user-disabled':        t('login.err.disabled'),
      'auth/too-many-requests':    t('login.err.many_tries'),
      'auth/network-request-failed': t('login.err.network'),
      'auth/invalid-credential':   t('login.err.wrong_pass'),
    };
    return map[err.code] || t('login.err.general');
  }
}
