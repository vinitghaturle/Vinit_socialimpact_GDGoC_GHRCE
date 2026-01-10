import { createClient } from '@supabase/supabase-js'

// Use placeholder values if env vars are missing to prevent app from breaking
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsYWNlaG9sZGVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NDUxOTIwMDAsImV4cCI6MTk2MDc2ODAwMH0.placeholder'

// Only show warning in development
if (import.meta.env.DEV && (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY)) {
    console.warn('⚠️ Supabase not configured. Auth features will not work. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
