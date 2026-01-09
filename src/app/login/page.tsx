
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Github, Loader2 } from 'lucide-react';
import { useAuth, useUser } from '@/firebase';
import { signInWithGoogle, signInWithGitHub, handleRedirectResult } from '@/firebase/auth';
import Image from 'next/image';

function GoogleIcon() {
    return (
        <Image src="https://www.svgrepo.com/show/475656/google-color.svg" loading="lazy" alt="google logo" width="20" height="20" />
    )
}

export default function LoginPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const [isSigningIn, setIsSigningIn] = useState(true); // Start as true to handle redirect

  useEffect(() => {
    // This effect runs on component mount to check for a redirect result.
    handleRedirectResult(auth, (error) => {
        if (error) {
            console.error('Redirect Sign-In Error:', error);
        }
        // If successful, the user state will be updated by the onAuthStateChanged listener,
        // which will trigger the second useEffect.
    }).finally(() => {
        // Whether there was a redirect or not, we can stop the main loading spinner.
        // If a user is logged in, the second effect will handle the redirect to dashboard.
        // If not, the login buttons will be shown.
        setIsSigningIn(false);
    });
  }, [auth]);

  useEffect(() => {
    // This effect reacts to changes in user state.
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGoogle(auth);
      // Redirect will happen, so no need to set isSigningIn back to false here.
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      setIsSigningIn(false);
    }
  };

  const handleGitHubSignIn = async () => {
    setIsSigningIn(true);
    try {
      await signInWithGitHub(auth);
      // Redirect will happen.
    } catch (error) {
      console.error('GitHub Sign-In Error:', error);
      setIsSigningIn(false);
    }
  };
  
  // Show a loader if we are in the process of signing in, or if the initial user state is still loading.
  // Also, keep showing loader if user object is present, as we are about to redirect.
  if (isUserLoading || isSigningIn || user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 7L12 12L22 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 12V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <CardTitle className="text-2xl font-bold font-headline">Welcome to MicroGigPath</CardTitle>
          <CardDescription>Sign in to build your career path.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
              <GoogleIcon />
              Sign in with Google
            </Button>
            <Button variant="outline" className="w-full" onClick={handleGitHubSignIn}>
              <Github className="mr-2 h-4 w-4" />
              Sign in with GitHub
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
