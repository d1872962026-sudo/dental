# White Teeth Management System — Setup Guide

## 🚀 Quick Start

### Step 1 — Create a Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **Add project** → Name it (e.g., `dental-clinic`)
3. Disable Google Analytics (optional)
4. Click **Create project**

---

### Step 2 — Enable Firebase Services

In the Firebase Console sidebar, enable these services:

#### 🔐 Authentication
- Build → Authentication → Get started
- Sign-in method → **Email/Password** → Enable → Save

#### 🗄️ Firestore Database
- Build → Firestore Database → Create database
- Choose **Production mode** → Select your region → Enable

#### 📦 Storage
- Build → Storage → Get started
- Choose **Production mode** → Select your region → Done

#### 🌐 Hosting (for deployment)
- Build → Hosting → Get started → Follow steps

---

### Step 3 — Get Your Firebase Config

1. Project Overview → Click the **</>** (Web) icon
2. Register app name: `dental-clinic-web`
3. Copy the **firebaseConfig** object
4. Open `src/firebase/config.js` and **replace** the placeholder values:

```js
const firebaseConfig = {
  apiKey: "AIzaSyBFQdNb3HwMtNPj0oUmOomYiNiy42-Nn_4",
  authDomain: "dental-clinic01.firebaseapp.com",
  projectId: "dental-clinic01",
  storageBucket: "dental-clinic01.firebasestorage.app",
  messagingSenderId: "410153213239",
  appId: "1:410153213239:web:0f5982e80242efb6330eb2"
};
```

---

### Step 4 — Deploy Security Rules

**Option A — Firebase CLI** (recommended):
```bash
npm install -g firebase-tools
firebase login
firebase init    # choose Firestore, Storage, Hosting
firebase deploy --only firestore:rules,storage
```

**Option B — Firebase Console (manual)**:

**Firestore Rules** → Firestore Database → Rules → paste contents of `firestore.rules`

**Storage Rules** → Storage → Rules → paste contents of `storage.rules`

---

### Step 5 — Create Admin User

1. Firebase Console → Authentication → Users → **Add user**
2. Enter email: `admin@yourclinic.com`, set a strong password
3. Copy the **UID** shown in the users list
4. Go to Firestore → Add document:
   - Collection: `users`
   - Document ID: (the UID you copied)
   - Fields:
     ```
     name:      "Admin User"        (string)
     email:     "admin@..."         (string)
     role:      "admin"             (string)
     isActive:  true                (boolean)
     createdAt: (server timestamp)
     ```

---

### Step 6 — Create Demo Accounts (Optional)

Add these users in Firebase Console → Authentication → Users:

| Email                  | Password      | Role          |
|------------------------|---------------|---------------|
| admin@demo.com         | Admin123!     | admin         |
| doctor@demo.com        | Doctor123!    | doctor        |
| reception@demo.com     | Recept123!    | receptionist  |

Then create matching Firestore documents in the `users` collection.

---

### Step 7 — Deploy Firestore Indexes

Run via CLI:
```bash
firebase deploy --only firestore:indexes
```

Or create indexes manually in Firestore Console → Indexes.

---

### Step 8 — Run Locally

Since this is a pure HTML/CSS/JS project with ES modules, you need a local server:

**Option A — VS Code Live Server extension**
- Install "Live Server" extension → Right-click `index.html` → Open with Live Server

**Option B — Python**
```bash
cd dental-clinic01
python3 -m http.server 8080
# Open: http://localhost:8080
```

**Option C — Node.js**
```bash
npx serve .
# Open the URL shown in terminal
```

---

### Step 9 — Deploy to Firebase Hosting

```bash
firebase deploy --only hosting
```

Your app will be live at: `https://your-project.web.app`

---

## 📁 Project Structure

```
dental-clinic/
├── index.html                    ← App entry point
├── firebase.json                 ← Firebase Hosting config
├── firestore.rules               ← Database security rules
├── firestore.indexes.json        ← Compound query indexes
├── storage.rules                 ← Storage security rules
└── src/
    ├── app.js                    ← Router & app bootstrap
    ├── firebase/
    │   ├── config.js             ← ⚠️ PUT YOUR CREDENTIALS HERE
    │   └── firebase.js           ← Firebase initialization
    ├── components/
    │   ├── Sidebar.js            ← Navigation sidebar
    │   └── Topbar.js             ← Top navigation bar
    ├── pages/
    │   ├── Login.js              ← Authentication page
    │   ├── Dashboard.js          ← Overview & stats
    │   ├── Patients.js           ← Patient CRUD
    │   ├── PatientProfile.js     ← Full patient profile
    │   ├── DentalChart.js        ← Interactive 32-tooth chart
    │   ├── Appointments.js       ← Appointment management
    │   ├── TreatmentPlans.js     ← Treatment plan builder
    │   ├── Invoices.js           ← Billing & payments
    │   ├── XRays.js              ← X-ray image management
    │   ├── Reports.js            ← Analytics dashboard
    │   ├── Notifications.js      ← Notification center
    │   └── Settings.js           ← System settings
    ├── services/
    │   ├── authService.js        ← Authentication logic
    │   ├── patientService.js     ← Patient Firestore operations
    │   ├── appointmentService.js ← Appointment operations
    │   ├── invoiceService.js     ← Financial operations
    │   ├── dentalChartService.js ← Chart data operations
    │   ├── xrayService.js        ← Storage upload + metadata
    │   ├── treatmentPlanService.js ← Treatment plans
    │   └── notificationService.js  ← Notifications
    ├── utils/
    │   ├── helpers.js            ← Shared utility functions
    │   └── toast.js              ← Toast notifications
    └── styles/
        └── global.css            ← Complete design system
```

---

## 🔐 User Roles & Permissions

| Feature              | Admin | Doctor | Receptionist |
|----------------------|-------|--------|--------------|
| View Patients        | ✅    | ✅     | ✅           |
| Edit/Delete Patients | ✅    | ✅     | ✅           |
| Delete Patients      | ✅    | ❌     | ❌           |
| Dental Chart         | ✅    | ✅     | View only    |
| Treatment Plans      | ✅    | ✅     | View only    |
| Invoices             | ✅    | ✅     | ✅           |
| Delete Invoices      | ✅    | ❌     | ❌           |
| X-Ray Upload         | ✅    | ✅     | ❌           |
| User Management      | ✅    | ❌     | ❌           |
| Settings             | ✅    | View   | View         |

---

## 🔧 Phase 16 — Desktop App (Electron)

To wrap as a Windows desktop app:

```bash
npm init -y
npm install electron --save-dev
```

Create `electron/main.js`:
```js
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400, height: 900,
    webPreferences: { nodeIntegration: false },
    icon: path.join(__dirname, '../public/assets/icon.png'),
    title: 'White Teeth Management'
  });
  win.loadURL('https://your-project.web.app');
  // Or locally: win.loadFile('../index.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
```

Add to `package.json`:
```json
{
  "main": "electron/main.js",
  "scripts": {
    "electron": "electron .",
    "build-win": "electron-builder --win"
  }
}
```

Run:
```bash
npm run electron
```

---

## 📞 Support

- Firebase docs: https://firebase.google.com/docs
- Firestore: https://firebase.google.com/docs/firestore
- Firebase Storage: https://firebase.google.com/docs/storage
- Firebase Auth: https://firebase.google.com/docs/auth
