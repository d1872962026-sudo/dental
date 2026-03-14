/**
 * ============================================================
 * PATIENT SERVICE — src/services/patientService.js
 * ============================================================
 * All Firestore operations for the patients collection.
 * Pagination, search, CRUD — all here.
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc,
  getDocs, getDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, startAfter,
  Timestamp, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COL = 'patients';
const PAGE_SIZE = 20;

// ── Pagination state ─────────────────────────────────────────
let lastVisible = null;

/**
 * Fetch all patients (first page).
 * @param {object} filters - { gender, search }
 * @returns {{ patients: Array, hasMore: boolean }}
 */
export async function getPatients(filters = {}) {
  lastVisible = null;

  let q = query(
    collection(db, COL),
    orderBy('createdAt', 'desc'),
    limit(PAGE_SIZE)
  );

  if (filters.gender) {
    q = query(collection(db, COL),
      where('gender', '==', filters.gender),
      orderBy('createdAt', 'desc'),
      limit(PAGE_SIZE)
    );
  }

  const snap = await getDocs(q);
  lastVisible = snap.docs[snap.docs.length - 1] ?? null;

  return {
    patients: snap.docs.map(d => ({ id: d.id, ...d.data() })),
    hasMore:  snap.docs.length === PAGE_SIZE,
  };
}

/**
 * Load next page of patients.
 */
export async function getMorePatients() {
  if (!lastVisible) return { patients: [], hasMore: false };

  const q    = query(collection(db, COL), orderBy('createdAt', 'desc'), startAfter(lastVisible), limit(PAGE_SIZE));
  const snap = await getDocs(q);
  lastVisible = snap.docs[snap.docs.length - 1] ?? null;

  return {
    patients: snap.docs.map(d => ({ id: d.id, ...d.data() })),
    hasMore:  snap.docs.length === PAGE_SIZE,
  };
}

/**
 * Get a single patient by ID.
 */
export async function getPatient(id) {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) throw new Error('Patient not found');
  return { id: snap.id, ...snap.data() };
}

/**
 * Create a new patient.
 * @param {object} data - patient fields
 * @returns {string} - new document ID
 */
export async function createPatient(data) {
  const ref = await addDoc(collection(db, COL), {
    ...sanitizePatient(data),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Update an existing patient.
 */
export async function updatePatient(id, data) {
  await updateDoc(doc(db, COL, id), {
    ...sanitizePatient(data),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Soft-delete (mark inactive) or hard delete.
 */
export async function deletePatient(id) {
  await deleteDoc(doc(db, COL, id));
}

/**
 * Search patients by name or phone (client-side filter after fetch).
 * For production at scale, use Algolia or Firestore search index.
 */
export async function searchPatients(searchTerm) {
  if (!searchTerm.trim()) return getPatients();
  const { patients } = await getPatients();
  const term = searchTerm.toLowerCase();
  return {
    patients: patients.filter(p =>
      p.name?.toLowerCase().includes(term) ||
      p.phone?.includes(term) ||
      p.email?.toLowerCase().includes(term)
    ),
    hasMore: false,
  };
}

/**
 * Get recent patients (for dashboard).
 */
export async function getRecentPatients(count = 5) {
  const q    = query(collection(db, COL), orderBy('createdAt', 'desc'), limit(count));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Get total patient count.
 */
export async function getPatientCount() {
  const snap = await getDocs(collection(db, COL));
  return snap.size;
}

// ── Internal sanitizer ───────────────────────────────────────
function sanitizePatient(data) {
  return {
    name:         (data.name      || '').trim(),
    phone:        (data.phone     || '').trim(),
    email:        (data.email     || '').trim().toLowerCase(),
    dob:          data.dob        || null,
    gender:       data.gender     || '',
    address:      (data.address   || '').trim(),
    emergencyContact: (data.emergencyContact || '').trim(),
    bloodType:    data.bloodType  || '',
    allergies:    (data.allergies || '').trim(),
    notes:        (data.notes     || '').trim(),
    isActive:     data.isActive   !== false,
  };
}
