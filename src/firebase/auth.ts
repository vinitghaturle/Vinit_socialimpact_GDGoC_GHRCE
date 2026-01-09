
'use client';

import {
  Auth,
  signInWithRedirect,
  GoogleAuthProvider,
  GithubAuthProvider,
  getRedirectResult,
  AuthError,
} from 'firebase/auth';

/**
 * Initiates Google Sign-In flow using redirect.
 */
export function signInWithGoogle(auth: Auth) {
  const provider = new GoogleAuthProvider();
  return signInWithRedirect(auth, provider);
}

/**
 * Initiates GitHub Sign-In flow using redirect.
 */
export function signInWithGitHub(auth: Auth) {
  const provider = new GithubAuthProvider();
  return signInWithRedirect(auth, provider);
}

/**
 * Handles the result of a redirect sign-in operation.
 * This should be called when the app loads on the redirect page.
 * @param auth The Firebase Auth instance.
 * @param onError A callback to handle any errors.
 */
export async function handleRedirectResult(auth: Auth, onError: (error: AuthError) => void) {
    try {
        await getRedirectResult(auth);
    } catch (error) {
        onError(error as AuthError);
    }
}
