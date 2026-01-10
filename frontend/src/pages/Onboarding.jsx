import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { H1, H2, Body, BodyLarge } from '../components/design/Typography'
import Button from '../components/design/Button'
import StepIndicator, { StepLabel } from '../components/design/StepIndicator'
import ProgressBar from '../components/design/ProgressBar'
import Card from '../components/design/Card'

const TOTAL_STEPS = 4

export default function Onboarding() {
  // Load step from sessionStorage or start at 1
  const [currentStep, setCurrentStep] = useState(() => {
    const saved = sessionStorage.getItem('onboarding_step')
    return saved ? parseInt(saved, 10) : 1
  })
  const [direction, setDirection] = useState(1) // 1 for forward, -1 for backward
  const navigate = useNavigate()
  const { signInWithGoogle, signInWithGitHub, user } = useAuth()

  const progress = (currentStep / TOTAL_STEPS) * 100

  // Save step to sessionStorage whenever it changes
  useEffect(() => {
    sessionStorage.setItem('onboarding_step', currentStep.toString())
  }, [currentStep])

  // Handle OAuth returns - advance step if user just authenticated
  useEffect(() => {
    if (user) {
      // Check if we just completed an OAuth flow
      const justCompletedOAuth = sessionStorage.getItem('oauth_in_progress')
      
      if (justCompletedOAuth) {
        const lastStep = parseInt(justCompletedOAuth, 10)
        
        // Clear the flag
        sessionStorage.removeItem('oauth_in_progress')
        
        // Advance to next step
        if (lastStep === 2) {
          setDirection(1)
          setCurrentStep(3)
        } else if (lastStep === 3) {
          setDirection(1)
          setCurrentStep(4)
        }
      }
    }
  }, [user])

  const goToNextStep = () => {
    if (currentStep < TOTAL_STEPS) {
      setDirection(1)
      setCurrentStep(currentStep + 1)
    }
  }

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setDirection(-1)
      setCurrentStep(currentStep - 1)
    }
  }

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? '-100%' : '100%',
      opacity: 0,
    }),
  }

  const transition = {
    duration: 0.4,
    ease: [0.16, 1, 0.3, 1], // Career Dreamer-style easing
  }

  return (
    <div className="step-container bg-gradient-to-b from-white to-brand-light">
      <div className="step-content">
        {/* Progress Indicators */}
        <div className="mb-8 space-y-4">
          <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          <StepLabel currentStep={currentStep} totalSteps={TOTAL_STEPS} />
          <ProgressBar progress={progress} />
        </div>

        {/* Step Content */}
        <div className="relative overflow-hidden" style={{ minHeight: '400px' }}>
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transition}
              className="absolute w-full"
            >
              {currentStep === 1 && <Step1 onNext={goToNextStep} />}
              {currentStep === 2 && <Step2 onNext={goToNextStep} onBack={goToPreviousStep} signInWithGoogle={signInWithGoogle} />}
              {currentStep === 3 && <Step3 onNext={goToNextStep} onBack={goToPreviousStep} signInWithGitHub={signInWithGitHub} user={user} />}
              {currentStep === 4 && <Step4 navigate={navigate} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// Step 1: Welcome
function Step1({ onNext }) {
  return (
    <Card className="text-center p-12">
      <H1 className="mb-6">Welcome to GitHub Hiring Signal</H1>
      <BodyLarge className="mb-8">
        We'll help you build a professional hiring profile backed by your real GitHub work experience.
        This takes just a few minutes.
      </BodyLarge>
      <div className="space-y-4">
        <div className="text-left max-w-md mx-auto space-y-3">
          <div className="flex items-start space-x-3">
            <svg className="w-6 h-6 text-brand-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <Body>Connect your Google and GitHub accounts</Body>
          </div>
          <div className="flex items-start space-x-3">
            <svg className="w-6 h-6 text-brand-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <Body>We analyze your GitHub contributions</Body>
          </div>
          <div className="flex items-start space-x-3">
            <svg className="w-6 h-6 text-brand-primary flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <Body>Get a verified professional profile</Body>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <Button variant="primary" size="lg" onClick={onNext}>
          Let's Get Started
        </Button>
      </div>
    </Card>
  )
}

// Step 2: Google OAuth
function Step2({ onNext, onBack, signInWithGoogle }) {
  const [loading, setLoading] = useState(false)

  const handleSignIn = async () => {
    setLoading(true)
    // Mark that we're starting OAuth from step 2
    sessionStorage.setItem('oauth_in_progress', '2')
    const { error } = await signInWithGoogle()
    if (error) {
      alert('Authentication failed: ' + error.message)
      sessionStorage.removeItem('oauth_in_progress')
      setLoading(false)
    }
    // OAuth will redirect - useEffect will handle advancing step
  }

  return (
    <Card className="text-center p-12">
      <H2 className="mb-4">Sign In with Google</H2>
      <BodyLarge className="mb-8">
        We use Google for secure authentication. Your GitHub data stays private and you can delete it anytime.
      </BodyLarge>
      
      <div className="mb-8">
        <Button
          variant="primary"
          size="lg"
          onClick={handleSignIn}
          loading={loading}
          className="inline-flex items-center space-x-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </Button>
      </div>

      <div className="flex justify-between mt-8">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </Card>
  )
}

// Step 3: GitHub OAuth
function Step3({ onNext, onBack, signInWithGitHub, user }) {
  const [loading, setLoading] = useState(false)

  const handleSignIn = async () => {
    setLoading(true)
    // Mark that we're starting OAuth from step 3
    sessionStorage.setItem('oauth_in_progress', '3')
    const { error } = await signInWithGitHub()
    if (error) {
      alert('GitHub authentication failed: ' + error.message)
      sessionStorage.removeItem('oauth_in_progress')
      setLoading(false)
    }
    // OAuth will redirect - useEffect will handle advancing step
  }

  return (
    <Card className="text-center p-12">
      <H2 className="mb-4">Connect Your GitHub</H2>
      <BodyLarge className="mb-6">
        We need access to your GitHub to analyze your work experience and build your profile.
      </BodyLarge>

      <div className="bg-brand-light p-6 rounded-lg mb-8 text-left max-w-md mx-auto">
        <h4 className="font-medium text-neutral-900 mb-3">We'll request access to:</h4>
        <ul className="space-y-2 text-sm text-neutral-700">
          <li className="flex items-start space-x-2">
            <span className="text-brand-primary">•</span>
            <span>Your public and private repositories (read-only)</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-brand-primary">•</span>
            <span>Issues and pull requests you've worked on</span>
          </li>
          <li className="flex items-start space-x-2">
            <span className="text-brand-primary">•</span>
            <span>Your commit history and code contributions</span>
          </li>
        </ul>
        <p className="text-xs text-neutral-600 mt-4">
          All data is stored securely and you can revoke access anytime.
        </p>
      </div>

      <Button
        variant="primary"
        size="lg"
        onClick={handleSignIn}
        loading={loading}
        className="inline-flex items-center space-x-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
        <span>{loading ? 'Connecting...' : 'Connect GitHub'}</span>
      </Button>

      <div className="flex justify-between mt-8">
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>
    </Card>
  )
}

// Step 4: Success / Redirect
function Step4({ navigate }) {
  return (
    <Card className="text-center p-12">
      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <H2 className="mb-4">All Set!</H2>
      <BodyLarge className="mb-8">
        We're analyzing your GitHub profile now. This may take a few minutes.
        You'll see your work experience, skills, and professional profile on your dashboard.
      </BodyLarge>
      <Button
        variant="primary"
        size="lg"
        onClick={() => navigate('/dashboard')}
      >
        Go to Dashboard
      </Button>
    </Card>
  )
}
