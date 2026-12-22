import { contextBridge, ipcRenderer } from 'electron'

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
  title?: string
  category?: string
  startedAt?: string
}

export interface EndFocusSessionInput {
  id: number
  durationSeconds: number
  endedAt?: string
}

const api = {
  platform: process.platform,
  db: {
    getSessions: (limit = 50): Promise<FocusSession[]> =>
      ipcRenderer.invoke('focus-sessions:list', limit),
    createSession: (input: CreateFocusSessionInput = {}): Promise<number> =>
      ipcRenderer.invoke('focus-sessions:create', input),
    endSession: (input: EndFocusSessionInput): Promise<boolean> =>
      ipcRenderer.invoke('focus-sessions:end', input),
    getWeeklyStats: (): Promise<WeeklyFocusStat[]> =>
      ipcRenderer.invoke('focus-stats:weekly')
  }
}

if (process.contextIsolated) {
  contextBridge.exposeInMainWorld('api', api)
} else {
  // @ts-expect-error fallback for non-isolated context
  window.api = api
}

export type Api = typeof api
