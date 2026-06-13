import { useState } from 'react'
import Login from './pages/Login.jsx'
import Home from './pages/Home'
import JobBoard from './pages/JobBoard'
import './App.css'

function App() {
  const [page, setPage] = useState('home')

  return (
    <div className="app-root">
      {page === 'login' && <Login onNavigate={setPage} />}
      {page === 'home' && <Home onNavigate={setPage} />}
      {page === 'jobboard' && <JobBoard onNavigate={setPage} />}
    </div>
  )
}

export default App
