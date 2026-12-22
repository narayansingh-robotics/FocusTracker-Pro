import Database from 'better-sqlite3'
import { mkdirSync } from 'fs'
import { dirname } from 'path'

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

export interface CreateFocusSessionInput {
  title?: unknown
  category?: unknown
  startedAt?: unknown
}

export interface EndFocusSessionInput {
  id?: unknown
  durationSeconds?: unknown
  endedAt?: unknown
}

let db: Database.Database | null = null

export function initDatabase(databasePath: string): void {
  if (db) return

  if (databasePath !== ':memory:') {
    mkdirSync(dirname(databasePath), { recursive: true })
  }

  db = new Database(databasePath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  runMigrations(db)
}

export function closeDatabase(): void {
  if (!db) return
  db.close()
  db = null
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.')
  }
  return db
}

export function getFocusSessions(limit: unknown = 50): FocusSession[] {
  const safeLimit = normalizeLimit(limit)
  return getDatabase()
    .prepare(
      `SELECT id, title, started_at, ended_at, duration_seconds, category, notes, created_at
       FROM focus_sessions
       ORDER BY started_at DESC, id DESC
       LIMIT ?`
    )
    .all(safeLimit) as FocusSession[]
}

export function createFocusSession(input: CreateFocusSessionInput = {}): number {
  const title = normalizeText(input.title, 'Focus Session', 120)
  const category = normalizeText(input.category, 'general', 50)
  const startedAt = normalizeDate(input.startedAt, new Date())

  const result = getDatabase()
    .prepare(
      `INSERT INTO focus_sessions (title, started_at, category)
       VALUES (?, ?, ?)`
    )
    .run(title, startedAt, category)

  return Number(result.lastInsertRowid)
}

export function endFocusSession(input: EndFocusSessionInput): boolean {
  const id = normalizePositiveInteger(input.id, 'Session id')
  const durationSeconds = normalizeDuration(input.durationSeconds)
  const endedAt = normalizeDate(input.endedAt, new Date())
  const database = getDatabase()

  const endSession = database.transaction((): boolean => {
    const existing = database
      .prepare('SELECT ended_at FROM focus_sessions WHERE id = ?')
      .get(id) as { ended_at: string | null } | undefined

    if (!existing) {
      throw new Error(`Focus session ${id} was not found.`)
    }

    const alreadyEnded = existing.ended_at !== null

    database
      .prepare(
        `UPDATE focus_sessions
         SET ended_at = ?, duration_seconds = ?
         WHERE id = ?`
      )
      .run(endedAt, durationSeconds, id)

    if (!alreadyEnded) {
      const date = endedAt.slice(0, 10)
      database
        .prepare(
          `INSERT INTO daily_stats (date, total_focus_seconds, session_count, updated_at)
           VALUES (?, ?, 1, datetime('now'))
           ON CONFLICT(date) DO UPDATE SET
             total_focus_seconds = total_focus_seconds + excluded.total_focus_seconds,
             session_count = session_count + 1,
             updated_at = datetime('now')`
        )
        .run(date, durationSeconds)
    }

    return true
  })

  return endSession()
}

export function getWeeklyFocusStats(): WeeklyFocusStat[] {
  const rows = getDatabase()
    .prepare(
      `SELECT
         CASE cast(strftime('%w', started_at) as integer)
           WHEN 0 THEN 'Sun' WHEN 1 THEN 'Mon' WHEN 2 THEN 'Tue'
           WHEN 3 THEN 'Wed' WHEN 4 THEN 'Thu' WHEN 5 THEN 'Fri'
           WHEN 6 THEN 'Sat'
         END AS day,
         COALESCE(SUM(duration_seconds), 0) AS total_seconds
       FROM focus_sessions
       WHERE datetime(started_at) >= datetime('now', '-7 days')
       GROUP BY cast(strftime('%w', started_at) as integer)
       ORDER BY cast(strftime('%w', started_at) as integer)`
    )
    .all() as { day: string; total_seconds: number }[]

  const dayOrder = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const totals = new Map(rows.map((row) => [row.day, Math.round(row.total_seconds / 60)]))

  return dayOrder.map((day) => ({
    day,
    minutes: totals.get(day) ?? 0
  }))
}

function normalizeLimit(value: unknown): number {
  const limit = typeof value === 'number' ? Math.trunc(value) : 50
  if (!Number.isFinite(limit)) return 50
  return Math.min(500, Math.max(1, limit))
}

function normalizeText(value: unknown, fallback: string, maxLength: number): string {
  if (typeof value !== 'string') return fallback
  const normalized = value.trim().slice(0, maxLength)
  return normalized || fallback
}

function normalizeDate(value: unknown, fallback: Date): string {
  if (typeof value !== 'string') return fallback.toISOString()
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    throw new Error('A valid ISO date is required.')
  }
  return date.toISOString()
}

function normalizePositiveInteger(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive integer.`)
  }
  return value
}

function normalizeDuration(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error('Duration must be a number of seconds.')
  }

  const duration = Math.round(value)
  const maxDurationSeconds = 7 * 24 * 60 * 60
  if (duration < 0 || duration > maxDurationSeconds) {
    throw new Error('Duration must be between 0 seconds and 7 days.')
  }
  return duration
}

function runMigrations(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS focus_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL DEFAULT 'Focus Session',
      started_at TEXT NOT NULL,
      ended_at TEXT,
      duration_seconds INTEGER DEFAULT 0,
      category TEXT DEFAULT 'general',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS daily_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      total_focus_seconds INTEGER DEFAULT 0,
      session_count INTEGER DEFAULT 0,
      streak_days INTEGER DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_focus_sessions_started_at
      ON focus_sessions(started_at);

    CREATE INDEX IF NOT EXISTS idx_daily_stats_date
      ON daily_stats(date);
  `)
}
