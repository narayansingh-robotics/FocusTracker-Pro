export interface FocusSession {
  id: number
  title: string
  started_at: string
  ended_at: string | null
  duration_seconds: number
  category: string
  notes: string | null
  created_at: string
}

export interface WeeklyFocusStat {
  day: string
  minutes: number
}

export interface DailyStat {
  id: number
  date: string
  total_focus_seconds: number
  session_count: number
  streak_days: number
  updated_at: string
}
