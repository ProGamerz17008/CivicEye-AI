import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';

const SCOPES = [
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/drive.file'
];

let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;
let isSigningIn = false;

// Function to dynamically load Firebase configuration and initialize Auth
export async function getFirebaseAuth() {
  if (getApps().length > 0) {
    return getAuth(getApp());
  }

  try {
    const response = await fetch('/firebase-applet-config.json');
    if (!response.ok) {
      throw new Error('Config file not found');
    }
    const config = await response.json();
    const app = initializeApp(config);
    return getAuth(app);
  } catch (error) {
    console.warn('Firebase configuration could not be loaded. Operating in mock or local override state.', error);
    return null;
  }
}

export async function googleSignIn() {
  const auth = await getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Auth is not configured. Please complete the OAuth setup card below first.');
  }

  const provider = new GoogleAuthProvider();
  SCOPES.forEach(scope => provider.addScope(scope));

  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to retrieve access token from Google sign-in.');
    }

    cachedAccessToken = credential.accessToken;
    cachedUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Google Auth login error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
}

export async function googleSignOut() {
  const auth = await getFirebaseAuth();
  if (auth) {
    await signOut(auth);
  }
  cachedAccessToken = null;
  cachedUser = null;
}

export function listenToAuthState(
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) {
  getFirebaseAuth().then(auth => {
    if (!auth) {
      onAuthFailure();
      return;
    }

    return onAuthStateChanged(auth, (user) => {
      if (user) {
        cachedUser = user;
        if (cachedAccessToken) {
          onAuthSuccess(user, cachedAccessToken);
        } else {
          // If we have a user but no cached token, they need to sign in to grant scopes
          onAuthFailure();
        }
      } else {
        cachedUser = null;
        cachedAccessToken = null;
        onAuthFailure();
      }
    });
  }).catch(() => {
    onAuthFailure();
  });
}

export function getCachedAccessToken() {
  return cachedAccessToken;
}

export function getCachedUser() {
  return cachedUser;
}
