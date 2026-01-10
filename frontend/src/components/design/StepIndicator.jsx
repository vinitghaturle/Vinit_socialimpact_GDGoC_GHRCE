import { motion } from 'framer-motion'

export default function StepIndicator({ 
  currentStep = 1, 
  totalSteps = 5,
  className = '' 
}) {
  return (
    <div className={`flex items-center justify-center space-x-3 ${className}`}>
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => {
        const isActive = step === currentStep
        const isCompleted = step < currentStep
        
        return (
          <motion.div
            key={step}
            className={`
              flex items-center justify-center
              w-10 h-10 rounded-full
              font-medium text-sm
              transition-all duration-300
              ${isActive ? 'bg-brand-primary text-white ring-4 ring-brand-primary ring-opacity-20' : ''}
              ${isCompleted ? 'bg-brand-primary-dark text-white' : ''}
              ${!isActive && !isCompleted ? 'bg-neutral-200 text-neutral-500' : ''}
            `}
            initial={false}
            animate={{
              scale: isActive ? 1.1 : 1,
            }}
            transition={{ duration: 0.2 }}
          >
            {isCompleted ? (
              <svg 
                className="w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={3} 
                  d="M5 13l4 4L19 7" 
                />
              </svg>
            ) : (
              step
            )}
          </motion.div>
        )
      })}
    </div>
  )
}

export function StepLabel({ currentStep, totalSteps, className = '' }) {
  return (
    <p className={`text-sm text-neutral-600 text-center ${className}`}>
      Step {currentStep} of {totalSteps}
    </p>
  )
}
