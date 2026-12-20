import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-blue-600 font-semibold'
      : 'text-gray-600 hover:text-blue-600 transition-colors'

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-xl font-bold text-blue-600 tracking-tight">
          Find<span className="text-gray-800">It</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden sm:flex items-center gap-6 text-sm">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/report/lost" className={linkClass}>
            Report Lost
          </NavLink>
          <NavLink to="/report/found" className={linkClass}>
            Report Found
          </NavLink>
          <NavLink to="/matches" className={linkClass}>
            Find Matches
          </NavLink>
        </nav>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden text-gray-600 hover:text-blue-600"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="sm:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-3 text-sm">
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/report/lost" className={linkClass} onClick={() => setMenuOpen(false)}>
            Report Lost Item
          </NavLink>
          <NavLink to="/report/found" className={linkClass} onClick={() => setMenuOpen(false)}>
            Report Found Item
          </NavLink>
          <NavLink to="/matches" className={linkClass} onClick={() => setMenuOpen(false)}>
            Find My Matches
          </NavLink>
        </nav>
      )}
    </header>
  )
}
