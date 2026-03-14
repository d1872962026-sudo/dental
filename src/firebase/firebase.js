/**
 * ============================================================
 * FIREBASE INITIALIZATION — src/firebase/firebase.js
 * ============================================================
 * Single source of truth for all Firebase service instances.
 * Import { auth, db, storage } from here throughout the app.
 * Never initialize Firebase more than once.
 * ============================================================
 */

import { initializeApp }    from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth }          from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore }     from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getStorage }       from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import firebaseConfig       from "./config.js";

// ── Initialize the Firebase app (singleton) ─────────────────
const app = initializeApp(firebaseConfig);

// ── Export service instances ─────────────────────────────────
export const auth    = getAuth(app);
export const db      = getFirestore(app);
export const storage = getStorage(app);

export default app;
