import {
  collection,
  onSnapshot,
  query,
  where,
  Query,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db } from './firebaseAuth';
import { OperationType, reportFirestoreDiagnostic } from './firestoreErrorHandler';
import { indexUsersForFirestoreSync } from './firestoreSync';

export type SyncTopic =
  | 'users'
  | 'emergencies'
  | 'appointments'
  | 'prescriptions'
  | 'approvals'
  | 'profile'
  | 'vitals'
  | 'driver'
  | 'all';

export interface RealtimeUserContext {
  id?: string;
  email?: string;
  role?: 'admin' | 'hospital' | 'doctor' | 'patient' | string;
}

interface SyncPayload {
  topic: SyncTopic;
  timestamp: number;
  detail?: any;
}

const CHANNEL_NAME = 'smarthealth-ecosystem-sync-v1';
const STORAGE_KEY = 'smarthealth_sync_pulse';
const WINDOW_EVENT = 'smarthealth:ecosystem-sync';

const MASTER_ADMIN_EMAILS = new Set([
  'aivirtualcare@gmail.com',
  'hemanthreddychilla220507@gmail.com',
]);

// Collections that allow safe directory/catalog reads even before Firebase Auth finishes hydrating
const PUBLIC_READ_COLLECTIONS = new Set(['users', 'healthcare_items']);

let broadcastChannel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!broadcastChannel) {
    try {
      broadcastChannel = new BroadcastChannel(CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return broadcastChannel;
}

function getStoredSessionUser(): RealtimeUserContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem('smarthealth_user') ||
      localStorage.getItem('shm_current_user') ||
      localStorage.getItem('user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.id || parsed.email)) {
        return {
          id: parsed.id,
          email: parsed.email,
          role: parsed.role,
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function mapCollectionToTopic(colName: string): SyncTopic {
  switch (colName) {
    case 'emergency_alerts':
    case 'emergencies':
      return 'emergencies';
    case 'appointments':
      return 'appointments';
    case 'prescriptions':
      return 'prescriptions';
    case 'patient_requests':
    case 'doctor_leaves':
      return 'approvals';
    case 'iot_readings':
      return 'vitals';
    case 'driver_readings':
      return 'driver';
    default:
      return 'users';
  }
}

/**
 * Merges incoming real-time Firestore snapshot records into an existing state array by `id`,
 * preserving newest items first without duplicating entries or dropping server-only fields.
 */
export function mergeLiveRecordsById<T extends { id: string }>(
  existing: T[],
  incoming: T[],
  sortFn?: (a: T, b: T) => number
): T[] {
  if (!incoming || incoming.length === 0) return existing;
  const map = new Map<string, T>();
  for (const item of existing) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of incoming) {
    if (!item?.id) continue;
    const prev = map.get(item.id);
    map.set(item.id, prev ? { ...prev, ...item } : item);
  }
  const merged = Array.from(map.values());
  if (sortFn) {
    merged.sort(sortFn);
  }
  return merged;
}

/**
 * Builds RLS-compliant Firestore queries for a given collection & user context so
 * `onSnapshot` receives instant cross-device pushes without triggering permission errors.
 */
function buildScopedQueries(
  colName: string,
  fbUser: FirebaseUser | null,
  ctx: RealtimeUserContext | null
): Array<{ ref: Query<DocumentData>; label: string }> {
  const colRef = collection(db, colName);

  // Public directory/catalog collections can subscribe directly
  if (PUBLIC_READ_COLLECTIONS.has(colName)) {
    return [{ ref: colRef, label: colName }];
  }

  // Protected clinical collections require Firebase Authentication for Firestore rules
  if (!fbUser) {
    return [];
  }

  const fbEmail = (fbUser.email || '').trim().toLowerCase();
  const isVerifiedMasterAdmin =
    fbUser.emailVerified === true && MASTER_ADMIN_EMAILS.has(fbEmail);

  if (isVerifiedMasterAdmin || ctx?.role === 'admin') {
    if (isVerifiedMasterAdmin) {
      return [{ ref: colRef, label: `${colName}:admin` }];
    }
  }

  const role = ctx?.role || '';

  if (colName === 'emergency_alerts') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (role === 'hospital') {
      if (fbEmail) {
        queries.push({
          ref: query(colRef, where('targetHospitalEmail', '==', fbEmail)),
          label: `${colName}:hospitalEmail`,
        });
      }
      queries.push({
        ref: query(colRef, where('broadcast', '==', true)),
        label: `${colName}:broadcast`,
      });
    } else if (role === 'doctor') {
      if (fbEmail) {
        queries.push({
          ref: query(colRef, where('doctorEmail', '==', fbEmail)),
          label: `${colName}:doctorEmail`,
        });
      }
      queries.push({
        ref: query(colRef, where('broadcast', '==', true)),
        label: `${colName}:broadcast`,
      });
    } else {
      if (fbEmail) {
        queries.push({
          ref: query(colRef, where('patientEmail', '==', fbEmail)),
          label: `${colName}:patientEmail`,
        });
      }
      queries.push({
        ref: query(colRef, where('patientUid', '==', fbUser.uid)),
        label: `${colName}:patientUid`,
      });
    }
    return queries;
  }

  if (colName === 'appointments') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (role === 'hospital' && fbEmail) {
      queries.push({
        ref: query(colRef, where('hospitalEmail', '==', fbEmail)),
        label: `${colName}:hospitalEmail`,
      });
    } else if (role === 'doctor' && fbEmail) {
      queries.push({
        ref: query(colRef, where('doctorEmail', '==', fbEmail)),
        label: `${colName}:doctorEmail`,
      });
    } else {
      if (fbEmail) {
        queries.push({
          ref: query(colRef, where('patientEmail', '==', fbEmail)),
          label: `${colName}:patientEmail`,
        });
      }
      queries.push({
        ref: query(colRef, where('patientUid', '==', fbUser.uid)),
        label: `${colName}:patientUid`,
      });
    }
    return queries;
  }

  if (colName === 'prescriptions') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (role === 'doctor' && fbEmail) {
      queries.push({
        ref: query(colRef, where('doctorEmail', '==', fbEmail)),
        label: `${colName}:doctorEmail`,
      });
    } else if (fbEmail) {
      queries.push({
        ref: query(colRef, where('patientEmail', '==', fbEmail)),
        label: `${colName}:patientEmail`,
      });
    }
    return queries;
  }

  if (colName === 'patient_requests') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (role === 'doctor' && fbEmail) {
      queries.push({
        ref: query(colRef, where('doctorEmail', '==', fbEmail)),
        label: `${colName}:doctorEmail`,
      });
    } else if (role === 'hospital' && fbEmail) {
      queries.push({
        ref: query(colRef, where('hospitalEmail', '==', fbEmail)),
        label: `${colName}:hospitalEmail`,
      });
    } else if (fbEmail) {
      queries.push({
        ref: query(colRef, where('patientEmail', '==', fbEmail)),
        label: `${colName}:patientEmail`,
      });
    }
    return queries;
  }

  if (colName === 'doctor_leaves') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (role === 'hospital' && fbEmail) {
      queries.push({
        ref: query(colRef, where('hospitalEmail', '==', fbEmail)),
        label: `${colName}:hospitalEmail`,
      });
    } else if (fbEmail) {
      queries.push({
        ref: query(colRef, where('doctorEmail', '==', fbEmail)),
        label: `${colName}:doctorEmail`,
      });
    }
    return queries;
  }

  if (colName === 'iot_readings') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (fbEmail) {
      queries.push({
        ref: query(colRef, where('patientEmail', '==', fbEmail)),
        label: `${colName}:patientEmail`,
      });
    }
    queries.push({
      ref: query(colRef, where('patientUid', '==', fbUser.uid)),
      label: `${colName}:patientUid`,
    });
    return queries;
  }

  if (colName === 'driver_readings') {
    const queries: Array<{ ref: Query<DocumentData>; label: string }> = [];
    if (fbEmail) {
      queries.push({
        ref: query(colRef, where('driverEmail', '==', fbEmail)),
        label: `${colName}:driverEmail`,
      });
    }
    queries.push({
      ref: query(colRef, where('driverUid', '==', fbUser.uid)),
      label: `${colName}:driverUid`,
    });
    return queries;
  }

  return [];
}

