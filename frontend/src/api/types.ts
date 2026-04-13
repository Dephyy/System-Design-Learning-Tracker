export type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export type Topic = {
  id: number
  title: string
  category: string
  difficulty: string
  study_overview: string
  key_points: string
  how_to_study: string
  suggested_resources: string
  created_at: string
  updated_at: string
}

export type StudyLog = {
  id: number
  user: number
  topic: number
  date_studied: string
  time_spent_minutes: number
  resource_used: string
  notes: string
  confidence: number
  status: string
  created_at: string
  updated_at: string
}

export type PracticeProblem = {
  id: number
  title: string
  problem_type: string
  difficulty: string
  created_at: string
  updated_at: string
}

export type PracticeLog = {
  id: number
  user: number
  problem: number
  requirements_written: boolean
  components: string[]
  diagram_link: string
  solution_notes: string
  time_taken_minutes: number | null
  difficulty_rating: number | null
  self_evaluation_score: number
  improvements_needed: string
  created_at: string
  updated_at: string
}

export type KnowledgeEntry = {
  id: number
  user: number
  concept_name: string
  definition: string
  real_world_analogy: string
  when_to_use: string
  pros: string
  cons: string
  example_systems: string
  related_concepts: string
  diagram_url: string
  created_at: string
  updated_at: string
}

export type StudyPlanWeek = {
  id: number
  user: number
  year: number
  week_number: number
  topics_planned: string
  topics_completed: string
  completion_percent: number
  notes: string
  created_at: string
  updated_at: string
}

export type UserProfile = {
  email: string
  name: string
}

export type TokenResponse = {
  access: string
  refresh: string
}

export type RegisterResponse = TokenResponse & {
  user: UserProfile
}

/** Phase 3: `GET /api/analytics/overview/` */
export type AnalyticsOverview = {
  generated_at: string
  totals: {
    catalog_topics: number
    distinct_topics_studied: number
    study_sessions: number
    sessions_marked_mastered: number
    practice_problems_catalog: number
    practice_sessions: number
    knowledge_entries: number
  }
  averages: {
    confidence: number | null
  }
  study_minutes_by_week: { week: string; minutes: number }[]
  confidence_by_week: { week: string; avg_confidence: number | null }[]
  category_minutes: { category: string; label: string; minutes: number }[]
  mastered_cumulative: { date: string; cumulative_mastered: number }[]
}
