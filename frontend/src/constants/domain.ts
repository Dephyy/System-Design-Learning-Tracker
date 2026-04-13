/** Values must match Django `tracker.models` TextChoices. */

export const TOPIC_CATEGORIES = [
  { value: 'fundamentals', label: 'Fundamentals' },
  { value: 'databases', label: 'Databases' },
  { value: 'scalability', label: 'Scalability' },
  { value: 'architecture', label: 'Architecture' },
] as const

export const DIFFICULTY_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
] as const

export const STUDY_STATUSES = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'mastered', label: 'Mastered' },
] as const

export const PRACTICE_TYPES = [
  { value: 'interview', label: 'Interview-style' },
  { value: 'real_world', label: 'Real-world system' },
] as const
