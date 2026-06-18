import React from 'react'
import { AuthProvider } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import PageWrapper from './components/PageWrapper'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <PageWrapper />
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
