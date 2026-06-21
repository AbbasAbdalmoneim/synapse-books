import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Prevent crashing if env vars are missing or invalid
export const supabase = (supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'))
  ? createClient(supabaseUrl, supabaseAnonKey)
  : { 
      auth: { 
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        signInWithOAuth: () => { 
          console.warn('Supabase not configured. Google login will not work.'); 
          return Promise.resolve({ error: new Error('Supabase not configured') }); 
        },
        signInWithPassword: () => Promise.resolve({ error: new Error('Supabase not configured') }),
        signUp: () => Promise.resolve({ error: new Error('Supabase not configured') }),
        signOut: () => Promise.resolve({ error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
      } 
    };
