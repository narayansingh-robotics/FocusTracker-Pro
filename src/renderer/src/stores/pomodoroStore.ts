import { create } from 'zustand'
import { useAppStore } from '@renderer/stores/appStore'
import type { PomodoroSession } from '@renderer/stores/appStore'

type TimerMode = 'focus' | 'break'

interface PomodoroState {
  mode: TimerMode
  secondsLeft: number
  isRunning: boolean
  sessions: PomodoroSession[]
  totalFocusToday: number
  start: () => void
  pause: () => void
  reset: () => void
  tick: () => void
  switchMode: (mode: TimerMode) => void
}

const FOCUS_DURATION = 10
const BREAK_DURATION = 5
let intervalId: ReturnType<typeof setInterval> | null = null

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  mode: 'focus',
  secondsLeft: FOCUS_DURATION,
  isRunning: false,
  totalFocusToday: 0,
  sessions: [],

  start: () => {
    if (get().isRunning) return
    set({ isRunning: true })
    intervalId = setInterval(() => get().tick(), 1000)
  },

  pause: () => {
    if (intervalId) clearInterval(intervalId)
    intervalId = null
    set({ isRunning: false })
  },

  reset: () => {
    if (intervalId) clearInterval(intervalId)
    intervalId = null
    const duration = get().mode === 'focus' ? FOCUS_DURATION : BREAK_DURATION
    set({ isRunning: false, secondsLeft: duration })
  },

  tick: () => {
    const { secondsLeft, mode, sessions, totalFocusToday } = get()
    if (secondsLeft <= 1) {
      if (intervalId) clearInterval(intervalId)
      intervalId = null
      const duration = mode === 'focus' ? 25 : 5
      const newSession: PomodoroSession = {
        id: sessions.length + 1,
        duration,
        completedAt: new Date().toISOString(),
        type: mode
      }
      if (mode === 'focus') {
        const newTotalMinutes = totalFocusToday + duration

        useAppStore
          .getState()
          .setFocusHoursToday(
            Math.round((newTotalMinutes / 60) * 10) / 10
          )
      }
      set({
        isRunning: false,
        secondsLeft: mode === 'focus' ? BREAK_DURATION : FOCUS_DURATION,
        mode: mode === 'focus' ? 'break' : 'focus',
        sessions: [newSession, ...sessions],
        totalFocusToday: mode === 'focus' ? totalFocusToday + duration : totalFocusToday
      })
      return
    }
    set({ secondsLeft: secondsLeft - 1 })
  },

  switchMode: (mode) => {
    if (intervalId) clearInterval(intervalId)
    intervalId = null
    set({
      mode,
      isRunning: false,
      secondsLeft: mode === 'focus' ? FOCUS_DURATION : BREAK_DURATION
    })
  }
}))

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
