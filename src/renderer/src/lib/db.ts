import type { FocusSession } from '@renderer/types'

export async function getSessions(limit = 50): Promise<FocusSession[]> {
  return window.api.db.query<FocusSession>(
    `SELECT * FROM focus_sessions ORDER BY started_at DESC LIMIT ?`,
    [limit]
  )
}

export async function createSession(title: string, category = 'general'): Promise<number> {
  const startedAt = new Date().toISOString()
  const result = await window.api.db.run(
    `INSERT INTO focus_sessions (title, started_at, category) VALUES (?, ?, ?)`,
    [title, startedAt, category]
  )
  return Number(result.lastInsertRowid)
}

export async function endSession(id: number, durationSeconds: number): Promise<void> {
  const endedAt = new Date().toISOString()
  await window.api.db.run(
    `UPDATE focus_sessions SET ended_at = ?, duration_seconds = ? WHERE id = ?`,
    [endedAt, durationSeconds, id]
  )
}

export async function getWeeklyStats(): Promise<{ day: string; minutes: number }[]> {
  const rows = await window.api.db.query<{ day: string; total_seconds: number }>(
    `SELECT
       CASE cast(strftime('%w', started_at) as integer)
         WHEN 0 THEN 'Sun' WHEN 1 THEN 'Mon' WHEN 2 THEN 'Tue'
         WHEN 3 THEN 'Wed' WHEN 4 THEN 'Thu' WHEN 5 THEN 'Fri'
         WHEN 6 THEN 'Sat'
       END AS day,
       COALESCE(SUM(duration_seconds), 0) AS total_seconds
     FROM focus_sessions
     WHERE started_at >= datetime('now', '-7 days')
     GROUP BY cast(strftime('%w', started_at) as integer)
     ORDER BY cast(strftime('%w', started_at) as integer)`
  )

  const dayOrder = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const map = new Map(rows.map((r) => [r.day, Math.round(r.total_seconds / 60)]))

  return dayOrder.map((day) => ({
    day,
    minutes: map.get(day) ?? 0
  }))
}
