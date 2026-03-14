/**
 * ============================================================
 * INVOICE SERVICE — src/services/invoiceService.js
 * ============================================================
 */

import { db } from '../firebase/firebase.js';
import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  query, where, orderBy, limit, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COL = 'invoices';

export async function getInvoices(filters = {}) {
  let q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  if (filters.patientId) {
    q = query(collection(db, COL),
      where('patientId', '==', filters.patientId),
      orderBy('createdAt', 'desc')
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getInvoice(id) {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) throw new Error('Invoice not found');
  return { id: snap.id, ...snap.data() };
}

export async function createInvoice(data) {
  const totalCost      = data.treatments?.reduce((s, t) => s + (t.cost || 0), 0) || 0;
  const paidAmount     = data.paidAmount || 0;
  const remainingAmount = totalCost - paidAmount;

  const ref = await addDoc(collection(db, COL), {
    patientId:       data.patientId || '',
    patientName:     data.patientName || '',
    treatments:      data.treatments || [],
    totalCost,
    paidAmount,
    remainingAmount,
    status:          remainingAmount <= 0 ? 'paid' : paidAmount > 0 ? 'partial' : 'unpaid',
    notes:           data.notes || '',
    createdAt:       serverTimestamp(),
    updatedAt:       serverTimestamp(),
  });
  return ref.id;
}

export async function addPayment(invoiceId, amount) {
  const inv = await getInvoice(invoiceId);
  const newPaid      = (inv.paidAmount || 0) + amount;
  const newRemaining = (inv.totalCost  || 0) - newPaid;
  await updateDoc(doc(db, COL, invoiceId), {
    paidAmount:      newPaid,
    remainingAmount: Math.max(0, newRemaining),
    status:          newRemaining <= 0 ? 'paid' : 'partial',
    updatedAt:       serverTimestamp(),
  });
}

/** Get daily revenue (sum of paidAmount for invoices updated today). */
export async function getDailyRevenue() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const snap  = await getDocs(query(collection(db, COL), orderBy('updatedAt', 'desc'), limit(100)));
  return snap.docs.reduce((sum, d) => {
    const data = d.data();
    const ts   = data.updatedAt?.toDate?.() ?? new Date(0);
    return ts >= today ? sum + (data.paidAmount || 0) : sum;
  }, 0);
}

/** Get monthly revenue. */
export async function getMonthlyRevenue() {
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const snap = await getDocs(query(collection(db, COL), orderBy('updatedAt', 'desc'), limit(500)));
  return snap.docs.reduce((sum, d) => {
    const data = d.data();
    const ts   = data.updatedAt?.toDate?.() ?? new Date(0);
    return ts >= start ? sum + (data.paidAmount || 0) : sum;
  }, 0);
}

/** Get last 6 months revenue for chart. */
export async function getRevenueByMonth() {
  const snap    = await getDocs(query(collection(db, COL), orderBy('createdAt', 'desc'), limit(500)));
  const buckets = {};

  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets[key] = { label: d.toLocaleString('en-US', { month: 'short' }), revenue: 0 };
  }

  snap.docs.forEach(doc => {
    const data = doc.data();
    const ts   = data.createdAt?.toDate?.();
    if (!ts) return;
    const key  = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}`;
    if (buckets[key]) buckets[key].revenue += (data.paidAmount || 0);
  });

  return Object.values(buckets);
}
