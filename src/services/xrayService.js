/**
 * ============================================================
 * X-RAY IMAGE SERVICE — src/services/xrayService.js
 * ============================================================
 * Handles image upload to Firebase Storage and metadata to Firestore.
 * Images are compressed before upload to save Storage quota.
 * ============================================================
 */

import { db, storage }    from '../firebase/firebase.js';
import { compressImage }  from '../utils/helpers.js';
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js";
import {
  collection, doc, addDoc, getDocs, deleteDoc,
  query, where, orderBy, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/**
 * Upload an X-ray image for a patient.
 * Compresses image first, uploads to Storage, saves metadata to Firestore.
 * @param {string} patientId
 * @param {File} file - image file
 * @param {object} meta - { notes, toothNumber, date }
 * @returns {object} - saved record
 */
export async function uploadXRay(patientId, file, meta = {}) {
  // 1. Compress image (max 1200px, 0.8 quality)
  const compressed = await compressImage(file, 1200, 0.8);

  // 2. Build storage path: xrays/{patientId}/{timestamp}_{filename}
  const timestamp  = Date.now();
  const safeName   = file.name.replace(/[^a-z0-9.]/gi, '_');
  const path       = `xrays/${patientId}/${timestamp}_${safeName}`;
  const sRef       = storageRef(storage, path);

  // 3. Upload to Firebase Storage
  const snapshot   = await uploadBytes(sRef, compressed, { contentType: 'image/jpeg' });
  const imageUrl   = await getDownloadURL(snapshot.ref);

  // 4. Save metadata to Firestore
  const docRef = await addDoc(collection(db, 'patients', patientId, 'xrays'), {
    patientId,
    imageUrl,
    storagePath: path,
    fileName:    file.name,
    fileSize:    compressed.size,
    toothNumber: meta.toothNumber || null,
    date:        meta.date        || new Date().toISOString().split('T')[0],
    notes:       meta.notes       || '',
    uploadedAt:  serverTimestamp(),
  });

  return { id: docRef.id, imageUrl, path };
}

/**
 * Get all X-ray records for a patient.
 */
export async function getPatientXRays(patientId) {
  const snap = await getDocs(
    query(
      collection(db, 'patients', patientId, 'xrays'),
      orderBy('uploadedAt', 'desc')
    )
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Delete an X-ray (removes from Storage + Firestore).
 */
export async function deleteXRay(patientId, xrayId, storagePath) {
  await Promise.all([
    deleteDoc(doc(db, 'patients', patientId, 'xrays', xrayId)),
    deleteObject(storageRef(storage, storagePath)).catch(() => {}),
  ]);
}
