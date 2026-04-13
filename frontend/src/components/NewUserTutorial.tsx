import { useCallback, useEffect, useId, useRef } from 'react'

const STORAGE_KEY = 'sdlt_onboarding_done'

export function hasCompletedOnboarding(): boolean {
  return localStorage.getItem(STORAGE_KEY) === '1'
}

export function markOnboardingComplete(): void {
  localStorage.setItem(STORAGE_KEY, '1')
}

export function resetOnboarding(): void {
  localStorage.removeItem(STORAGE_KEY)
}

type Props = {
  open: boolean
  onClose: () => void
  /** If true, sets localStorage so the welcome modal does not auto-open again. */
  dismissPermanently?: boolean
}

const STEPS = [
  {
    title: 'What this app is for',
    body: [
      'Track system-design study sessions, practice interview-style designs, and keep a personal wiki.',
      'Everything except the shared topic catalog is private to your account.',
    ],
  },
  {
    title: 'Topics',
    body: [
      'The catalog lists concepts (e.g. load balancing, DNS). Add rows for anything you want to study.',
      'Click a topic title to open its study guide: overview, key points, how to practice, and resources.',
      'Use categories and difficulty to stay organized — they also power dashboard “time by category”.',
    ],
  },
  {
    title: 'Study logs',
    body: [
      'Each log ties a session to one catalog topic: date, minutes, resource link, notes, confidence (1–5), and status.',
      'This is where your analytics (weekly minutes, confidence trend, mastery) get their data.',
    ],
  },
  {
    title: 'Practice',
    body: [
      'Problems are shared prompts (e.g. “Design a URL shortener”). Your practice logs are only visible to you.',
      'Log components you used (LB, DB, cache…), solution notes, and a self-score to track improvement.',
    ],
  },
  {
    title: 'Knowledge base',
    body: [
      'Your interview cheat-sheet: definitions, analogies, pros/cons, and related concepts.',
      'If an admin ran curriculum populate for your email, starter articles may already be here — edit or extend them.',
    ],
  },
  {
    title: 'Study plan & dashboard',
    body: [
      'Plan weeks with planned vs completed topics and honest notes about delays.',
      'The dashboard summarizes counts and charts from your study logs.',
    ],
  },
]

export function NewUserTutorial({ open, onClose, dismissPermanently = false }: Props) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
  }, [open])

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose],
  )

  useEffect(() => {
    if (!open) return
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onKeyDown])

  if (!open) return null

  function handlePrimary() {
    if (dismissPermanently) markOnboardingComplete()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <h2 id={titleId} className="text-xl font-semibold text-white">
          How to use this tracker
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Quick tour — you can reopen this anytime from <strong className="text-slate-300">How to use</strong> in the
          header.
        </p>

        <ol className="mt-6 space-y-5">
          {STEPS.map((step, i) => (
            <li key={step.title} className="border-l-2 border-violet-600 pl-4">
              <p className="text-sm font-medium text-violet-300">
                {i + 1}. {step.title}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-slate-300">
                {step.body.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            ref={closeRef}
            type="button"
            onClick={handlePrimary}
            className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            {dismissPermanently ? 'Got it, do not show again' : 'Close'}
          </button>
          {dismissPermanently ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              Remind me next visit
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
