/**
 * ============================================================
 * SETTINGS PAGE — src/pages/Settings.js
 * System configuration and user management
 * ============================================================
 */

import { getCurrentUserData, isAdmin,
         createUserProfile }        from '../services/authService.js';
import { auth }                     from '../firebase/firebase.js';
import { t, getLang } from '../utils/i18n.js';
import { createUserWithEmailAndPassword }
                                    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { showToast }                from '../utils/toast.js';
import { db }                       from '../firebase/firebase.js';
import { doc, getDoc, setDoc,
         serverTimestamp }          from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export async function render(container) {
  const user     = getCurrentUserData();
  const admin    = isAdmin();

  container.innerHTML = `
    <div>
      <div class="page-header">
        <div class="page-title-wrap">
          <h1 class="page-title">Settings</h1>
          <p class="page-subtitle">System configuration and account management</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:220px 1fr;gap:24px;align-items:start;">

        <!-- Settings Nav -->
        <div class="card">
          <div style="padding:8px;">
            ${settingsNavItem('profile',  '👤', 'My Profile',     true)}
            ${settingsNavItem('clinic',   '🏥', 'Clinic Info')}
            ${admin ? settingsNavItem('users', '👥', 'User Management') : ''}
            ${settingsNavItem('security', '🔒', 'Security')}
            ${settingsNavItem('about',    'ℹ',  'About')}
          </div>
        </div>

        <!-- Settings Content -->
        <div id="settings-content"></div>

      </div>
    </div>
  `;

  // Tab navigation
  document.querySelector('.settings-nav')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    document.querySelectorAll('[data-tab]').forEach(b => {
      b.style.background = 'transparent';
      b.style.color = 'var(--text-secondary)';
    });
    btn.style.background = 'var(--navy-50)';
    btn.style.color = 'var(--navy-700)';
    loadSettingsTab(btn.dataset.tab, user);
  });

  loadSettingsTab('profile', user);
}

function settingsNavItem(tab, icon, label, active = false) {
  return `
    <div class="settings-nav" style="padding:0;">
      <button data-tab="${tab}" style="
        display:flex;align-items:center;gap:10px;
        width:100%;padding:10px 12px;border:none;cursor:pointer;
        border-radius:var(--radius-md);text-align:left;
        font-size:var(--size-sm);font-weight:500;
        background:${active ? 'var(--navy-50)' : 'transparent'};
        color:${active ? 'var(--navy-700)' : 'var(--text-secondary)'};
        transition:all .1s;">
        <span style="font-size:16px;">${icon}</span>
        ${label}
      </button>
    </div>`;
}