/**
 * Broadcasts a state change across the current tab and other browser tabs immediately.
 */
export function broadcastEcosystemChange(topic: SyncTopic = 'all', detail?: any): void {
  if (typeof window === 'undefined') return;
  const payload: SyncPayload = { topic, timestamp: Date.now(), detail };

  try {
    window.dispatchEvent(new CustomEvent<SyncPayload>(WINDOW_EVENT, { detail: payload }));
  } catch {
    // ignore
  }

  try {
    const ch = getChannel();
    ch?.postMessage(payload);
  } catch {
    // ignore
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ topic, timestamp: payload.timestamp }));
  } catch {
    // ignore quota errors
  }
}

/**
 * Subscribes a dashboard to:
 *  1) Real-time Cloud Firestore `onSnapshot` listeners (with Firebase Auth readiness + role-scoped queries)
 *     pushing live documents directly via `onFirestoreSnapshot` AND triggering `onSync`
 *  2) Instant same-tab / cross-tab BroadcastChannel + CustomEvent + localStorage pulses
 *  3) Lightweight visible-tab background fallback poll for non-Firebase manual login sessions
 */
export function subscribeToEcosystemSync(options: {
  topics: SyncTopic[];
  firestoreCollections?: string[];
  userContext?: RealtimeUserContext | null;
  onSync: (topic: SyncTopic, detail?: any) => void;
  onFirestoreSnapshot?: (collectionName: string, docs: any[]) => void;
  pollIntervalMs?: number;
  debounceMs?: number;
}): () => void {
  const {
    topics,
    firestoreCollections = ['users', 'emergency_alerts'],
    userContext,
    onSync,
    onFirestoreSnapshot,
    pollIntervalMs = 5000,
    debounceMs = 200,
  } = options;

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let disposed = false;

  const matchesTopic = (incoming: SyncTopic) =>
    topics.includes('all') || incoming === 'all' || topics.includes(incoming);

  const scheduleSync = (topic: SyncTopic, detail?: any, immediate = false) => {
    if (disposed) return;
    if (immediate) {
      if (debounceTimer) clearTimeout(debounceTimer);
      onSync(topic, detail);
      return;
    }
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (!disposed) onSync(topic, detail);
    }, debounceMs);
  };

  // 1. Same-tab window event (immediate)
  const onWindowEvent = (ev: Event) => {
    const payload = (ev as CustomEvent<SyncPayload>).detail;
    if (!payload || matchesTopic(payload.topic)) {
      scheduleSync(payload?.topic || 'all', payload?.detail, true);
    }
  };
  window.addEventListener(WINDOW_EVENT, onWindowEvent);

  // 2. Cross-tab BroadcastChannel
  const ch = getChannel();
  const onChannelMsg = (ev: MessageEvent<SyncPayload>) => {
    if (!ev.data || matchesTopic(ev.data.topic)) {
      scheduleSync(ev.data?.topic || 'all', ev.data?.detail, false);
    }
  };
  ch?.addEventListener('message', onChannelMsg);

  // 3. Cross-tab localStorage fallback
  const onStorage = (ev: StorageEvent) => {
    if (ev.key === STORAGE_KEY && ev.newValue) {
      try {
        const parsed = JSON.parse(ev.newValue) as SyncPayload;
        if (matchesTopic(parsed.topic)) {
          scheduleSync(parsed.topic, undefined, false);
        }
      } catch {
        scheduleSync('all', undefined, false);
      }
    }
  };
  window.addEventListener('storage', onStorage);

  // 4. Real-time Cloud Firestore `onSnapshot` listeners with Auth lifecycle awareness
  let activeSnapshotUnsubs: Array<() => void> = [];

  const teardownSnapshots = () => {
    activeSnapshotUnsubs.forEach((fn) => {
      try {
        fn();
      } catch {
        // ignore
      }
    });
    activeSnapshotUnsubs = [];
  };

  const attachFirestoreListeners = (fbUser: FirebaseUser | null) => {
    if (disposed || !db) return;
    teardownSnapshots();

    const effectiveCtx = userContext || getStoredSessionUser();

    firestoreCollections.forEach((colName) => {
      const scopedQueries = buildScopedQueries(colName, fbUser, effectiveCtx);
      scopedQueries.forEach(({ ref, label }) => {
        let isInitialSnapshot = true;
        try {
          const unsub = onSnapshot(
            ref,
            (snapshot: QuerySnapshot<DocumentData>) => {
              if (disposed) return;
              const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

              if (colName === 'users' && docs.length > 0) {
                indexUsersForFirestoreSync(docs);
              }

              // Always deliver live Firestore documents directly to dashboard state
              if (onFirestoreSnapshot && docs.length > 0) {
                onFirestoreSnapshot(colName, docs);
              }

              if (isInitialSnapshot) {
                isInitialSnapshot = false;
                return;
              }

              // Subsequent live changes immediately trigger cross-device dashboard sync
              const mappedTopic = mapCollectionToTopic(colName);
              scheduleSync(
                mappedTopic,
                { source: 'firestore', collection: colName, label, count: docs.length, docs },
                false
              );
            },
            (err) => {
              reportFirestoreDiagnostic(err, OperationType.LIST, colName);
            }
          );
          activeSnapshotUnsubs.push(unsub);
        } catch (err) {
          reportFirestoreDiagnostic(err, OperationType.LIST, colName);
        }
      });
    });
  };

  // Attach immediately for current auth state AND re-attach automatically when Firebase Auth resolves/changes
  attachFirestoreListeners(auth?.currentUser || null);
  let unsubAuth: (() => void) | null = null;
  try {
    if (auth) {
      unsubAuth = onAuthStateChanged(auth, (fbUser) => {
        if (!disposed) {
          attachFirestoreListeners(fbUser);
        }
      });
    }
  } catch {
    // ignore if auth unavailable
  }

  // 5. Lightweight visible-tab background fallback poll (guarantees freshness for non-Firebase sessions too)
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  if (pollIntervalMs > 0) {
    pollTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        scheduleSync('all', { source: 'poll' }, false);
      }
    }, pollIntervalMs);
  }

  return () => {
    disposed = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    if (pollTimer) clearInterval(pollTimer);
    window.removeEventListener(WINDOW_EVENT, onWindowEvent);
    ch?.removeEventListener('message', onChannelMsg);
    window.removeEventListener('storage', onStorage);
    teardownSnapshots();
    if (unsubAuth) {
      try {
        unsubAuth();
      } catch {
        // ignore
      }
    }
  };
}
