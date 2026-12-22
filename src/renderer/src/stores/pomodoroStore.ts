import { create } from 'zustand'
import { useAppStore, type PomodoroSession } from '@renderer/stores/appStore'
import { createSession, endSession } from '@renderer/lib/db'

type TimerMode = 'focus' | 'break'

interface PomodoroState {
  mode: TimerMode
  secondsLeft: number
  isRunning: boolean
  sessions: PomodoroSession[]
  totalFocusToday: number

  focusDuration: number
  breakDuration: number
  setDurations: (focus: number, breakTime: number) => void

  start: () => void
  pause: () => void
  reset: () => void
  tick: () => void
  switchMode: (mode: TimerMode) => void
  resetPomodoroData: () => void
}

const DEFAULT_FOCUS_DURATION = 25
const DEFAULT_BREAK_DURATION = 5
let intervalId: ReturnType<typeof setInterval> | null = null

async function persistCompletedFocusSession(durationMinutes: number, completedAt: string): Promise<void> {
  const durationSeconds = durationMinutes * 60
  const startedAt = new Date(new Date(completedAt).getTime() - durationSeconds * 1000).toISOString()
  const sessionId = await createSession('Pomodoro Focus Session', 'pomodoro', startedAt)
  await endSession(sessionId, durationSeconds, completedAt)
}

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  mode: 'focus',
  secondsLeft: DEFAULT_FOCUS_DURATION * 60,
  isRunning: false,
  totalFocusToday: 0,
  sessions: [],

  focusDuration: DEFAULT_FOCUS_DURATION,
  breakDuration: DEFAULT_BREAK_DURATION,
  setDurations: (focus, breakTime) =>
    set({
      focusDuration: focus,
      breakDuration: breakTime
    }),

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
    const duration =
      get().mode === 'focus'
        ? get().focusDuration * 60
        : get().breakDuration * 60
    set({ isRunning: false, secondsLeft: duration })
  },

  tick: () => {
    const { secondsLeft, mode, sessions, totalFocusToday } = get()
    if (secondsLeft <= 1) {
      if (intervalId) clearInterval(intervalId)
      intervalId = null
      const duration =
        mode === 'focus'
          ? get().focusDuration
          : get().breakDuration
      const newSession: PomodoroSession = {
        id: sessions.length + 1,
        duration,
        completedAt: new Date().toISOString(),
        type: mode
      }
      if (mode === 'focus') {
        const newTotalMinutes = totalFocusToday + duration

        useAppStore.getState().setFocusHoursToday(
          Math.round((newTotalMinutes / 60) * 10) / 10
        )
        // apply focus session contribution to active goals
        useAppStore.getState().applyFocusToGoals(duration)
        void persistCompletedFocusSession(duration, newSession.completedAt).catch((error) => {
          console.error('Failed to save Pomodoro session to the database:', error)
        })
      }
      set({
        isRunning: false,
        secondsLeft:
          mode === 'focus'
            ? get().breakDuration * 60
            : get().focusDuration * 60,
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
      secondsLeft:
        mode === 'focus'
          ? get().focusDuration * 60
          : get().breakDuration * 60
    })
  },

  resetPomodoroData: () => {
    if (intervalId) clearInterval(intervalId)
    intervalId = null
    set({ sessions: [], totalFocusToday: 0, isRunning: false, secondsLeft: get().focusDuration * 60, mode: 'focus' })
  }
}))

export function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