async function loadSettingsTab(tab, user) {
  const el = document.getElementById('settings-content');

  switch (tab) {
    case 'profile':
      el.innerHTML = `
        <div class="card">
          <div class="card-header"><span class="card-title">My Profile</span></div>
          <div class="card-body">
            <div style="display:flex;flex-direction:column;gap:16px;max-width:480px;">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" class="form-control" id="s-name"
                  value="${user?.name || ''}" placeholder="Your full name" />
              </div>
              <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" class="form-control"
                  value="${user?.email || ''}" disabled
                  style="background:var(--slate-50);" />
                <div class="form-hint">Email cannot be changed from here.</div>
              </div>
              <div class="form-group">
                <label class="form-label">Role</label>
                <input type="text" class="form-control"
                  value="${user?.role || ''}" disabled
                  style="background:var(--slate-50);text-transform:capitalize;" />
              </div>
              <button class="btn btn-primary" style="width:fit-content;"
                onclick="showToast('Profile saved.','success')">
                Save Changes
              </button>
            </div>
          </div>
        </div>`;
      break;

    case 'clinic':
      // Load clinic settings from Firestore
      let clinicData = {};
      try {
        const snap = await getDoc(doc(db, 'settings', 'clinic'));
        if (snap.exists()) clinicData = snap.data();
      } catch {}

      el.innerHTML = `
        <div class="card">
          <div class="card-header"><span class="card-title">Clinic Information</span></div>
          <div class="card-body">
            <div style="display:flex;flex-direction:column;gap:16px;max-width:480px;">
              <div class="form-group">
                <label class="form-label">Clinic Name</label>
                <input type="text" class="form-control" id="clinic-name"
                  value="${clinicData.name || ''}" placeholder="Bright Smile Dental" />
              </div>
              <div class="form-group">
                <label class="form-label">Address</label>
                <input type="text" class="form-control" id="clinic-address"
                  value="${clinicData.address || ''}" placeholder="123 Main St" />
              </div>
              <div class="form-group">
                <label class="form-label">Phone</label>
                <input type="tel" class="form-control" id="clinic-phone"
                  value="${clinicData.phone || ''}" placeholder="+1 (555) 000-0000" />
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input type="email" class="form-control" id="clinic-email"
                  value="${clinicData.email || ''}" placeholder="info@clinic.com" />
              </div>
              <div class="form-group">
                <label class="form-label">Working Hours</label>
                <input type="text" class="form-control" id="clinic-hours"
                  value="${clinicData.hours || ''}" placeholder="Mon-Fri 9AM-6PM" />
              </div>
              <button class="btn btn-primary" style="width:fit-content;" id="save-clinic-btn">
                Save Clinic Info
              </button>
            </div>
          </div>
        </div>`;

      document.getElementById('save-clinic-btn').addEventListener('click', async () => {
        try {
          await setDoc(doc(db, 'settings', 'clinic'), {
            name:    document.getElementById('clinic-name').value.trim(),
            address: document.getElementById('clinic-address').value.trim(),
            phone:   document.getElementById('clinic-phone').value.trim(),
            email:   document.getElementById('clinic-email').value.trim(),
            hours:   document.getElementById('clinic-hours').value.trim(),
            updatedAt: serverTimestamp(),
          }, { merge: true });
          showToast('Clinic information saved.', 'success');
        } catch (err) {
          showToast('Error saving: ' + err.message, 'error');
        }
      });
      break;

    case 'users':
      el.innerHTML = `
        <div class="card">
          <div class="card-header">
            <span class="card-title">User Management</span>
            <button class="btn btn-accent btn-sm" id="add-user-btn">+ Add User</button>
          </div>
          <div class="card-body">
            <div style="background:var(--amber-100);border-radius:var(--radius-lg);
                        padding:12px 16px;margin-bottom:20px;font-size:var(--size-sm);">
              <strong>⚠️ Note:</strong> User accounts must be created via Firebase Console
              first, then registered here. Or use the form below to create and register
              a new staff member.
            </div>

            <div style="max-width:480px;display:flex;flex-direction:column;gap:16px;">
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input type="text" id="new-user-name" class="form-control" placeholder="Dr. Jane Smith" />
              </div>
              <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" id="new-user-email" class="form-control" placeholder="jane@clinic.com" />
              </div>
              <div class="form-group">
                <label class="form-label">Password (min. 8 chars) *</label>
                <input type="password" id="new-user-pw" class="form-control" placeholder="••••••••" />
              </div>
              <div class="form-group">
                <label class="form-label">Role *</label>
                <select id="new-user-role" class="form-control">
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <button class="btn btn-primary" style="width:fit-content;" id="create-user-btn">
                Create User Account
              </button>
            </div>
          </div>
        </div>`;

      document.getElementById('create-user-btn').addEventListener('click', async () => {
        const name  = document.getElementById('new-user-name').value.trim();
        const email = document.getElementById('new-user-email').value.trim();
        const pw    = document.getElementById('new-user-pw').value;
        const role  = document.getElementById('new-user-role').value;

        if (!name || !email || !pw) {
          showToast('All fields are required.', 'warning'); return;
        }
        if (pw.length < 8) { showToast('Password must be at least 8 characters.', 'warning'); return; }

        try {
          const cred = await createUserWithEmailAndPassword(auth, email, pw);
          await createUserProfile(cred.user.uid, { name, email, role });
          showToast(`User "${name}" created successfully.`, 'success');
          ['new-user-name','new-user-email','new-user-pw'].forEach(id => {
            document.getElementById(id).value = '';
          });
        } catch (err) {
          showToast('Error creating user: ' + err.message, 'error');
        }
      });
      break;

    case 'security':
      el.innerHTML = `
        <div class="card">
          <div class="card-header"><span class="card-title">Security & Firestore Rules</span></div>
          <div class="card-body">
            <p style="color:var(--text-secondary);margin-bottom:16px;font-size:var(--size-sm);
                      line-height:1.7;">
              Copy the rules below into your Firebase Console →
              Firestore Database → Rules to secure your database.
            </p>
            <div style="
              background:var(--slate-900);border-radius:var(--radius-lg);
              padding:20px;font-family:monospace;font-size:12px;
              color:#a8ff78;overflow:auto;white-space:pre;
              border:1px solid var(--slate-700);line-height:1.7;">
${firestoreRules()}</div>
            <button class="btn btn-outline btn-sm" style="margin-top:12px;"
              onclick="navigator.clipboard.writeText(document.querySelector('[style*=monospace]').textContent);
                       showToast('Rules copied to clipboard.','success')">
              📋 Copy Rules
            </button>
          </div>
        </div>`;
      break;

    case 'about':
      el.innerHTML = `
        <div class="card">
          <div class="card-body" style="text-align:center;padding:48px;">
            <div style="font-size:56px;margin-bottom:16px;">🦷</div>
            <h2 style="font-family:var(--font-display);font-size:var(--size-2xl);
                       letter-spacing:-0.02em;margin-bottom:8px;">White Teeth</h2>
            <div style="font-size:var(--size-sm);color:var(--text-muted);margin-bottom:24px;">
              Management Suite v1.0.0
            </div>
            <div style="max-width:400px;margin:0 auto;color:var(--text-secondary);
                        font-size:var(--size-sm);line-height:1.7;">
              A complete dental clinic management platform built with
              Firebase, HTML, CSS, and vanilla JavaScript.
              <br><br>
              Modules: Dashboard · Patients · Appointments · Dental Chart ·
              Treatment Plans · Invoices · X-Rays · Reports · Notifications
            </div>
          </div>
        </div>`;
      break;
  }
}

