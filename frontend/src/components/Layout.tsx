import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '../auth/AuthContext'
import { hasCompletedOnboarding, NewUserTutorial } from './NewUserTutorial'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400',
    isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white',
  ].join(' ')

export function Layout() {
  const { user, logout } = useAuth()
  const [tutorialOpen, setTutorialOpen] = useState(false)
  /** First auto-open can opt out permanently; "How to use" is always a plain close. */
  const [tutorialWelcome, setTutorialWelcome] = useState(false)

  useEffect(() => {
    if (!hasCompletedOnboarding()) {
      setTutorialWelcome(true)
      setTutorialOpen(true)
    }
  }, [])

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-slate-900"
      >
        Skip to main content
      </a>
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">System Design</p>
            <p className="text-lg font-semibold text-white">Learning Tracker</p>
            {user?.email ? (
              <p className="mt-1 text-sm text-slate-400" aria-live="polite">
                Signed in as <span className="text-slate-200">{user.email}</span>
                {user.name ? ` (${user.name})` : ''}
              </p>
            ) : null}
          </div>
          <nav aria-label="Primary">
            <ul className="flex flex-wrap gap-1">
              <li>
                <NavLink to="/" className={linkClass} end>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/topics" className={linkClass}>
                  Topics
                </NavLink>
              </li>
              <li>
                <NavLink to="/study" className={linkClass}>
                  Study logs
                </NavLink>
              </li>
              <li>
                <NavLink to="/practice" className={linkClass}>
                  Practice
                </NavLink>
              </li>
              <li>
                <NavLink to="/knowledge" className={linkClass}>
                  Knowledge base
                </NavLink>
              </li>
              <li>
                <NavLink to="/study-plan" className={linkClass}>
                  Study plan
                </NavLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setTutorialWelcome(false)
                    setTutorialOpen(true)
                  }}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                >
                  How to use
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                >
                  Log out
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <NewUserTutorial
        open={tutorialOpen}
        onClose={() => {
          setTutorialOpen(false)
          setTutorialWelcome(false)
        }}
        dismissPermanently={tutorialWelcome}
      />
    </div>
  )
}
