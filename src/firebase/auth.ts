'use client';

import {
  Auth,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
} from 'firebase/auth';

/**
 * Initiates Google Sign-In flow.
 */
export function signInWithGoogle(auth: Auth) {
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

/**
 * Initiates GitHub Sign-In flow.
 */
export function signInWithGitHub(auth: Auth) {
  const provider = new GithubAuthProvider();
  return signInWithPopup(auth, provider);
}
