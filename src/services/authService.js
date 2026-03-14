/**
 * ============================================================
 * AUTHENTICATION SERVICE — src/services/authService.js
 * ============================================================
 * Wraps Firebase Auth operations and user document management.
 * All auth logic is centralized here.
 * ============================================================
 */

import { auth, db }      from '../firebase/firebase.js';
import {
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged as fbAuthState,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  doc, getDoc, setDoc, updateDoc, Timestamp, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ── Current user cache ────────────────────────────────────────
let _currentUser     = null;  // Firebase Auth user
let _currentUserData = null;  // Firestore user document

export function getCurrentUser()     { return _currentUser; }
export function getCurrentUserData() { return _currentUserData; }

/**
 * Subscribe to auth state changes.
 * Callback receives ({ user, userData }) or null.
 */
export function onAuthStateChanged(callback) {
  return fbAuthState(auth, async (firebaseUser) => {
    if (firebaseUser) {
      _currentUser = firebaseUser;
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        _currentUserData = snap.exists() ? { id: snap.id, ...snap.data() } : null;
      } catch {
        _currentUserData = null;
      }
      callback({ user: _currentUser, userData: _currentUserData });
    } else {
      _currentUser     = null;
      _currentUserData = null;
      callback(null);
    }
  });
}

/**
 * Sign in with email and password.
 * Returns { user, userData }.
 */
export async function signIn(email, password) {
  const cred       = await signInWithEmailAndPassword(auth, email, password);
  const snap       = await getDoc(doc(db, 'users', cred.user.uid));
  const userData   = snap.exists() ? { id: snap.id, ...snap.data() } : null;
  _currentUser     = cred.user;
  _currentUserData = userData;
  return { user: cred.user, userData };
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  await fbSignOut(auth);
  _currentUser     = null;
  _currentUserData = null;
}

/**
 * Send a password reset email.
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Create a new staff user document in Firestore.
 * Called by Admin after creating an account via Firebase Console.
 */
export async function createUserProfile(uid, { name, email, role }) {
  await setDoc(doc(db, 'users', uid), {
    name,
    email,
    role,   // 'admin' | 'doctor' | 'receptionist'
    isActive: true,
    createdAt: serverTimestamp(),
  });
}

/**
 * Fetch all users (admin only).
 */
export async function getAllUsers() {
  const { getDocs, collection, query, orderBy } =
    await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Role guard helper — check if current user has required role.
 */
export function hasRole(...roles) {
  if (!_currentUserData) return false;
  return roles.includes(_currentUserData.role);
}

export function isAdmin()        { return hasRole('admin'); }
export function isDoctor()       { return hasRole('admin', 'doctor'); }
export function isStaff()        { return hasRole('admin', 'doctor', 'receptionist'); }
