import React from 'react'
import { AuthProvider } from './context/AuthContext'
import PageWrapper from './components/PageWrapper'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PageWrapper />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
