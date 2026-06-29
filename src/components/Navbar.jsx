import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Sun, Moon } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'

const nav = [
  { to: '/', label: 'Home' },
  { to: '/sorting', label: 'Sorting' },
  { to: '/pathfinding', label: 'Pathfinding' },
  { to: '/complexity', label: 'Complexity' },
  { to: '/dp', label: 'DP' },
  { to: '/race', label: 'Race' },
]

const linkCl =
  'rounded-lg px-3 py-1.5 text-sm font-medium transition hover:bg-indigo-500/20 hover:text-indigo-200'
const linkActive = 'bg-indigo-500/20 text-indigo-200'

export function Navbar() {
  const { dark, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  return (
    <header className="border-b border-slate-600/30 bg-slate-900/80 backdrop-blur dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3">
        <Link to="/" className="text-lg font-bold tracking-tight text-indigo-300">
          AlgoViz <span className="text-violet-400">Pro</span>
        </Link>
        <nav className="hidden items-center gap-1 sm:flex sm:flex-1 sm:justify-end">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `${linkCl} ${isActive ? linkActive : 'text-slate-300'}`} end={n.to === '/'}>
              {n.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={toggle}
            className="ml-1 rounded-lg border border-slate-500/40 p-2 text-slate-300 transition hover:bg-slate-700/50"
            title={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </nav>
        <div className="flex items-center gap-1 sm:hidden">
          <button type="button" onClick={toggle} className="rounded-lg border border-slate-500/40 p-2 text-slate-300" aria-label="Toggle theme">
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button type="button" className="rounded-lg p-2 text-slate-200" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-slate-600/30 bg-slate-900 px-4 py-2 sm:hidden">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `block py-2 ${isActive ? 'text-indigo-300' : 'text-slate-300'}`}
              end={n.to === '/'}
            >
              {n.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  )
}
