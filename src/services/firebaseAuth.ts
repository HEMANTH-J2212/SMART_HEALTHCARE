import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  UserCredential,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '../../firebase-applet-config.json';

/**
 * Active Provisioned Firebase Configuration loaded authoritatively from `firebase-applet-config.json`.
 * Project ID: `total-freedom-z48x0`
 * Auth Domain: `total-freedom-z48x0.firebaseapp.com`
 * Firestore Database ID: `ai-studio-smarthealthmanag-a9377bd3-31c0-4b17-bacd-4c37880f767d`
 */
export const firebaseConfig = {
  apiKey: firebaseAppletConfig.apiKey,
  authDomain: firebaseAppletConfig.authDomain,
  projectId: firebaseAppletConfig.projectId,
  storageBucket: firebaseAppletConfig.storageBucket,
  messagingSenderId: firebaseAppletConfig.messagingSenderId,
  appId: firebaseAppletConfig.appId,
  measurementId: firebaseAppletConfig.measurementId || '',
  oAuthClientId: firebaseAppletConfig.oAuthClientId || '',
  firestoreDatabaseId: firebaseAppletConfig.firestoreDatabaseId
};

// Backwards-compatible alias pointing to the active Firebase project configuration
export const smartHealthFirebaseConfig = firebaseConfig;

export const AUTHORIZED_PRODUCTION_DOMAINS = [
  'shm-systems.ai.studio',
  'shm-systems-818844908041.asia-southeast1.run.app',
  'ais-dev-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app',
  'ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app',
  'ais-mob-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app',
  'total-freedom-z48x0.firebaseapp.com',
  'total-freedom-z48x0.web.app',
  'localhost'
];

// 1. Initialize Primary Firebase App (connected to provisioned Firestore database & matching API key)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Firebase Authentication instance (unified on active project)
export const auth = getAuth(app);
export const smartHealthAuth = auth;

// 3. Initialize Firebase Cloud Firestore with provisioned database ID & long-polling transport
// (prevents WebChannel proxy/iframe "client is offline" errors while keeping full real-time onSnapshot)
function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db: Firestore = createFirestoreInstance();
export const smartHealthDb: Firestore = db;

// Track live Authorized Domains for the active Firebase Auth project
let liveAuthorizedDomains: string[] = [
  'total-freedom-z48x0.firebaseapp.com',
  'total-freedom-z48x0.web.app',
  'shm-systems-818844908041.asia-southeast1.run.app',
  'shm-systems.ai.studio',
  'ais-dev-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app',
  'ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app',
  'ais-mob-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app'
];

function doesDomainMatchList(hostname: string, domains: string[]): boolean {
  const cleanHost = hostname.trim().toLowerCase();
  return domains.some((d) => {
    const cleanDomain = d.trim().toLowerCase();
    return cleanHost === cleanDomain || cleanHost.endsWith(`.${cleanDomain}`);
  });
}

/**
 * Returns the full environment-specific OAuth redirect/callback URIs for Firebase Auth
 * and Google Cloud OAuth 2.0 Client configuration.
 */
export function getOAuthCallbackUrls(): {
  firebaseHandlerUrl: string;
  currentOriginCallbackUrl: string;
  oAuthClientId: string;
} {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app';
  return {
    firebaseHandlerUrl: `https://${firebaseConfig.authDomain}/__/auth/handler`,
    currentOriginCallbackUrl: `${origin}/__/auth/handler`,
    oAuthClientId: firebaseConfig.oAuthClientId,
  };
}

/**
 * Fetches the live `authorizedDomains` list for the active Firebase project directly
 * from Google Identity Toolkit.
 */
