import { db, smartHealthDb, auth, firebaseConfig } from './firebaseAuth';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
} from 'firebase/firestore';
import { User, Appointment, DoctorLeaveRequest, DriverSafetyReading } from '../types';
import { OperationType, reportFirestoreDiagnostic } from './firestoreErrorHandler';

export interface FirestoreDocumentRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  documentType: string;
  documentTitle: string;
  documentNumber?: string;
  fileData?: string;
  fileName?: string;
  uploadedAt: string;
  status: 'verified' | 'pending' | 'rejected';
}

// Lightweight in-memory directory index mapping userId -> lowercased email so
// cross-device Firestore queries & security rules always have participant emails.
const userEmailIndex = new Map<string, string>();

export function indexUsersForFirestoreSync(users: Partial<User>[]): void {
  for (const u of users || []) {
    if (u?.id && u?.email) {
      userEmailIndex.set(u.id, u.email.trim().toLowerCase());
    }
  }
}

export function resolveIndexedUserEmail(userId?: string | null, explicitEmail?: string | null): string | null {
  if (explicitEmail && explicitEmail.trim()) {
    return explicitEmail.trim().toLowerCase();
  }
  if (userId && userEmailIndex.has(userId)) {
    return userEmailIndex.get(userId) || null;
  }
  return null;
}

function getCurrentAuthMeta() {
  return {
    ownerUid: auth?.currentUser?.uid || null,
    actorEmail: auth?.currentUser?.email ? auth.currentUser.email.trim().toLowerCase() : null,
  };
}

/**
 * Strips or truncates oversized base64 strings (>150KB) so Firestore documents never exceed the 1MB document limit.
 */
function sanitizeForFirestoreLimit(obj: any): any {
  const raw = JSON.parse(JSON.stringify(obj));
  const stripLargeBase64 = (val: any): any => {
    if (typeof val === 'string') {
      if (val.startsWith('data:') && val.length > 150000) {
        return `${val.slice(0, 64)}...[stored-on-server-storage]`;
      }
      return val;
    }
    if (Array.isArray(val)) {
      return val.map(stripLargeBase64);
    }
    if (val && typeof val === 'object') {
      const out: Record<string, any> = {};
      for (const [k, v] of Object.entries(val)) {
        out[k] = stripLargeBase64(v);
      }
      return out;
    }
    return val;
  };
  return stripLargeBase64(raw);
}

async function writeDocToBothDbs(collectionName: string, docId: string, data: any): Promise<void> {
  const tasks: Promise<any>[] = [];
  if (db) {
    tasks.push(setDoc(doc(db, collectionName, docId), data, { merge: true }));
  }
  if (smartHealthDb && smartHealthDb !== db) {
    tasks.push(setDoc(doc(smartHealthDb, collectionName, docId), data, { merge: true }).catch(() => {}));
  }
  await Promise.all(tasks);
}

/**
 * Synchronizes an individual user's complete profile and identification documents to Cloud Firestore.
 */
