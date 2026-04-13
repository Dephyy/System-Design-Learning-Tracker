import { useCallback, useEffect, useId, useState } from 'react'

import { apiFetch } from '../api/client'
import type { Paginated, PracticeLog, PracticeProblem } from '../api/types'
import { DIFFICULTY_LEVELS, PRACTICE_TYPES } from '../constants/domain'

const inputClass =
  'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500'

type Tab = 'problems' | 'logs'

export function PracticePage() {
  const tabGroupId = useId()
  const [tab, setTab] = useState<Tab>('problems')

  const [problems, setProblems] = useState<PracticeProblem[]>([])
  const [logs, setLogs] = useState<PracticeLog[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [pTitle, setPTitle] = useState('')
  const [pType, setPType] = useState<string>(PRACTICE_TYPES[0].value)
  const [pDifficulty, setPDifficulty] = useState<string>(DIFFICULTY_LEVELS[0].value)

  const [problemId, setProblemId] = useState<number | ''>('')
  const [reqWritten, setReqWritten] = useState(false)
  const [componentsRaw, setComponentsRaw] = useState('load_balancer, database, cache')
  const [diagram, setDiagram] = useState('')
  const [solution, setSolution] = useState('')
  const [timeTaken, setTimeTaken] = useState<number | ''>('')
  const [diffRating, setDiffRating] = useState<number | ''>('')
  const [score, setScore] = useState(7)
  const [improve, setImprove] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [pr, lg] = await Promise.all([
        apiFetch<Paginated<PracticeProblem>>('practice-problems/?page=1'),
        apiFetch<Paginated<PracticeLog>>('practice-logs/?page=1'),
      ])
      setProblems(pr.results)
      setLogs(lg.results)
      setProblemId((prev) => (prev !== '' ? prev : (pr.results[0]?.id ?? '')))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load practice data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function onCreateProblem(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await apiFetch('practice-problems/', {
        method: 'POST',
        body: JSON.stringify({
          title: pTitle.trim(),
          problem_type: pType,
          difficulty: pDifficulty,
        }),
      })
      setPTitle('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create problem.')
    } finally {
      setBusy(false)
    }
  }

  async function onCreateLog(e: React.FormEvent) {
    e.preventDefault()
    if (problemId === '') return
    const components = componentsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    setBusy(true)
    setError(null)
    try {
      await apiFetch('practice-logs/', {
        method: 'POST',
        body: JSON.stringify({
          problem: problemId,
          requirements_written: reqWritten,
          components,
          diagram_link: diagram,
          solution_notes: solution,
          time_taken_minutes: timeTaken === '' ? null : timeTaken,
          difficulty_rating: diffRating === '' ? null : diffRating,
          self_evaluation_score: score,
          improvements_needed: improve,
        }),
      })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save practice log.')
    } finally {
      setBusy(false)
    }
  }

  const problemTitle = (id: number) => problems.find((p) => p.id === id)?.title ?? id

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Practice</h1>
      <p className="mt-2 text-sm text-slate-400">
        Catalog problems and log your attempts (components are comma-separated labels).
      </p>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="tablist"
        aria-labelledby={`${tabGroupId}-label`}
      >
        <p id={`${tabGroupId}-label`} className="sr-only">
          Practice sections
        </p>
        <button
          type="button"
          role="tab"
          id={`${tabGroupId}-problems`}
          aria-selected={tab === 'problems'}
          aria-controls={`${tabGroupId}-problems-panel`}
          tabIndex={tab === 'problems' ? 0 : -1}
          onClick={() => setTab('problems')}
          className={`rounded-md px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
            tab === 'problems' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/60'
          }`}
        >
          Problems
        </button>
        <button
          type="button"
          role="tab"
          id={`${tabGroupId}-logs`}
          aria-selected={tab === 'logs'}
          aria-controls={`${tabGroupId}-logs-panel`}
          tabIndex={tab === 'logs' ? 0 : -1}
          onClick={() => setTab('logs')}
          className={`rounded-md px-4 py-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
            tab === 'logs' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800/60'
          }`}
        >
          Logs
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-8 text-slate-400" aria-busy="true">
          Loading…
        </p>
      ) : null}

      {!loading && tab === 'problems' ? (
        <div
          role="tabpanel"
          id={`${tabGroupId}-problems-panel`}
          aria-labelledby={`${tabGroupId}-problems`}
          className="mt-8 space-y-8"
        >
          <section className="rounded-lg border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-medium text-white">Add problem</h2>
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onCreateProblem}>
              <div className="sm:col-span-2">
                <label htmlFor="pp-title" className="block text-sm font-medium text-slate-300">
                  Title
                </label>
                <input
                  id="pp-title"
                  required
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pp-type" className="block text-sm font-medium text-slate-300">
                  Type
                </label>
                <select
                  id="pp-type"
                  value={pType}
                  onChange={(e) => setPType(e.target.value)}
                  className={inputClass}
                >
                  {PRACTICE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pp-diff" className="block text-sm font-medium text-slate-300">
                  Difficulty
                </label>
                <select
                  id="pp-diff"
                  value={pDifficulty}
                  onChange={(e) => setPDifficulty(e.target.value)}
                  className={inputClass}
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
                >
                  {busy ? 'Saving…' : 'Save problem'}
                </button>
              </div>
            </form>
          </section>

          <section aria-labelledby="pp-list-heading">
            <h2 id="pp-list-heading" className="text-lg font-medium text-white">
              Problems
            </h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-4 py-3 font-medium text-slate-300">Title</th>
                    <th className="px-4 py-3 font-medium text-slate-300">Type</th>
                    <th className="px-4 py-3 font-medium text-slate-300">Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {problems.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 text-slate-100">{p.title}</td>
                      <td className="px-4 py-3 text-slate-400">{p.problem_type}</td>
                      <td className="px-4 py-3 text-slate-400">{p.difficulty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {problems.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-slate-500">No problems yet.</p>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {!loading && tab === 'logs' ? (
        <div
          role="tabpanel"
          id={`${tabGroupId}-logs-panel`}
          aria-labelledby={`${tabGroupId}-logs`}
          className="mt-8 space-y-8"
        >
          <section className="rounded-lg border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-medium text-white">Add practice log</h2>
            <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onCreateLog}>
              <div className="sm:col-span-2">
                <label htmlFor="pl-problem" className="block text-sm font-medium text-slate-300">
                  Problem
                </label>
                <select
                  id="pl-problem"
                  required
                  value={problemId === '' ? '' : String(problemId)}
                  onChange={(e) => setProblemId(e.target.value ? Number(e.target.value) : '')}
                  className={inputClass}
                >
                  {problems.length === 0 ? (
                    <option value="">Create a problem first</option>
                  ) : (
                    problems.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <input
                  id="pl-req"
                  type="checkbox"
                  checked={reqWritten}
                  onChange={(e) => setReqWritten(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-violet-600 focus:ring-violet-500"
                />
                <label htmlFor="pl-req" className="text-sm text-slate-300">
                  Requirements written
                </label>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-components" className="block text-sm font-medium text-slate-300">
                  Components (comma-separated)
                </label>
                <input
                  id="pl-components"
                  value={componentsRaw}
                  onChange={(e) => setComponentsRaw(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-diagram" className="block text-sm font-medium text-slate-300">
                  Diagram URL
                </label>
                <input id="pl-diagram" value={diagram} onChange={(e) => setDiagram(e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-solution" className="block text-sm font-medium text-slate-300">
                  Solution notes
                </label>
                <textarea id="pl-solution" rows={4} value={solution} onChange={(e) => setSolution(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="pl-time" className="block text-sm font-medium text-slate-300">
                  Time (minutes, optional)
                </label>
                <input
                  id="pl-time"
                  type="number"
                  min={0}
                  value={timeTaken === '' ? '' : timeTaken}
                  onChange={(e) => setTimeTaken(e.target.value === '' ? '' : Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pl-dr" className="block text-sm font-medium text-slate-300">
                  Difficulty rating (1–5, optional)
                </label>
                <input
                  id="pl-dr"
                  type="number"
                  min={1}
                  max={5}
                  value={diffRating === '' ? '' : diffRating}
                  onChange={(e) => setDiffRating(e.target.value === '' ? '' : Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="pl-score" className="block text-sm font-medium text-slate-300">
                  Self-evaluation (1–10)
                </label>
                <input
                  id="pl-score"
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pl-improve" className="block text-sm font-medium text-slate-300">
                  Improvements needed
                </label>
                <textarea id="pl-improve" rows={2} value={improve} onChange={(e) => setImprove(e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={busy || problems.length === 0 || problemId === ''}
                  className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
                >
                  {busy ? 'Saving…' : 'Save log'}
                </button>
              </div>
            </form>
          </section>

          <section aria-labelledby="pl-list-heading">
            <h2 id="pl-list-heading" className="text-lg font-medium text-white">
              Your logs
            </h2>
            <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-4 py-3 font-medium text-slate-300">Problem</th>
                    <th className="px-4 py-3 font-medium text-slate-300">Score</th>
                    <th className="px-4 py-3 font-medium text-slate-300">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 text-slate-100">{problemTitle(l.problem)}</td>
                      <td className="px-4 py-3 text-slate-400">{l.self_evaluation_score}</td>
                      <td className="px-4 py-3 text-slate-400">{new Date(l.updated_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-slate-500">No practice logs yet.</p>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