function firestoreRules() {
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuth()          { return request.auth != null; }
    function role()            { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role; }
    function isAdmin()         { return isAuth() && role() == 'admin'; }
    function isDoctor()        { return isAuth() && role() in ['admin','doctor']; }
    function isStaff()         { return isAuth() && role() in ['admin','doctor','receptionist']; }
    
    // Users
    match /users/{uid} {
      allow read:   if isAuth() && (request.auth.uid == uid || isAdmin());
      allow create: if isAdmin();
      allow update: if isAuth() && (request.auth.uid == uid || isAdmin());
      allow delete: if isAdmin();
    }
    
    // Patients
    match /patients/{patientId} {
      allow read, create, update: if isStaff();
      allow delete:               if isAdmin();
      
      match /dentalChart/{toothId} { allow read: if isStaff(); allow write: if isDoctor(); }
      match /xrays/{xrayId}        { allow read: if isStaff(); allow write: if isDoctor(); }
    }
    
    // Clinical
    match /appointments/{id}    { allow read, write: if isStaff(); }
    match /treatmentPlans/{id}  { allow read: if isStaff(); allow write: if isDoctor(); }
    
    // Financial
    match /invoices/{id}        { allow read, create, update: if isStaff(); allow delete: if isAdmin(); }
    
    // System
    match /notifications/{id}   { allow read, write: if isStaff(); }
    match /settings/{id}        { allow read: if isStaff(); allow write: if isAdmin(); }
    
    // Block all other access
    match /{document=**}        { allow read, write: if false; }
  }
}`;
}
