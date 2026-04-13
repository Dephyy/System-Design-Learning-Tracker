import { useCallback, useEffect, useState } from 'react'

import { apiFetch } from '../api/client'
import type { Paginated, StudyLog, Topic } from '../api/types'
import { STUDY_STATUSES } from '../constants/domain'

const inputClass =
  'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500'

export function StudyLogsPage() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [rows, setRows] = useState<StudyLog[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [topicId, setTopicId] = useState<number | ''>('')
  const [dateStudied, setDateStudied] = useState(() => new Date().toISOString().slice(0, 10))
  const [minutes, setMinutes] = useState(30)
  const [resource, setResource] = useState('')
  const [notes, setNotes] = useState('')
  const [confidence, setConfidence] = useState(3)
  const [status, setStatus] = useState<string>(STUDY_STATUSES[1].value)

  const loadAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [t, s] = await Promise.all([
        apiFetch<Paginated<Topic>>('topics/?page=1'),
        apiFetch<Paginated<StudyLog>>('study-logs/?page=1'),
      ])
      setTopics(t.results)
      setRows(s.results)
      setTopicId((prev) => (prev !== '' ? prev : (t.results[0]?.id ?? '')))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load study data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (topicId === '') return
    setBusy(true)
    setError(null)
    try {
      await apiFetch<StudyLog>('study-logs/', {
        method: 'POST',
        body: JSON.stringify({
          topic: topicId,
          date_studied: dateStudied,
          time_spent_minutes: minutes,
          resource_used: resource,
          notes,
          confidence,
          status,
        }),
      })
      await loadAll()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save study log.')
    } finally {
      setBusy(false)
    }
  }

  const topicTitle = (id: number) => topics.find((t) => t.id === id)?.title ?? id

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Study logs</h1>
      <p className="mt-2 text-sm text-slate-400">Sessions you have logged against catalog topics.</p>

      <section className="mt-8 rounded-lg border border-slate-800 bg-slate-900/40 p-6" aria-labelledby="add-log-heading">
        <h2 id="add-log-heading" className="text-lg font-medium text-white">
          Log session
        </h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onCreate}>
          <div className="sm:col-span-2">
            <label htmlFor="log-topic" className="block text-sm font-medium text-slate-300">
              Topic
            </label>
            <select
              id="log-topic"
              required
              value={topicId === '' ? '' : String(topicId)}
              onChange={(e) => setTopicId(e.target.value ? Number(e.target.value) : '')}
              className={inputClass}
            >
              {topics.length === 0 ? (
                <option value="">Create a topic first</option>
              ) : (
                topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label htmlFor="log-date" className="block text-sm font-medium text-slate-300">
              Date studied
            </label>
            <input
              id="log-date"
              type="date"
              required
              value={dateStudied}
              onChange={(e) => setDateStudied(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="log-minutes" className="block text-sm font-medium text-slate-300">
              Minutes
            </label>
            <input
              id="log-minutes"
              type="number"
              min={0}
              max={1440}
              required
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="log-resource" className="block text-sm font-medium text-slate-300">
              Resource (link or title)
            </label>
            <input
              id="log-resource"
              value={resource}
              onChange={(e) => setResource(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="log-notes" className="block text-sm font-medium text-slate-300">
              Notes
            </label>
            <textarea
              id="log-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="log-confidence" className="block text-sm font-medium text-slate-300">
              Confidence (1–5)
            </label>
            <input
              id="log-confidence"
              type="number"
              min={1}
              max={5}
              required
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="log-status" className="block text-sm font-medium text-slate-300">
              Status
            </label>
            <select
              id="log-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={inputClass}
            >
              {STUDY_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy || topics.length === 0 || topicId === ''}
              className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save log'}
            </button>
          </div>
        </form>
      </section>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="mt-10" aria-labelledby="logs-list-heading">
        <h2 id="logs-list-heading" className="text-lg font-medium text-white">
          Your logs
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
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Topic
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Min
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Confidence
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 text-slate-100">{r.date_studied}</td>
                    <td className="px-4 py-3 text-slate-300">{topicTitle(r.topic)}</td>
                    <td className="px-4 py-3 text-slate-400">{r.time_spent_minutes}</td>
                    <td className="px-4 py-3 text-slate-400">{r.confidence}</td>
                    <td className="px-4 py-3 text-slate-400">{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">No study logs yet.</p>
            ) : null}
          </div>
        )}
      </section>
    </div>
  )
}
