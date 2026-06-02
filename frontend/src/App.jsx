import React from 'react'
import { AuthProvider } from './context/AuthContext'
import PageWrapper from './components/PageWrapper'

function App() {
  return (
    <AuthProvider>
      <PageWrapper />
    </AuthProvider>
  )
}

export default App
