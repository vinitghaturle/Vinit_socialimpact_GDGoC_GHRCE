import { motion } from 'framer-motion'

export default function Card({ 
  children, 
  className = '',
  hoverable = true,
  onClick,
  ...props 
}) {
  const cardVariants = {
    rest: { 
      scale: 1, 
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' 
    },
    hover: { 
      scale: hoverable ? 1.01 : 1,
      boxShadow: hoverable ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' : '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      transition: { duration: 0.2 }
    }
  }

  return (
    <motion.div
      className={`card bg-white rounded-lg border border-neutral-200 p-6 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      variants={cardVariants}
      initial="rest"
      whileHover="hover"
      onClick={onClick}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-xl font-medium text-neutral-900 ${className}`}>
      {children}
    </h3>
  )
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={`${className}`}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-6 pt-4 border-t border-neutral-200 ${className}`}>
      {children}
    </div>
  )
}