export async function refreshSmartHealthAuthorizedDomains(): Promise<string[]> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${firebaseConfig.apiKey}`
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.authorizedDomains) && data.authorizedDomains.length > 0) {
        liveAuthorizedDomains = data.authorizedDomains;
      }
    }
  } catch {
    // Keep cached list if offline
  }
  return liveAuthorizedDomains;
}

// Validate connection to Firestore and pre-fetch live authorized domains on boot
async function testConnection() {
  refreshSmartHealthAuthorizedDomains();
  if (typeof window !== 'undefined') {
    window.addEventListener('focus', () => {
      refreshSmartHealthAuthorizedDomains();
    });
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// 4. Configure GoogleAuthProvider to force the real Google account selector popup
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function getFirebaseAuthorizedDomainsConsoleUrl(
  projectId: string = firebaseConfig.projectId
): string {
  return `https://console.firebase.google.com/project/${projectId}/authentication/settings`;
}

/**
 * Verifies whether the current browser hostname is in the active Firebase project's
 * Authorized Domains list.
 */
export function isCurrentDomainAuthorized(): {
  hostname: string;
  origin: string;
  isAuthorized: boolean;
  isSmartHealthBrandAuthorized: boolean;
  projectId: string;
} {
  const hostname =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app';
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app';
  const isLiveAuthorized = doesDomainMatchList(hostname, liveAuthorizedDomains);
  const isAuthorized =
    isLiveAuthorized ||
    AUTHORIZED_PRODUCTION_DOMAINS.some(
      (d) => d === hostname || hostname.endsWith('.ai.studio') || hostname.endsWith('.run.app')
    );
  return {
    hostname,
    origin,
    isAuthorized,
    isSmartHealthBrandAuthorized: isLiveAuthorized,
    projectId: firebaseConfig.projectId
  };
}

/**
 * Executes real Google Sign-In using Firebase's standard `signInWithPopup(auth, provider)`
 * against the active `firebase-applet-config.json` project (`total-freedom-z48x0`).
 */
export async function signInWithGooglePopup(): Promise<UserCredential> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const currentHost =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : 'ais-pre-agnngcgcncmh4v642hscyo-369323863521.asia-east1.run.app';

  try {
    return await signInWithPopup(auth, provider);
  } catch (err: any) {
    const code = err?.code || '';
    const msg = err?.message || '';

    if (
      code === 'auth/unauthorized-domain' ||
      msg.includes('auth/unauthorized-domain')
    ) {
      const domainErr: any = new Error(
        `Domain "${currentHost}" is not yet added to your Firebase Console Authorized Domains list.`
      );
      domainErr.code = 'auth/unauthorized-domain';
      domainErr.unauthorizedDomain = currentHost;
      domainErr.consoleUrl = getFirebaseAuthorizedDomainsConsoleUrl(firebaseConfig.projectId);
      throw domainErr;
    }

    if (code === 'auth/popup-blocked' || msg.includes('auth/popup-blocked')) {
      const popupErr: any = new Error(
        'Your browser blocked the Google Sign-In popup window. Please allow popups for this site in your browser address bar and click "Continue with Google" again.'
      );
      popupErr.code = 'auth/popup-blocked';
      throw popupErr;
    }

    throw err;
  }
}

// Alias for backwards compatibility across components
export const triggerGoogleSignInWithPopup = async () => {
  const cred = await signInWithGooglePopup();
  return {
    email: cred.user.email || '',
    displayName: cred.user.displayName || cred.user.email?.split('@')[0] || '',
    photoURL: cred.user.photoURL || undefined,
    uid: cred.user.uid,
  };
};

/**
 * Direct URL generator to accounts.google.com account chooser using the active project's OAuth Client ID
 */
export function getGoogleAccountChooserUrl(clientId?: string): string {
  const id = clientId || firebaseConfig.oAuthClientId;
  const { firebaseHandlerUrl } = getOAuthCallbackUrls();
  return `https://accounts.google.com/v3/signin/accountchooser?prompt=select_account&client_id=${encodeURIComponent(id)}&redirect_uri=${encodeURIComponent(firebaseHandlerUrl)}`;
}

/**
 * Signs out the currently authenticated Firebase user.
 */
export async function signOutGoogle(): Promise<void> {
  await signOut(auth);
}

/**
 * Helper to subscribe to Firebase Auth state changes.
 */
export function onFirebaseAuthStateChange(callback: (user: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, callback);
}


