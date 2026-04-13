import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { apiFetch } from '../api/client'
import type { Topic } from '../api/types'
import { DIFFICULTY_LEVELS, TOPIC_CATEGORIES } from '../constants/domain'

function labelFor(
  choices: readonly { value: string; label: string }[],
  value: string,
): string {
  return choices.find((c) => c.value === value)?.label ?? value
}

function Section({
  title,
  children,
  id,
}: {
  title: string
  children: React.ReactNode
  id: string
}) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 sm:p-6">
      <h2 id={id} className="text-lg font-semibold text-white">
        {title}
      </h2>
      <div className="mt-3 text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">{children}</div>
    </section>
  )
}

export function TopicDetailPage() {
  const { topicId } = useParams<{ topicId: string }>()
  const [topic, setTopic] = useState<Topic | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!topicId) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await apiFetch<Topic>(`topics/${topicId}/`)
        if (!cancelled) setTopic(data)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load topic.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [topicId])

  if (loading) {
    return (
      <p className="text-slate-400" aria-busy="true">
        Loading topic…
      </p>
    )
  }

  if (error || !topic) {
    return (
      <div>
        <p role="alert" className="text-red-400">
          {error ?? 'Topic not found.'}
        </p>
        <Link to="/topics" className="mt-4 inline-block text-sm text-violet-400 hover:underline">
          ← Back to topics
        </Link>
      </div>
    )
  }

  const emptyHint = 'No content yet — edit this topic in Django admin or extend the catalog seed.'

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/topics"
          className="text-sm font-medium text-violet-400 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
        >
          ← All topics
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-white">{topic.title}</h1>
        <p className="mt-2 text-sm text-slate-400">
          <span className="text-slate-300">{labelFor(TOPIC_CATEGORIES, topic.category)}</span>
          {' · '}
          <span className="text-slate-300">{labelFor(DIFFICULTY_LEVELS, topic.difficulty)}</span>
        </p>
        <p className="mt-4 text-sm text-slate-400">
          Use this page as your study brief, then{' '}
          <Link to="/study" className="text-violet-400 hover:underline">
            log a study session
          </Link>{' '}
          when you finish a block.
        </p>
      </div>

      <Section title="Overview" id="topic-overview">
        {topic.study_overview?.trim() ? topic.study_overview : emptyHint}
      </Section>

      <Section title="Key points & interview hooks" id="topic-key-points">
        {topic.key_points?.trim() ? topic.key_points : emptyHint}
      </Section>

      <Section title="How to study this topic" id="topic-how">
        {topic.how_to_study?.trim() ? topic.how_to_study : emptyHint}
      </Section>

      <Section title="Suggested resources" id="topic-resources">
        {topic.suggested_resources?.trim() ? topic.suggested_resources : emptyHint}
      </Section>
    </div>
  )
}
