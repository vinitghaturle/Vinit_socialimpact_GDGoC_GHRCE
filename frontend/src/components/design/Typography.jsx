// Typography components matching Google Sans hierarchy

export function H1({ children, className = '' }) {
  return (
    <h1 className={`text-4xl md:text-5xl font-medium tracking-tight text-neutral-900 ${className}`}>
      {children}
    </h1>
  )
}

export function H2({ children, className = '' }) {
  return (
    <h2 className={`text-3xl md:text-4xl font-medium tracking-tight text-neutral-900 ${className}`}>
      {children}
    </h2>
  )
}

export function H3({ children, className = '' }) {
  return (
    <h3 className={`text-2xl md:text-3xl font-medium text-neutral-900 ${className}`}>
      {children}
    </h3>
  )
}

export function H4({ children, className = '' }) {
  return (
    <h4 className={`text-xl md:text-2xl font-medium text-neutral-900 ${className}`}>
      {children}
    </h4>
  )
}

export function BodyLarge({ children, className = '' }) {
  return (
    <p className={`text-lg leading-relaxed text-neutral-700 ${className}`}>
      {children}
    </p>
  )
}

export function Body({ children, className = '' }) {
  return (
    <p className={`text-base leading-relaxed text-neutral-700 ${className}`}>
      {children}
    </p>
  )
}

export function Caption({ children, className = '' }) {
  return (
    <p className={`text-sm text-neutral-600 ${className}`}>
      {children}
    </p>
  )
}

export function Label({ children, className = '', htmlFor }) {
  return (
    <label 
      htmlFor={htmlFor}
      className={`block text-sm font-medium text-neutral-700 mb-2 ${className}`}
    >
      {children}
    </label>
  )
}
