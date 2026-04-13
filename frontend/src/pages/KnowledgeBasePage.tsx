import { useCallback, useEffect, useState } from 'react'

import { apiFetch } from '../api/client'
import type { KnowledgeEntry, Paginated } from '../api/types'

const inputClass =
  'mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500'

export function KnowledgeBasePage() {
  const [rows, setRows] = useState<KnowledgeEntry[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [concept, setConcept] = useState('')
  const [definition, setDefinition] = useState('')
  const [analogy, setAnalogy] = useState('')
  const [whenTo, setWhenTo] = useState('')
  const [pros, setPros] = useState('')
  const [cons, setCons] = useState('')
  const [examples, setExamples] = useState('')
  const [related, setRelated] = useState('')
  const [diagram, setDiagram] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await apiFetch<Paginated<KnowledgeEntry>>('knowledge-base/?page=1')
      setRows(data.results)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load knowledge base.')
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
      await apiFetch('knowledge-base/', {
        method: 'POST',
        body: JSON.stringify({
          concept_name: concept.trim(),
          definition: definition.trim(),
          real_world_analogy: analogy,
          when_to_use: whenTo,
          pros,
          cons,
          example_systems: examples,
          related_concepts: related,
          diagram_url: diagram,
        }),
      })
      setConcept('')
      setDefinition('')
      setAnalogy('')
      setWhenTo('')
      setPros('')
      setCons('')
      setExamples('')
      setRelated('')
      setDiagram('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save entry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-white">Knowledge base</h1>
      <p className="mt-2 text-sm text-slate-400">Personal wiki entries (concept names are unique per account).</p>

      <section className="mt-8 rounded-lg border border-slate-800 bg-slate-900/40 p-6" aria-labelledby="kb-add-heading">
        <h2 id="kb-add-heading" className="text-lg font-medium text-white">
          New entry
        </h2>
        <form className="mt-4 grid gap-4" onSubmit={onCreate}>
          <div>
            <label htmlFor="kb-concept" className="block text-sm font-medium text-slate-300">
              Concept name
            </label>
            <input id="kb-concept" required value={concept} onChange={(e) => setConcept(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="kb-def" className="block text-sm font-medium text-slate-300">
              Definition
            </label>
            <textarea id="kb-def" required rows={3} value={definition} onChange={(e) => setDefinition(e.target.value)} className={inputClass} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kb-analogy" className="block text-sm font-medium text-slate-300">
                Real-world analogy
              </label>
              <textarea id="kb-analogy" rows={2} value={analogy} onChange={(e) => setAnalogy(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="kb-when" className="block text-sm font-medium text-slate-300">
                When to use
              </label>
              <textarea id="kb-when" rows={2} value={whenTo} onChange={(e) => setWhenTo(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kb-pros" className="block text-sm font-medium text-slate-300">
                Pros
              </label>
              <textarea id="kb-pros" rows={2} value={pros} onChange={(e) => setPros(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="kb-cons" className="block text-sm font-medium text-slate-300">
                Cons
              </label>
              <textarea id="kb-cons" rows={2} value={cons} onChange={(e) => setCons(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="kb-ex" className="block text-sm font-medium text-slate-300">
              Example systems
            </label>
            <textarea id="kb-ex" rows={2} value={examples} onChange={(e) => setExamples(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="kb-rel" className="block text-sm font-medium text-slate-300">
              Related concepts
            </label>
            <textarea id="kb-rel" rows={2} value={related} onChange={(e) => setRelated(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="kb-diag" className="block text-sm font-medium text-slate-300">
              Diagram URL
            </label>
            <input id="kb-diag" value={diagram} onChange={(e) => setDiagram(e.target.value)} className={inputClass} />
          </div>
          <div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-60"
            >
              {busy ? 'Saving…' : 'Save entry'}
            </button>
          </div>
        </form>
      </section>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          {error}
        </p>
      ) : null}

      <section className="mt-10" aria-labelledby="kb-list-heading">
        <h2 id="kb-list-heading" className="text-lg font-medium text-white">
          Entries
        </h2>
        {loading ? (
          <p className="mt-4 text-slate-400" aria-busy="true">
            Loading…
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {rows.map((r) => (
              <li key={r.id} className="rounded-lg border border-slate-800 bg-slate-900/40 p-4">
                <h3 className="text-base font-semibold text-white">{r.concept_name}</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">{r.definition}</p>
              </li>
            ))}
          </ul>
        )}
        {!loading && rows.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No entries yet.</p>
        ) : null}
      </section>
    </div>
  )
}
