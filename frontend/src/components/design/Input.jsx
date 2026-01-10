import { forwardRef } from 'react'
import { Label } from './Typography'

const Input = forwardRef(({ 
  label,
  error,
  helperText,
  className = '',
  id,
  ...props 
}, ref) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  
  return (
    <div className="w-full">
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <input
        id={inputId}
        ref={ref}
        className={`
          input w-full px-4 py-3
          border rounded-lg
          transition-all duration-200
          ${error 
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
            : 'border-neutral-300 focus:border-brand-primary focus:ring-brand-primary'
          }
          focus:ring-1 focus:outline-none
          disabled:bg-neutral-100 disabled:cursor-not-allowed
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-neutral-600">
          {helperText}
        </p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input

export const Textarea = forwardRef(({ 
  label,
  error,
  helperText,
  className = '',
  rows = 4,
  id,
  ...props 
}, ref) => {
  const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-')
  
  return (
    <div className="w-full">
      {label && <Label htmlFor={textareaId}>{label}</Label>}
      <textarea
        id={textareaId}
        ref={ref}
        rows={rows}
        className={`
          input w-full px-4 py-3
          border rounded-lg
          transition-all duration-200
          resize-vertical
          ${error 
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500' 
            : 'border-neutral-300 focus:border-brand-primary focus:ring-brand-primary'
          }
          focus:ring-1 focus:outline-none
          disabled:bg-neutral-100 disabled:cursor-not-allowed
          ${className}
        `}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-neutral-600">
          {helperText}
        </p>
      )}
    </div>
  )
})

Textarea.displayName = 'Textarea'
