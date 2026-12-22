import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import ReportLost from './pages/ReportLost'
import ReportFound from './pages/ReportFound'
import FindMatches from './pages/FindMatches'

function NotFound() {
  return (
    <main className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-5xl font-bold text-gray-200 mb-4">404</p>
      <p className="text-lg font-semibold text-gray-700 mb-2">Page not found</p>
      <p className="text-sm text-gray-400 mb-6">
        The page you are looking for does not exist.
      </p>
      <a href="/" className="text-sm text-blue-600 hover:underline">
        ← Back to home
      </a>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <Navbar />
        <Routes>
          <Route path="/"              element={<Home />} />
          <Route path="/report/lost"   element={<ReportLost />} />
          <Route path="/report/found"  element={<ReportFound />} />
          <Route path="/matches"       element={<FindMatches />} />
          <Route path="*"              element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
