import { motion } from 'framer-motion'

export default function ProgressBar({ 
  progress = 0, 
  className = '',
  showPercentage = false 
}) {
  return (
    <div className={`w-full ${className}`}>
      <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-brand-primary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      {showPercentage && (
        <p className="text-xs text-neutral-600 mt-2 text-right">
          {Math.round(progress)}%
        </p>
      )}
    </div>
  )
}
