import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { apiFetch } from '../api/client'
import type { AnalyticsOverview } from '../api/types'

const axis = { fill: '#94a3b8', fontSize: 12 }
const grid = { stroke: '#334155' }
const tooltip = {
  contentStyle: {
    backgroundColor: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 8,
    color: '#e2e8f0',
  },
  labelStyle: { color: '#e2e8f0' },
}

function ChartShell({
  title,
  description,
  empty,
  children,
  chartLabel,
}: {
  title: string
  description: string
  empty: boolean
  children: React.ReactNode
  chartLabel: string
}) {
  return (
    <section
      className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 sm:p-6"
      aria-labelledby={`chart-${title.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <h2 id={`chart-${title.replace(/\s+/g, '-').toLowerCase()}`} className="text-lg font-semibold text-white">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
      {empty ? (
        <p className="mt-8 text-sm text-slate-500">Not enough data yet — add study logs to see this chart.</p>
      ) : (
        <div
          className="mt-6 h-72 w-full min-w-0"
          role="img"
          aria-label={chartLabel}
        >
          {children}
        </div>
      )}
    </section>
  )
}

export function Dashboard() {
  const [data, setData] = useState<AnalyticsOverview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch<AnalyticsOverview>('analytics/overview/')
        if (!cancelled) setData(res)
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load analytics.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const weakAreas = useMemo(() => {
    const cats = data?.category_minutes ?? []
    if (cats.length < 2) return []
    const sorted = [...cats].sort((a, b) => a.minutes - b.minutes)
    return sorted.slice(0, 2).filter((c) => c.minutes >= 0)
  }, [data])

  const studyChartData = useMemo(
    () =>
      (data?.study_minutes_by_week ?? []).map((row) => ({
        ...row,
        hours: Math.round((row.minutes / 60) * 10) / 10,
      })),
    [data],
  )

  const confChartData = useMemo(
    () =>
      (data?.confidence_by_week ?? []).map((row) => ({
        week: row.week,
        avg: row.avg_confidence ?? null,
      })),
    [data],
  )

  if (loading) {
    return (
      <p className="text-slate-400" aria-busy="true">
        Loading analytics…
      </p>
    )
  }

  if (error) {
    return (
      <p role="alert" className="text-red-400">
        {error}
      </p>
    )
  }

  if (!data) return null

  const t = data.totals
  const avgConf = data.averages.confidence

  const cards = [
    { label: 'Topics in catalog', value: t.catalog_topics },
    { label: 'Topics you studied (distinct)', value: t.distinct_topics_studied },
    { label: 'Study sessions', value: t.study_sessions },
    { label: 'Sessions marked mastered', value: t.sessions_marked_mastered },
    { label: 'Practice problems (catalog)', value: t.practice_problems_catalog },
    { label: 'Practice sessions (yours)', value: t.practice_sessions },
    { label: 'Knowledge base entries', value: t.knowledge_entries },
  ]

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-400">
          Phase 3 analytics: weekly study time, confidence trend, mastery growth, and where you spend time by
          category. Data is scoped to your account.
        </p>
        {avgConf !== null && avgConf !== undefined ? (
          <p className="mt-3 text-sm text-slate-300">
            Average confidence across study sessions:{' '}
            <span className="font-semibold text-white"> {avgConf.toFixed(2)} / 5</span>
          </p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">Log study sessions with confidence ratings to see averages.</p>
        )}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" role="list">
        {cards.map((item) => (
          <li
            key={item.label}
            className="rounded-lg border border-slate-800 bg-slate-900/40 px-4 py-4 shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-white">{item.value}</p>
          </li>
        ))}
      </ul>

      {weakAreas.length > 0 ? (
        <div
          className="rounded-lg border border-amber-900/50 bg-amber-950/30 px-4 py-3 text-sm text-amber-100"
          role="status"
        >
          <span className="font-medium text-amber-50">Suggested focus: </span>
          spend a bit more time on{' '}
          {weakAreas.map((w, i) => (
            <span key={w.category}>
              {i > 0 ? ' and ' : ''}
              <span className="font-medium">{w.label || w.category}</span>
            </span>
          ))}{' '}
          — lowest logged study minutes in those categories.
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <ChartShell
          title="Study time per week"
          description="Total minutes logged per calendar week (from your study sessions)."
          empty={studyChartData.length === 0}
          chartLabel="Bar chart of study hours per week"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={studyChartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid.stroke} />
              <XAxis dataKey="week" tick={axis} tickLine={false} />
              <YAxis
                tick={axis}
                tickLine={false}
                label={{ value: 'Hours', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
              />
              <Tooltip {...tooltip} />
              <Legend wrapperStyle={{ color: '#cbd5e1' }} />
              <Bar dataKey="hours" name="Study hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell
          title="Confidence trend"
          description="Average self-rated confidence (1–5) per week."
          empty={confChartData.length === 0 || confChartData.every((r) => r.avg === null)}
          chartLabel="Line chart of average confidence per week"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={confChartData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid.stroke} />
              <XAxis dataKey="week" tick={axis} tickLine={false} />
              <YAxis
                domain={[1, 5]}
                tick={axis}
                tickLine={false}
                label={{ value: 'Avg (1–5)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
              />
              <Tooltip {...tooltip} />
              <Legend wrapperStyle={{ color: '#cbd5e1' }} />
              <Line
                type="monotone"
                dataKey="avg"
                name="Avg confidence"
                stroke="#38bdf8"
                strokeWidth={2}
                dot
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell
          title="Mastery growth"
          description="Cumulative count of study sessions you marked as mastered, by day."
          empty={data.mastered_cumulative.length === 0}
          chartLabel="Line chart of cumulative mastered sessions over time"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.mastered_cumulative} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid.stroke} />
              <XAxis dataKey="date" tick={axis} tickLine={false} />
              <YAxis tick={axis} tickLine={false} allowDecimals={false} />
              <Tooltip {...tooltip} />
              <Legend wrapperStyle={{ color: '#cbd5e1' }} />
              <Line
                type="stepAfter"
                dataKey="cumulative_mastered"
                name="Mastered (cumulative)"
                stroke="#34d399"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartShell>

        <ChartShell
          title="Time by category"
          description="Minutes logged across study sessions, grouped by topic category."
          empty={data.category_minutes.length === 0}
          chartLabel="Bar chart of study minutes by category"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.category_minutes}
              layout="vertical"
              margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={grid.stroke} />
              <XAxis type="number" tick={axis} tickLine={false} />
              <YAxis
                type="category"
                dataKey="label"
                width={120}
                tick={axis}
                tickLine={false}
              />
              <Tooltip {...tooltip} />
              <Legend wrapperStyle={{ color: '#cbd5e1' }} />
              <Bar dataKey="minutes" name="Minutes" fill="#a78bfa" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartShell>
      </div>
    </div>
  )
}
