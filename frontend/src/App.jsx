<<<<<<< HEAD
import React, { useState } from 'react'
import CoreChapterReadingPage from "./components/CoreChapterReadingPage"
import AccountSettingsPage from "./components/AccountSettingsPage"
import LibraryDashboardPage from './components/LibraryDashboardPage'
import AdminPage from './components/AdminPage'
import HomePage from './components/HomePage'
=======
import React from 'react'
import PageWrapper from './components/PageWrapper'
>>>>>>> 9d933077b07d773d9742e97c5c5f2368fd497e1b

function App() {
  const [page, setPage] = useState('admin') // Set to 'admin' to show the new page

  return (
<<<<<<< HEAD
    <div>
      <div className="fixed bottom-4 right-4 z-[200] flex gap-2">
        <button onClick={() => setPage('home')} className="bg-white/10 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full border border-white/20">Home</button>
        <button onClick={() => setPage('library')} className="bg-white/10 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full border border-white/20">Library</button>
        <button onClick={() => setPage('admin')} className="bg-white/10 backdrop-blur-md text-accent text-[10px] px-3 py-1 rounded-full border border-accent/40 font-bold">Admin</button>
      </div>

      {page === 'home' && <HomePage />}
      {page === 'library' && <LibraryDashboardPage />}
      {page === 'admin' && <AdminPage />}
      {page === 'reading' && <CoreChapterReadingPage />}
    </div>
=======
    <PageWrapper />
>>>>>>> 9d933077b07d773d9742e97c5c5f2368fd497e1b
  )
}

export default App
