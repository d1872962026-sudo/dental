/**
 * ============================================================
 * DENTAL CHART SERVICE — src/services/dentalChartService.js
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc, getDocs, setDoc, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/**
 * Get all tooth records for a patient.
 * Returns an object keyed by tooth number: { 1: {...}, 14: {...} }
 */
export async function getPatientChart(patientId) {
  const snap = await getDocs(collection(db, 'patients', patientId, 'dentalChart'));
  const chart = {};
  snap.docs.forEach(d => { chart[d.id] = d.data(); });
  return chart;
}

/**
 * Save/update a single tooth record.
 */
export async function saveToothRecord(patientId, toothNumber, data) {
  await setDoc(
    doc(db, 'patients', patientId, 'dentalChart', String(toothNumber)),
    {
      toothNumber: parseInt(toothNumber),
      condition:   data.condition  || 'healthy',
      treatment:   data.treatment  || '',
      notes:       data.notes      || '',
      doctor:      data.doctor     || '',
      date:        data.date       || new Date().toISOString().split('T')[0],
      updatedAt:   serverTimestamp(),
    },
    { merge: true }
  );
}
