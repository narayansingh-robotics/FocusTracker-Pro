import { create } from 'zustand'
import type { FocusSession } from '@renderer/types'
import { createSession, endSession, getSessions } from '@renderer/lib/db'

interface FocusState {
  isActive: boolean
  elapsedSeconds: number
  currentSessionId: number | null
  sessions: FocusSession[]
  startSession: (title?: string) => Promise<void>
  stopSession: () => Promise<void>
  tick: () => void
  loadSessions: () => Promise<void>
}

let tickInterval: ReturnType<typeof setInterval> | null = null

export const useFocusStore = create<FocusState>((set, get) => ({
  isActive: false,
  elapsedSeconds: 0,
  currentSessionId: null,
  sessions: [],

  startSession: async (title = 'Focus Session') => {
    const id = await createSession(title)
    set({ isActive: true, elapsedSeconds: 0, currentSessionId: id })

    if (tickInterval) clearInterval(tickInterval)
    tickInterval = setInterval(() => get().tick(), 1000)
  },

  stopSession: async () => {
    const { currentSessionId, elapsedSeconds } = get()
    if (currentSessionId !== null) {
      await endSession(currentSessionId, elapsedSeconds)
    }

    if (tickInterval) {
      clearInterval(tickInterval)
      tickInterval = null
    }

    set({ isActive: false, currentSessionId: null })
    await get().loadSessions()
  },

  tick: () => {
    set((state) => ({ elapsedSeconds: state.elapsedSeconds + 1 }))
  },

  loadSessions: async () => {
    const sessions = await getSessions()
    set({ sessions })
  }
}))
