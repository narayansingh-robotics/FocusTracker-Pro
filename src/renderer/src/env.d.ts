/// <reference types="vite/client" />

import type { FocusSession, WeeklyFocusStat } from './types'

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

export interface Api {
  platform: string
  db: {
    getSessions: (limit?: number) => Promise<FocusSession[]>
    createSession: (input?: CreateFocusSessionInput) => Promise<number>
    endSession: (input: EndFocusSessionInput) => Promise<boolean>
    getWeeklyStats: () => Promise<WeeklyFocusStat[]>
  }
}

declare global {
  interface Window {
    api?: Api
  }
}

export {}
