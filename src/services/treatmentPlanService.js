/**
 * ============================================================
 * TREATMENT PLAN SERVICE — src/services/treatmentPlanService.js
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COL = 'treatmentPlans';

// ── Procedure price list (editable in Settings later) ────────
export const PROCEDURE_PRICES = {
  'Examination':       150,
  'Cleaning':          120,
  'X-Ray':              80,
  'Filling (Composite)': 180,
  'Filling (Amalgam)': 140,
  'Crown':             1200,
  'Root Canal':        900,
  'Extraction (Simple)': 200,
  'Extraction (Surgical)': 350,
  'Implant':           2500,
  'Implant Crown':     1400,
  'Veneer':            950,
  'Whitening':         400,
  'Bridge':            2800,
  'Denture (Full)':    1600,
  'Denture (Partial)': 1200,
  'Orthodontics':      4500,
  'Night Guard':       450,
  'Other':             0,
};

export async function getPatientTreatmentPlans(patientId) {
  const snap = await getDocs(query(
    collection(db, COL),
    where('patientId', '==', patientId),
    orderBy('createdAt', 'desc')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createTreatmentPlan(data) {
  const totalCost = (data.procedures || []).reduce((s, p) => s + (p.cost || 0), 0);
  const ref = await addDoc(collection(db, COL), {
    patientId:   data.patientId   || '',
    patientName: data.patientName || '',
    doctor:      data.doctor      || '',
    title:       data.title       || 'Treatment Plan',
    procedures:  data.procedures  || [],
    totalCost,
    status:      'pending', // pending | in_progress | completed
    notes:       data.notes       || '',
    createdAt:   serverTimestamp(),
    updatedAt:   serverTimestamp(),
  });
  return ref.id;
}

export async function updateTreatmentPlan(id, data) {
  const totalCost = (data.procedures || []).reduce((s, p) => s + (p.cost || 0), 0);
  await updateDoc(doc(db, COL, id), {
    ...data,
    totalCost,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTreatmentPlan(id) {
  await deleteDoc(doc(db, COL, id));
}