export async function syncUserToFirestore(user: User): Promise<boolean> {
  if (!db || !user?.id) {
    return false;
  }

  if (user.email) {
    userEmailIndex.set(user.id, user.email.trim().toLowerCase());
  }

  try {
    const sanitizedUser = sanitizeForFirestoreLimit(user);
    const normalizedEmail = (user.email || '').trim().toLowerCase();
    const payload = {
      ...sanitizedUser,
      email: normalizedEmail || sanitizedUser.email,
      syncedToFirestoreAt: new Date().toISOString(),
      lastUpdated: serverTimestamp(),
    };

    // 1. Central 'users' collection
    await writeDocToBothDbs('users', user.id, payload);

    // 2. Role-partitioned collections (best-effort, non-blocking for primary sync)
    const roleTargets: string[] = [];
    if (user.role === 'admin') roleTargets.push('Admin', 'admins');
    else if (user.role === 'hospital') roleTargets.push('Hospitals', 'hospitals');
    else if (user.role === 'patient') roleTargets.push('Patients', 'patients');
    else if (user.role === 'doctor') roleTargets.push('Doctor', 'doctors');

    await Promise.all(
      roleTargets.map((col) => writeDocToBothDbs(col, user.id, payload).catch(() => {}))
    );

    // 3. Index uploaded documents into 'documents' collection
    if (user.uploadedDocuments && user.uploadedDocuments.length > 0) {
      for (const uDoc of user.uploadedDocuments) {
        const safeUrl =
          uDoc.url && uDoc.url.startsWith('data:') && uDoc.url.length > 150000
            ? `/api/users/${user.id}/document/${uDoc.id}`
            : uDoc.url || '';
        await writeDocToBothDbs('documents', `${user.id}_${uDoc.id}`, {
          id: uDoc.id,
          userId: user.id,
          userName: user.name,
          userEmail: normalizedEmail,
          userRole: user.role,
          documentType: uDoc.type,
          documentTitle: uDoc.name,
          documentUrl: safeUrl,
          uploadedAt: uDoc.uploadedAt || new Date().toISOString(),
          status: user.status === 'active' ? 'verified' : 'pending',
          syncedAt: new Date().toISOString(),
        }).catch(() => {});
      }
    }

    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `users/${user.id}`);
    return false;
  }
}

/**
 * Deletes a user document across all user collections in Cloud Firestore
 */
export async function deleteUserFromFirestore(userId: string): Promise<boolean> {
  if (!db) return false;
  try {
    const targets = ['users', 'Admin', 'admins', 'Hospitals', 'hospitals', 'Patients', 'patients', 'Doctor', 'doctors'];
    for (const col of targets) {
      try {
        await deleteDoc(doc(db, col, userId));
      } catch {
        // ignore missing or restricted legacy mirrors
      }
    }
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.DELETE, `users/${userId}`);
    return false;
  }
}

/**
 * Deletes a specific record by collection name and document id in Cloud Firestore
 */
export async function deleteFirestoreRecord(collectionName: string, id: string): Promise<boolean> {
  if (!db) return false;
  try {
    if (['users', 'hospitals', 'doctors', 'patients'].includes(collectionName)) {
      return await deleteUserFromFirestore(id);
    }
    await deleteDoc(doc(db, collectionName, id));
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.DELETE, `${collectionName}/${id}`);
    return false;
  }
}

/**
 * Clean & Reset all collections in Cloud Firestore to zero state.
 * Preserves STRICTLY ONLY the Master Administrator email (`aivirtualcare@gmail.com`).
 */
export async function clearFirestoreDatabase(keepAdminOnly: boolean = true): Promise<{ success: boolean; deletedCount: number; error?: string }> {
  userEmailIndex.clear();
  if (!db) return { success: false, deletedCount: 0, error: 'Firestore is not initialized' };

  let deletedCount = 0;
  const primaryCollections = [
    'users',
    'appointments',
    'emergency_alerts',
    'prescriptions',
    'iot_readings',
    'driver_readings',
    'healthcare_items',
    'scheduled_surgeries',
    'doctor_leaves',
    'patient_requests',
    'documents',
  ];

  const legacyMirrorCollections = [
    'Hospitals',
    'hospitals',
    'Doctor',
    'doctors',
    'Patients',
    'patients',
    'emergencies',
    'Admin',
    'admins',
  ];

  const isStrictAdminRecord = (data: any): boolean => {
    const email = String(data?.email || '').trim().toLowerCase();
    return email === 'aivirtualcare@gmail.com';
  };

  try {
    for (const colName of primaryCollections) {
      try {
        const colRef = collection(db, colName);
        const snap = await getDocs(colRef);
        for (const docItem of snap.docs) {
          const data = docItem.data();
          if (keepAdminOnly && colName === 'users' && isStrictAdminRecord(data)) {
            continue;
          }
          await deleteDoc(doc(db, colName, docItem.id));
          deletedCount++;
        }
      } catch (colErr: unknown) {
        reportFirestoreDiagnostic(colErr, OperationType.DELETE, colName);
      }
    }

    // Best-effort cleanup of legacy mirror collections (ignore if restricted by rules)
    for (const colName of legacyMirrorCollections) {
      try {
        const colRef = collection(db, colName);
        const snap = await getDocs(colRef);
        for (const docItem of snap.docs) {
          const data = docItem.data();
          if (
            keepAdminOnly &&
            (colName === 'Admin' || colName === 'admins') &&
            isStrictAdminRecord(data)
          ) {
            continue;
          }
          await deleteDoc(doc(db, colName, docItem.id));
          deletedCount++;
        }
      } catch {
        // Legacy mirror collection not enabled in rules; safe to skip
      }
    }

    return { success: true, deletedCount };
  } catch (err: any) {
    return { success: false, deletedCount, error: err.message };
  }
}

