import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { apiFetch } from '../api/client'
import type { Paginated, Topic } from '../api/types'
import { DIFFICULTY_LEVELS, TOPIC_CATEGORIES } from '../constants/domain'

const inputClass =
  'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500'

export function TopicsPage() {
  const [rows, setRows] = useState<Topic[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>(TOPIC_CATEGORIES[0].value)
  const [difficulty, setDifficulty] = useState<string>(DIFFICULTY_LEVELS[0].value)
  const [studyOverview, setStudyOverview] = useState('')
  const [keyPoints, setKeyPoints] = useState('')
  const [howToStudy, setHowToStudy] = useState('')
  const [resources, setResources] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch<Paginated<Topic>>('topics/?page=1')
      setRows(data.results)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load topics.')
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
      await apiFetch<Topic>('topics/', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          difficulty,
          study_overview: studyOverview.trim(),
          key_points: keyPoints.trim(),
          how_to_study: howToStudy.trim(),
          suggested_resources: resources.trim(),
        }),
      })
      setTitle('')
      setStudyOverview('')
      setKeyPoints('')
      setHowToStudy('')
      setResources('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create topic.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Topics</h1>
      <p className="mt-2 text-sm text-slate-400">
        Shared catalog — each title must be unique within a category. <strong className="text-slate-300">Click a title</strong>{' '}
        to open the study guide (overview, key points, drills, resources).
      </p>

      <section className="mt-8 rounded-lg border border-slate-800 bg-slate-900/40 p-6" aria-labelledby="add-topic-heading">
        <h2 id="add-topic-heading" className="text-lg font-medium text-white">
          Add topic
        </h2>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onCreate}>
          <div className="sm:col-span-2">
            <label htmlFor="topic-title" className="block text-sm font-medium text-slate-300">
              Title
            </label>
            <input
              id="topic-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="topic-category" className="block text-sm font-medium text-slate-300">
              Category
            </label>
            <select
              id="topic-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              {TOPIC_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="topic-difficulty" className="block text-sm font-medium text-slate-300">
              Difficulty
            </label>
            <select
              id="topic-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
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
            <p className="text-sm font-medium text-slate-300">Study guide (optional)</p>
            <p className="mt-1 text-xs text-slate-500">
              Fills the same sections as seeded curriculum topics. Leave blank if you only need a title for now.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic-overview" className="block text-sm font-medium text-slate-300">
              Overview
            </label>
            <textarea
              id="topic-overview"
              rows={3}
              value={studyOverview}
              onChange={(e) => setStudyOverview(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic-keys" className="block text-sm font-medium text-slate-300">
              Key points
            </label>
            <textarea
              id="topic-keys"
              rows={3}
              value={keyPoints}
              onChange={(e) => setKeyPoints(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic-how" className="block text-sm font-medium text-slate-300">
              How to study
            </label>
            <textarea
              id="topic-how"
              rows={3}
              value={howToStudy}
              onChange={(e) => setHowToStudy(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="topic-res" className="block text-sm font-medium text-slate-300">
              Suggested resources
            </label>
            <textarea
              id="topic-res"
              rows={2}
              value={resources}
              onChange={(e) => setResources(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save topic'}
            </button>
          </div>
        </form>
      </section>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="mt-10" aria-labelledby="topic-list-heading">
        <h2 id="topic-list-heading" className="text-lg font-medium text-white">
          All topics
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
                    Title
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Guide
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-300">
                    Difficulty
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {rows.map((t) => {
                  const hasGuide =
                    Boolean(t.study_overview?.trim()) ||
                    Boolean(t.key_points?.trim()) ||
                    Boolean(t.how_to_study?.trim()) ||
                    Boolean(t.suggested_resources?.trim())
                  return (
                    <tr key={t.id} className="hover:bg-slate-900/60">
                      <td className="px-4 py-3">
                        <Link
                          to={`/topics/${t.id}`}
                          className="font-medium text-violet-300 hover:text-violet-200 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                        >
                          {t.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {hasGuide ? (
                          <span className="text-emerald-400/90">Yes</span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{t.category}</td>
                      <td className="px-4 py-3 text-slate-400">{t.difficulty}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {rows.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">No topics yet.</p>
            ) : null}
          </div>
        )}
      </section>
    </div>
  )
}
