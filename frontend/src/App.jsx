import React, { useEffect } from 'react'
import { AuthProvider } from './context/AuthContext'
import PageWrapper from './components/PageWrapper'
import ErrorBoundary from './components/ErrorBoundary'
import { supabase } from './lib/supabase'

function App() {
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          // Store token for AuthContext to use
          localStorage.setItem('synapse_token', session.access_token);
          
          // Instantly clear hash to prevent "zombie login" on refresh/render
          if (window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
          
          const currentUrl = new URL(window.location.href);
          const page = currentUrl.searchParams.get('page');
          
          // If we're on a public/login page or just the root, redirect to UserDashboard
          if (!page || ['Home', 'Login', 'Sign Up', 'Reset Pass'].includes(page)) {
            window.location.href = window.location.origin + "/?page=UserDashboard";
          }
        }
      }
    );

    return () => {
      if (authListener && authListener.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <PageWrapper />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
