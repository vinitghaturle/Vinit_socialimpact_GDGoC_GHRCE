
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
 * This should be called when the app loads to check if it's the destination of a redirect.
 * @param auth The Firebase Auth instance.
 * @param onError A callback to handle any errors during the redirect result processing.
 */
export async function handleRedirectResult(auth: Auth, onError: (error: AuthError) => void) {
    try {
        // This promise resolves with the user credential on a successful sign-in redirect.
        // It resolves with null if the page is not the destination of a redirect.
        await getRedirectResult(auth);
    } catch (error) {
        // This can happen if the user cancels the sign-in, or if there's another error.
        onError(error as AuthError);
    }
}
