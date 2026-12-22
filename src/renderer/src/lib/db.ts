import type { FocusSession, WeeklyFocusStat } from '@renderer/types'

function getDatabaseApi() {
  if (!window.api?.db) {
    throw new Error('The focus database is available in the Electron desktop app.')
  }
  return window.api.db
}

export async function getSessions(limit = 50): Promise<FocusSession[]> {
  return getDatabaseApi().getSessions(limit)
}

export async function createSession(
  title: string,
  category = 'general',
  startedAt = new Date().toISOString()
): Promise<number> {
  return getDatabaseApi().createSession({ title, category, startedAt })
}

export async function endSession(
  id: number,
  durationSeconds: number,
  endedAt = new Date().toISOString()
): Promise<void> {
  await getDatabaseApi().endSession({ id, durationSeconds, endedAt })
}

export async function getWeeklyStats(): Promise<WeeklyFocusStat[]> {
  return getDatabaseApi().getWeeklyStats()
}
