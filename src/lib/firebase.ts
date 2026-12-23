import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// CRITICAL: Bind to configured firestoreDatabaseId, force long-polling so
// proxied/iframe environments never stall on WebChannel streaming, and use a
// clean in-memory cache to avoid stale target ID assertions across refreshes.
// Never combine experimentalForceLongPolling with experimentalAutoDetectLongPolling.
export const db = initializeFirestore(
  app,
  {
    localCache: memoryLocalCache(),
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true
  },
  firebaseConfig.firestoreDatabaseId
);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type FirestoreConnectionStatus = 'online' | 'offline' | 'retrying';

let connectionStatus: FirestoreConnectionStatus = 'online';
const connectionListeners = new Set<(status: FirestoreConnectionStatus) => void>();

function setConnectionStatus(next: FirestoreConnectionStatus) {
  if (connectionStatus === next) return;
  connectionStatus = next;
  connectionListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // ignore listener error
    }
  });
}

export function subscribeFirestoreConnectionStatus(
  listener: (status: FirestoreConnectionStatus) => void
): () => void {
  connectionListeners.add(listener);
  listener(connectionStatus);
  return () => {
    connectionListeners.delete(listener);
  };
}

export function isFirestoreNetworkError(error: unknown): boolean {
  const err = error as { code?: string; message?: string };
  const code = String(err?.code || '').toLowerCase();
  const message = String(err?.message || '').toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    message.includes('the client is offline') ||
    message.includes('could not reach cloud firestore') ||
    message.includes("backend didn't respond") ||
    message.includes('network request failed') ||
    message.includes('failed to fetch')
  );
}

let connectionCheckInFlight = false;
let reconnectTimer: number | null = null;
let reconnectAttempt = 0;
const MAX_SILENT_RECONNECT_ATTEMPTS = 3;
const SILENT_RECONNECT_BASE_MS = 5000;
const SILENT_RECONNECT_MAX_MS = 30000;

function clearSilentReconnectTimer() {
  if (typeof window !== 'undefined' && reconnectTimer !== null) {
    window.clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

function scheduleSilentReconnect() {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (reconnectTimer !== null || reconnectAttempt >= MAX_SILENT_RECONNECT_ATTEMPTS) return;

  const delay = Math.min(
    SILENT_RECONNECT_BASE_MS * Math.pow(2, reconnectAttempt),
    SILENT_RECONNECT_MAX_MS
  );
  reconnectAttempt += 1;

  reconnectTimer = window.setTimeout(() => {
    reconnectTimer = null;
    void testConnection();
  }, delay);
}

export function reportFirestoreOffline() {
  setConnectionStatus('offline');
  scheduleSilentReconnect();
}

export function reportFirestoreOnline() {
  reconnectAttempt = 0;
  clearSilentReconnectTimer();
  setConnectionStatus('online');
}

// Safe connection test using getDocFromServer; any backend reply (even missing doc or permission notice) confirms connectivity.
// Never call enableNetwork(db) repeatedly while watch streams are active (causes WatchChangeAggregator assertion ca9/b815 in Firestore 12.x).
export async function testConnection(): Promise<boolean> {
  if (connectionCheckInFlight) return connectionStatus === 'online';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    setConnectionStatus('offline');
    return false;
  }
  connectionCheckInFlight = true;
  try {
    const testDoc = await getDocFromServer(doc(db, 'test', 'connection'));
    reportFirestoreOnline();
    if (testDoc.exists()) {
      console.log('Firestore connected.');
    }
    return true;
  } catch (error) {
    if (isFirestoreNetworkError(error)) {
      reportFirestoreOffline();
      console.warn('Firestore backend temporarily unreachable; relying on SDK background reconnect.');
      return false;
    }
    // Server responded (e.g., permission-denied or not-found), so backend IS reachable
    reportFirestoreOnline();
    return true;
  } finally {
    connectionCheckInFlight = false;
  }
}

export async function retryFirestoreConnection(): Promise<boolean> {
  setConnectionStatus('retrying');
  return testConnection();
}

// Delay initial ping briefly so auth & initial state hydration do not contend with the boot check
if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    testConnection().catch(() => {});
  }, 1200);
  window.addEventListener('offline', () => {
    clearSilentReconnectTimer();
    setConnectionStatus('offline');
  });
  window.addEventListener('online', () => {
    reconnectAttempt = 0;
    clearSilentReconnectTimer();
    testConnection().catch(() => {});
  });
} else {
  testConnection().catch(() => {});
}
