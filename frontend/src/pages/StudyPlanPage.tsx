import { useCallback, useEffect, useState } from 'react'

import { apiFetch } from '../api/client'
import type { Paginated, StudyPlanWeek } from '../api/types'

const inputClass =
  'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500'

export function StudyPlanPage() {
  const currentYear = new Date().getFullYear()

  const [rows, setRows] = useState<StudyPlanWeek[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [year, setYear] = useState(currentYear)
  const [week, setWeek] = useState(1)
  const [planned, setPlanned] = useState('')
  const [completed, setCompleted] = useState('')
  const [pct, setPct] = useState(0)
  const [notes, setNotes] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch<Paginated<StudyPlanWeek>>('study-plan-weeks/?page=1')
      setRows(data.results)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load study plan.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await apiFetch('study-plan-weeks/', {
        method: 'POST',
        body: JSON.stringify({
          year,
          week_number: week,
          topics_planned: planned,
          topics_completed: completed,
          completion_percent: pct,
          notes,
        }),
      })
      setPlanned('')
      setCompleted('')
      setPct(0)
      setNotes('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save week.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Study plan</h1>
      <p className="mt-2 text-sm text-slate-400">
        Track ISO-style year and week number. A given year/week pair can only exist once per account.
      </p>

      <section className="mt-8 rounded-lg border border-slate-800 bg-slate-900/40 p-6" aria-labelledby="sp-add-heading">
        <h2 id="sp-add-heading" className="text-lg font-medium text-white">
          Add week
        </h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onCreate}>
          <div>
            <label htmlFor="sp-year" className="block text-sm font-medium text-slate-300">
              Year
            </label>
            <input
              id="sp-year"
              type="number"
              min={2000}
              max={2100}
              required
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sp-week" className="block text-sm font-medium text-slate-300">
              Week (1–53)
            </label>
            <input
              id="sp-week"
              type="number"
              min={1}
              max={53}
              required
              value={week}
              onChange={(e) => setWeek(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sp-planned" className="block text-sm font-medium text-slate-300">
              Topics planned
            </label>
            <textarea id="sp-planned" rows={2} value={planned} onChange={(e) => setPlanned(e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sp-done" className="block text-sm font-medium text-slate-300">
              Topics completed
            </label>
            <textarea id="sp-done" rows={2} value={completed} onChange={(e) => setCompleted(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="sp-pct" className="block text-sm font-medium text-slate-300">
              Completion %
            </label>
            <input
              id="sp-pct"
              type="number"
              min={0}
              max={100}
              required
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="sp-notes" className="block text-sm font-medium text-slate-300">
              Notes
            </label>
            <textarea id="sp-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save week'}
            </button>
          </div>
        </form>
      </section>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="mt-10" aria-labelledby="sp-list-heading">
        <h2 id="sp-list-heading" className="text-lg font-medium text-white">
          Weeks
        </h2>
        {loading ? (
          <p className="mt-4 text-slate-400" aria-busy="true">
            Loading…
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-800">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
              <thead className="bg-slate-900/80">
                <tr>
                  <th className="px-4 py-3 font-medium text-slate-300">Year</th>
                  <th className="px-4 py-3 font-medium text-slate-300">Week</th>
                  <th className="px-4 py-3 font-medium text-slate-300">%</th>
                  <th className="px-4 py-3 font-medium text-slate-300">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 text-slate-100">{r.year}</td>
                    <td className="px-4 py-3 text-slate-400">{r.week_number}</td>
                    <td className="px-4 py-3 text-slate-400">{r.completion_percent}</td>
                    <td className="px-4 py-3 text-slate-400">{r.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">No study plan rows yet.</p>
            ) : null}
          </div>
        )}
      </section>
    </div>
  )
}
