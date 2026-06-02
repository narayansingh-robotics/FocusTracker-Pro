import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Task {
  id: number
  title: string
  completed: boolean
  priority: 'high' | 'medium' | 'low'
  category: string
}

export interface Subject {
  name: string
  grade: number
  credits: number
  target: number
}

export interface PomodoroSession {
  id: number
  duration: number
  completedAt: string
  type: 'focus' | 'break'
}

interface AppState {
  onboardingComplete: boolean
  userName: string
  mission: string
  tasks: Task[]
  cgpaGoal: number
  dailyFocusGoal: number
  streak: number
  focusHoursToday: number
  subjects: Subject[]

  englishWords: number
  englishSpeaking: number
  englishReading: number

  setEnglishWords: (words: number) => void
  setEnglishSpeaking: (minutes: number) => void
  setEnglishReading: (pages: number) => void
  setFocusHoursToday: (hours: number) => void

  setMission: (mission: string) => void
  addTask: (title: string) => void
  setCgpaGoal: (goal: number) => void
  setDailyFocusGoal: (hours: number) => void
  completeOnboarding: () => void
  toggleTask: (id: number) => void
  addSubject: (subject: Subject) => void
}

let nextTaskId = 1

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      onboardingComplete: false,
      userName: 'Narayan',
      mission: '',
      tasks: [],
      cgpaGoal: 9.0,
      dailyFocusGoal: 8,
      streak: 0,
      focusHoursToday: 0,
      subjects: [],

      englishWords: 0,
      englishSpeaking: 0,
      englishReading: 0,

      setMission: (mission) => set({ mission }),

      addTask: (title) => {
        const task: Task = {
          id: nextTaskId++,
          title,
          completed: false,
          priority: 'medium',
          category: 'General'
        }
        set({ tasks: [...get().tasks, task] })
      },

      setCgpaGoal: (goal) => set({ cgpaGoal: goal }),

      setDailyFocusGoal: (hours) => set({ dailyFocusGoal: hours }),

      completeOnboarding: () => set({ onboardingComplete: true }),

      toggleTask: (id) =>
        set({
          tasks: get().tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )
        }),

      addSubject: (subject) => set({ subjects: [...get().subjects, subject] }),

      setEnglishWords: (words) => set({ englishWords: words }),

      setEnglishSpeaking: (minutes) =>
        set({ englishSpeaking: minutes }),

      setEnglishReading: (pages) =>
        set({ englishReading: pages }),

      setFocusHoursToday: (hours) =>
        set({ focusHoursToday: hours })
    }),
    {
      name: 'focustracker-pro-v1',
      onRehydrateStorage: () => (state) => {
        if (state?.tasks.length) {
          nextTaskId = Math.max(...state.tasks.map((t) => t.id)) + 1
        }
      }
    }
  )
)

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function calculateCGPA(subjects: Subject[]): number {
  if (subjects.length === 0) return 0
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0)
  const weightedSum = subjects.reduce((sum, s) => sum + s.grade * s.credits, 0)
  return totalCredits > 0 ? Math.round((weightedSum / totalCredits) * 100) / 100 : 0
}

export function getCompletionPercent(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const done = tasks.filter((t) => t.completed).length
  return Math.round((done / tasks.length) * 100)
}

export interface CalendarDay {
  date: number
  completion: number
  isCurrentMonth: boolean
  isToday: boolean
  streak: boolean
}

export function generateCalendarDays(year: number, month: number): CalendarDay[] {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date().getDate()
  const isCurrentMonth = new Date().getMonth() === month && new Date().getFullYear() === year
  const days: CalendarDay[] = []

  for (let i = 0; i < firstDay; i++) {
    days.push({ date: 0, completion: 0, isCurrentMonth: false, isToday: false, streak: false })
  }

  for (let d = 1; d <= daysInMonth; d++) {
    days.push({
      date: d,
      completion: 0,
      isCurrentMonth: true,
      isToday: isCurrentMonth && d === today,
      streak: false
    })
  }

  return days
}

export const EMPTY_DAILY_CHART = [
  { hour: '6am', value: 0 },
  { hour: '8am', value: 0 },
  { hour: '10am', value: 0 },
  { hour: '12pm', value: 0 },
  { hour: '2pm', value: 0 },
  { hour: '4pm', value: 0 },
  { hour: '6pm', value: 0 },
  { hour: '8pm', value: 0 }
]

export const EMPTY_WEEKLY_CHART = [
  { day: 'Mon', focus: 0, tasks: 0 },
  { day: 'Tue', focus: 0, tasks: 0 },
  { day: 'Wed', focus: 0, tasks: 0 },
  { day: 'Thu', focus: 0, tasks: 0 },
  { day: 'Fri', focus: 0, tasks: 0 },
  { day: 'Sat', focus: 0, tasks: 0 },
  { day: 'Sun', focus: 0, tasks: 0 }
]

export const EMPTY_MONTHLY_CHART = [
  { week: 'W1', hours: 0 },
  { week: 'W2', hours: 0 },
  { week: 'W3', hours: 0 },
  { week: 'W4', hours: 0 }
]

export const EMPTY_YEARLY_CHART = [
  { month: 'Jan', hours: 0 },
  { month: 'Feb', hours: 0 },
  { month: 'Mar', hours: 0 },
  { month: 'Apr', hours: 0 },
  { month: 'May', hours: 0 },
  { month: 'Jun', hours: 0 },
  { month: 'Jul', hours: 0 },
  { month: 'Aug', hours: 0 },
  { month: 'Sep', hours: 0 },
  { month: 'Oct', hours: 0 },
  { month: 'Nov', hours: 0 },
  { month: 'Dec', hours: 0 }
]

export const EMPTY_ENGLISH_WEEKLY = [
  { day: 'Mon', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Tue', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Wed', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Thu', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Fri', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Sat', vocab: 0, speaking: 0, reading: 0 },
  { day: 'Sun', vocab: 0, speaking: 0, reading: 0 }
]
