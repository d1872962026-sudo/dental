/**
 * ============================================================
 * APPOINTMENT SERVICE — src/services/appointmentService.js
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc,
  getDocs, getDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COL = 'appointments';

export async function getAppointments(filters = {}) {
  let constraints = [orderBy('date', 'desc'), orderBy('time', 'asc')];

  if (filters.date) {
    constraints = [
      where('date', '==', filters.date),
      orderBy('time', 'asc')
    ];
  }

  if (filters.patientId) {
    constraints = [
      where('patientId', '==', filters.patientId),
      orderBy('date', 'desc')
    ];
  }

  if (filters.doctor) {
    constraints.unshift(where('doctor', '==', filters.doctor));
  }

  const snap = await getDocs(query(collection(db, COL), ...constraints));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getTodayAppointments() {
  const today = new Date().toISOString().split('T')[0];
  return getAppointments({ date: today });
}

export async function createAppointment(data) {
  const ref = await addDoc(collection(db, COL), {
    ...sanitize(data),
    status: data.status || 'confirmed',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateAppointment(id, data) {
  await updateDoc(doc(db, COL, id), {
    ...sanitize(data),
    updatedAt: serverTimestamp(),
  });
}

export async function cancelAppointment(id) {
  await updateDoc(doc(db, COL, id), {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAppointment(id) {
  await deleteDoc(doc(db, COL, id));
}

export async function getAppointmentCount(date) {
  const q    = query(collection(db, COL), where('date', '==', date));
  const snap = await getDocs(q);
  return snap.size;
}

function sanitize(data) {
  return {
    patientId:   data.patientId   || '',
    patientName: data.patientName || '',
    doctor:      data.doctor      || '',
    date:        data.date        || '',
    time:        data.time        || '',
    duration:    data.duration    || 30,
    type:        data.type        || '',
    notes:       data.notes       || '',
    status:      data.status      || 'confirmed',
  };
}
