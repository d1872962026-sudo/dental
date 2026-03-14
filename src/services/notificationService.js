/**
 * ============================================================
 * NOTIFICATION SERVICE — src/services/notificationService.js
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc, addDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COL = 'notifications';

export async function getNotifications(unreadOnly = false) {
  let q = query(collection(db, COL), orderBy('createdAt', 'desc'), limit(50));
  if (unreadOnly) {
    q = query(collection(db, COL), where('read', '==', false), orderBy('createdAt', 'desc'));
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getUnreadCount() {
  const snap = await getDocs(query(collection(db, COL), where('read', '==', false)));
  return snap.size;
}

export async function createNotification({ type, title, message, link }) {
  await addDoc(collection(db, COL), {
    type,    // 'appointment' | 'invoice' | 'patient' | 'system'
    title,
    message,
    link:    link || '',
    read:    false,
    createdAt: serverTimestamp(),
  });
}

export async function markAsRead(id) {
  await updateDoc(doc(db, COL, id), { read: true });
}

export async function markAllAsRead() {
  const snap = await getDocs(query(collection(db, COL), where('read', '==', false)));
  await Promise.all(snap.docs.map(d => updateDoc(d.ref, { read: true })));
}

export async function deleteNotification(id) {
  await deleteDoc(doc(db, COL, id));
}