/**
 * Syncs a single standalone document record to Firestore collection 'documents'
 */
export async function syncDocumentRecordToFirestore(docRecord: FirestoreDocumentRecord): Promise<boolean> {
  if (!db || !docRecord?.id) return false;
  try {
    const docRef = doc(db, 'documents', docRecord.id);
    await setDoc(
      docRef,
      {
        ...docRecord,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `documents/${docRecord.id}`);
    return false;
  }
}

/**
 * Syncs an appointment to Firestore collection 'appointments' with participant email metadata
 * so role-scoped real-time `onSnapshot` listeners across devices update instantaneously.
 */
export async function syncAppointmentToFirestore(
  apt: Appointment & { patientEmail?: string; doctorEmail?: string; hospitalEmail?: string }
): Promise<boolean> {
  if (!db || !apt?.id) return false;
  try {
    const aptRef = doc(db, 'appointments', apt.id);
    const sanitized = sanitizeForFirestoreLimit(apt);
    const { ownerUid, actorEmail } = getCurrentAuthMeta();
    const patientEmail = resolveIndexedUserEmail(apt.patientId, apt.patientEmail) || (actorEmail && !apt.doctorEmail ? actorEmail : null);
    const doctorEmail = resolveIndexedUserEmail(apt.doctorId, apt.doctorEmail);
    const hospitalEmail = resolveIndexedUserEmail(apt.hospitalId, apt.hospitalEmail);

    await setDoc(
      aptRef,
      {
        ...sanitized,
        patientUid: ownerUid || sanitized.patientUid || null,
        patientEmail: patientEmail || sanitized.patientEmail || '',
        doctorEmail: doctorEmail || sanitized.doctorEmail || '',
        hospitalEmail: hospitalEmail || sanitized.hospitalEmail || '',
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `appointments/${apt.id}`);
    return false;
  }
}

/**
 * Syncs doctor leave requests to Firestore collection 'doctor_leaves'
 */
export async function syncDoctorLeaveToFirestore(
  leave: DoctorLeaveRequest & { doctorEmail?: string; hospitalEmail?: string }
): Promise<boolean> {
  if (!db || !leave?.id) return false;
  try {
    const leaveRef = doc(db, 'doctor_leaves', leave.id);
    const sanitized = sanitizeForFirestoreLimit(leave);
    const { ownerUid } = getCurrentAuthMeta();
    const doctorEmail = resolveIndexedUserEmail(leave.doctorId, leave.doctorEmail);
    const hospitalEmail = resolveIndexedUserEmail(leave.hospitalId, leave.hospitalEmail);

    await setDoc(
      leaveRef,
      {
        ...sanitized,
        ownerUid: ownerUid || sanitized.ownerUid || null,
        doctorEmail: doctorEmail || sanitized.doctorEmail || '',
        hospitalEmail: hospitalEmail || sanitized.hospitalEmail || '',
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `doctor_leaves/${leave.id}`);
    return false;
  }
}

/**
 * Syncs an emergency alert to Firestore collection 'emergency_alerts'
 */
export async function syncEmergencyToFirestore(emergency: any): Promise<boolean> {
  if (!db || !emergency?.id) return false;
  try {
    const emgRef = doc(db, 'emergency_alerts', emergency.id);
    const sanitized = sanitizeForFirestoreLimit(emergency);
    const { ownerUid, actorEmail } = getCurrentAuthMeta();
    const patientEmail =
      resolveIndexedUserEmail(emergency.patientId, emergency.patientEmail) || actorEmail || '';
    const doctorEmail =
      resolveIndexedUserEmail(emergency.notifiedDoctorId || emergency.doctorId, emergency.doctorEmail) || '';
    const targetHospitalEmail =
      resolveIndexedUserEmail(
        emergency.targetHospitalId || emergency.hospitalId,
        emergency.targetHospitalEmail || emergency.hospitalEmail
      ) || '';

    await setDoc(
      emgRef,
      {
        ...sanitized,
        patientUid: ownerUid || sanitized.patientUid || null,
        patientEmail,
        doctorEmail,
        targetHospitalEmail,
        hospitalEmail: targetHospitalEmail,
        broadcast: true,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `emergency_alerts/${emergency.id}`);
    return false;
  }
}

/**
 * Syncs a patient doctor request to Firestore collection 'patient_requests'
 */
export async function syncPatientRequestToFirestore(request: any): Promise<boolean> {
  if (!db || !request?.id) return false;
  try {
    const reqRef = doc(db, 'patient_requests', request.id);
    const sanitized = sanitizeForFirestoreLimit(request);
    const { ownerUid } = getCurrentAuthMeta();
    const patientEmail = resolveIndexedUserEmail(request.patientId, request.patientEmail) || '';
    const doctorEmail = resolveIndexedUserEmail(request.doctorId, request.doctorEmail) || '';
    const hospitalEmail = resolveIndexedUserEmail(request.hospitalId, request.hospitalEmail) || '';

    await setDoc(
      reqRef,
      {
        ...sanitized,
        patientUid: ownerUid || sanitized.patientUid || null,
        patientEmail,
        doctorEmail,
        hospitalEmail,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `patient_requests/${request.id}`);
    return false;
  }
}

/**
 * Syncs a prescription to Firestore collection 'prescriptions'
 */
export async function syncPrescriptionToFirestore(rx: any): Promise<boolean> {
  if (!db || !rx?.id) return false;
  try {
    const rxRef = doc(db, 'prescriptions', rx.id);
    const sanitized = sanitizeForFirestoreLimit(rx);
    const { ownerUid } = getCurrentAuthMeta();
    const patientEmail = resolveIndexedUserEmail(rx.patientId, rx.patientEmail) || '';
    const doctorEmail = resolveIndexedUserEmail(rx.doctorId, rx.doctorEmail) || '';

    await setDoc(
      rxRef,
      {
        ...sanitized,
        doctorUid: ownerUid || sanitized.doctorUid || null,
        patientEmail,
        doctorEmail,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `prescriptions/${rx.id}`);
    return false;
  }
}

/**
 * Syncs an IoT reading to Firestore collection 'iot_readings'
 */
export async function syncIoTReadingToFirestore(reading: any): Promise<boolean> {
  if (!db || !reading?.id) return false;
  try {
    const rRef = doc(db, 'iot_readings', reading.id);
    const sanitized = sanitizeForFirestoreLimit(reading);
    const { ownerUid, actorEmail } = getCurrentAuthMeta();
    const patientEmail = resolveIndexedUserEmail(reading.patientId, reading.patientEmail) || actorEmail || '';

    await setDoc(
      rRef,
      {
        ...sanitized,
        patientUid: ownerUid || sanitized.patientUid || null,
        patientEmail,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `iot_readings/${reading.id}`);
    return false;
  }
}

/**
 * Syncs a driver safety telemetry reading to Firestore collection 'driver_readings'
 */
export async function syncDriverReadingToFirestore(
  reading: DriverSafetyReading & { driverEmail?: string }
): Promise<boolean> {
  if (!db || !reading?.id) return false;
  try {
    const rRef = doc(db, 'driver_readings', reading.id);
    const sanitized = sanitizeForFirestoreLimit(reading);
    const { ownerUid, actorEmail } = getCurrentAuthMeta();
    const driverEmail = resolveIndexedUserEmail(reading.driverId, reading.driverEmail) || actorEmail || '';

    await setDoc(
      rRef,
      {
        ...sanitized,
        driverUid: ownerUid || sanitized.driverUid || null,
        driverEmail,
        syncedAt: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `driver_readings/${reading.id}`);
    return false;
  }
}

/**
 * Syncs a healthcare item to Firestore collection 'healthcare_items'
 */
export async function syncHealthcareItemToFirestore(item: any): Promise<boolean> {
  if (!db || !item?.id) return false;
  try {
    const itemRef = doc(db, 'healthcare_items', item.id);
    const sanitized = sanitizeForFirestoreLimit(item);
    await setDoc(itemRef, { ...sanitized, syncedAt: new Date().toISOString(), updatedAt: serverTimestamp() }, { merge: true });
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `healthcare_items/${item.id}`);
    return false;
  }
}

/**
 * Syncs a scheduled surgery to Firestore collection 'scheduled_surgeries'
 */
export async function syncScheduledSurgeryToFirestore(surg: any): Promise<boolean> {
  if (!db || !surg?.id) return false;
  try {
    const surgRef = doc(db, 'scheduled_surgeries', surg.id);
    const sanitized = sanitizeForFirestoreLimit(surg);
    const doctorEmail = resolveIndexedUserEmail(surg.doctorId, surg.doctorEmail) || '';
    const hospitalEmail = resolveIndexedUserEmail(surg.hospitalId, surg.hospitalEmail) || '';
    await setDoc(
      surgRef,
      { ...sanitized, doctorEmail, hospitalEmail, syncedAt: new Date().toISOString(), updatedAt: serverTimestamp() },
      { merge: true }
    );
    return true;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.WRITE, `scheduled_surgeries/${surg.id}`);
    return false;
  }
}

/**
 * Live test to verify if Cloud Firestore rules permit reads and writes
 */
export async function testFirestoreConnection(): Promise<{
  connected: boolean;
  permissionGranted: boolean;
  error?: string;
  projectId: string;
}> {
  if (!db) {
    return {
      connected: false,
      permissionGranted: false,
      error: 'Firestore client not initialized',
      projectId: firebaseConfig.projectId,
    };
  }

  try {
    await getDocs(collection(db, 'users'));
    return {
      connected: true,
      permissionGranted: true,
      projectId: firebaseConfig.projectId,
    };
  } catch (err: any) {
    return {
      connected: true,
      permissionGranted: false,
      error: err?.message,
      projectId: firebaseConfig.projectId,
    };
  }
}

export async function syncEntireEcosystemToFirestore(
  snapshot: any,
  pruneOrphans: boolean = true
): Promise<{
  success: boolean;
  syncedCount: number;
  permissionDenied?: boolean;
  error?: string;
  details?: Record<string, number>;
}> {
  if (!db) {
    return { success: false, syncedCount: 0, error: 'Cloud Firestore is not initialized' };
  }

  let count = 0;
  const details: Record<string, number> = {
    users: 0,
    admin: 0,
    hospitals: 0,
    patients: 0,
    doctor: 0,
    appointments: 0,
    emergencies: 0,
    prescriptions: 0,
    iotReadings: 0,
    driverReadings: 0,
    patientRequests: 0,
    doctorLeaves: 0,
    items: 0,
    scheduledSurgeries: 0,
  };

  try {
    const validUserIds = new Set<string>();

    if (snapshot.users && Array.isArray(snapshot.users)) {
      indexUsersForFirestoreSync(snapshot.users);
      for (const u of snapshot.users) {
        validUserIds.add(u.id);
        if (await syncUserToFirestore(u)) {
          count++;
          details.users++;
          if (u.role === 'admin') details.admin++;
          else if (u.role === 'hospital') details.hospitals++;
          else if (u.role === 'patient') details.patients++;
          else if (u.role === 'doctor') details.doctor++;
        }
      }
    }

    if (pruneOrphans) {
      const collectionsToCheck = ['users'];
      for (const cName of collectionsToCheck) {
        try {
          const snap = await getDocs(collection(db, cName));
          for (const docItem of snap.docs) {
            if (!validUserIds.has(docItem.id)) {
              await deleteDoc(doc(db, cName, docItem.id));
            }
          }
        } catch (e: unknown) {
          reportFirestoreDiagnostic(e, OperationType.LIST, cName);
        }
      }
    }

    if (snapshot.appointments && Array.isArray(snapshot.appointments)) {
      for (const a of snapshot.appointments) {
        if (await syncAppointmentToFirestore(a)) { count++; details.appointments++; }
      }
    }
    const emgList = snapshot.emergencies || snapshot.emergencyAlerts;
    if (emgList && Array.isArray(emgList)) {
      for (const e of emgList) {
        if (await syncEmergencyToFirestore(e)) { count++; details.emergencies++; }
      }
    }
    if (snapshot.prescriptions && Array.isArray(snapshot.prescriptions)) {
      for (const p of snapshot.prescriptions) {
        if (await syncPrescriptionToFirestore(p)) { count++; details.prescriptions++; }
      }
    }
    if (snapshot.iotReadings && Array.isArray(snapshot.iotReadings)) {
      for (const r of snapshot.iotReadings) {
        if (await syncIoTReadingToFirestore(r)) { count++; details.iotReadings++; }
      }
    }
    if (snapshot.driverReadings && Array.isArray(snapshot.driverReadings)) {
      for (const d of snapshot.driverReadings) {
        if (await syncDriverReadingToFirestore(d)) { count++; details.driverReadings++; }
      }
    }
    const reqList = snapshot.patientRequests || snapshot.patientDoctorRequests;
    if (reqList && Array.isArray(reqList)) {
      for (const req of reqList) {
        if (await syncPatientRequestToFirestore(req)) { count++; details.patientRequests++; }
      }
    }
    const leavesList = snapshot.doctorLeaves || snapshot.doctorLeaveRequests;
    if (leavesList && Array.isArray(leavesList)) {
      for (const l of leavesList) {
        if (await syncDoctorLeaveToFirestore(l)) { count++; details.doctorLeaves++; }
      }
    }
    const itemsList = snapshot.items || snapshot.healthcareItems;
    if (itemsList && Array.isArray(itemsList)) {
      for (const it of itemsList) {
        if (await syncHealthcareItemToFirestore(it)) { count++; details.items++; }
      }
    }
    if (snapshot.scheduledSurgeries && Array.isArray(snapshot.scheduledSurgeries)) {
      for (const s of snapshot.scheduledSurgeries) {
        if (await syncScheduledSurgeryToFirestore(s)) { count++; details.scheduledSurgeries++; }
      }
    }

    return { success: true, syncedCount: count, details };
  } catch (err: any) {
    return { success: false, syncedCount: count, error: err.message, details };
  }
}

export const syncFullEcosystemToFirestore = syncEntireEcosystemToFirestore;

/**
 * Syncs all current in-memory ecosystem users and documents into Cloud Firestore
 */
export async function syncAllUsersToFirestore(users: User[]): Promise<{ success: boolean; count: number; error?: string }> {
  if (!db) {
    return { success: false, count: 0, error: 'Cloud Firestore is not initialized' };
  }

  indexUsersForFirestoreSync(users);
  let successCount = 0;
  try {
    for (const u of users) {
      const ok = await syncUserToFirestore(u);
      if (ok) successCount++;
    }
    return { success: true, count: successCount };
  } catch (err: any) {
    return { success: false, count: successCount, error: err.message };
  }
}

/**
 * Reads all documents from Cloud Firestore 'users' collection
 */
export async function fetchUsersFromFirestore(): Promise<any[]> {
  if (!db) return [];
  try {
    const usersCol = collection(db, 'users');
    const snapshot = await getDocs(usersCol);
    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    indexUsersForFirestoreSync(docs);
    return docs;
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.LIST, 'users');
    return [];
  }
}

/**
 * Reads all documents from Cloud Firestore 'documents' collection
 */
export async function fetchDocumentsFromFirestore(): Promise<any[]> {
  if (!db) return [];
  try {
    const docsCol = collection(db, 'documents');
    const snapshot = await getDocs(docsCol);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err: unknown) {
    reportFirestoreDiagnostic(err, OperationType.LIST, 'documents');
    return [];
  }
}
