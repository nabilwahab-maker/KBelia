import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer, enableNetwork } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// CRITICAL: Bind to configured firestoreDatabaseId and let Firestore auto-detect
// buffering proxies instead of forcing legacy XHR long-polling with an 8s rotation
// timeout (longPollingTimeout rotates idle polls rather than fixing connection timeouts).
export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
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

let connectionCheckInFlight = false;

// Safe connection test on boot using getDocFromServer
export async function testConnection() {
  if (connectionCheckInFlight) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  connectionCheckInFlight = true;
  try {
    const testDoc = await getDocFromServer(doc(db, 'test', 'connection'));
    if (testDoc.exists()) {
      console.log('Firestore connected.');
    }
  } catch (error) {
    const err = error as { code?: string; message?: string };
    const message = err?.message || '';
    if (message.includes('the client is offline') || err?.code === 'unavailable') {
      console.warn('Firestore backend temporarily unreachable; operating with local fallback until reconnected.');
    } else {
      console.debug('Firestore connection check notice:', message || error);
    }
  } finally {
    connectionCheckInFlight = false;
  }
}

// Run connection check in background and re-enable/re-check when network returns
if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    testConnection().catch(() => {});
  }, 0);
  window.addEventListener('online', () => {
    enableNetwork(db)
      .catch(() => {})
      .finally(() => {
        testConnection().catch(() => {});
      });
  });
} else {
  testConnection().catch(() => {});
}
