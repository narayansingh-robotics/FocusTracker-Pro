import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Task {
  id: number
  title: string
  completed: boolean
  priority: 'high' | 'medium' | 'low'
  category: string
  dueDate?: string
  goalId?: number
}

export interface Event {
  id: number
  title: string
  description: string
  date: string
  time: string
  category: 'Study' | 'English' | 'Robotics' | 'Fitness' | 'Personal'
  taskId?: number
  goalId?: number
}

export interface Goal {
  id: number
  title: string
  description: string
  type: 'Academic' | 'Career' | 'Fitness' | 'Financial' | 'Personal Development' | 'CGPA' | 'English' | 'Robotics' | 'Personal'
  target: number
  progress: number
  deadline: string
  completed: boolean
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

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  progress: number
}

export interface Workout {
  id: number
  name: string
  category: 'Strength' | 'Cardio' | 'Walking' | 'Cycling' | 'Yoga' | 'Sports' | 'Custom'
  duration: number
  intensity: 'low' | 'medium' | 'high'
  date: string
}

export interface BodyMetrics {
  weight: number
  height: number
}

type ActivityType = 'focus' | 'english' | 'robotics' | 'fitness'

interface AppState {
  onboardingComplete: boolean
  userName: string
  mission: string
  tasks: Task[]
  cgpaGoal: number
  currentCGPA: number
  dailyFocusGoal: number
  currentStreak: number
  longestStreak: number
  lastActiveDate: string
  focusHoursToday: number
  totalFocusHours: number
  subjects: Subject[]

  vocabularyWords: number
  speakingMinutes: number
  readingPages: number
  englishWords: number
  englishSpeaking: number
  englishReading: number
  roboticsHours: number
  roboticsGoalHours: number
  fitnessDays: number
  fitnessStreak: number
  fitnessLastCompletedDate: string
  fitnessScore: number
  hydrationGlasses: number
  hydrationTarget: number
  hydrationStreak: number
  lastHydrationDate: string
  bodyMetrics: BodyMetrics
  workouts: Workout[]
  caloriesBurned: number

  events: Event[]
  goals: Goal[]

  achievements: Achievement[]
  achievementNotifications: string[]

  setVocabularyWords: (words: number) => void
  setSpeakingMinutes: (minutes: number) => void
  setReadingPages: (pages: number) => void
  setEnglishWords: (words: number) => void
  setEnglishSpeaking: (minutes: number) => void
  setEnglishReading: (pages: number) => void
  setFocusHoursToday: (hours: number) => void
  recordFocusMinutes: (minutes: number) => void
  setRoboticsHours: (hours: number) => void
  setRoboticsGoalHours: (hours: number) => void
  completeFitnessSession: () => void
  addWorkout: (name: string, category: Workout['category'], duration: number, intensity: Workout['intensity']) => void
  deleteWorkout: (id: number) => void
  addHydrationGlass: () => void
  removeHydrationGlass: () => void
  setBodyMetrics: (weight: number, height: number) => void
  calculateFitnessScore: () => number
  refreshFitnessAchievements: () => void

  setMission: (mission: string) => void
  addTask: (title: string, category?: string, priority?: Task['priority'], dueDate?: string, goalId?: number) => void
  deleteTask: (id: number) => void
  setCgpaGoal: (goal: number) => void
  setCurrentCGPA: (cgpa: number) => void
  setDailyFocusGoal: (hours: number) => void
  completeOnboarding: () => void
  toggleTask: (id: number) => void
  addSubject: (subject: Subject) => void
  addEvent: (event: Omit<Event, 'id'>) => void
  updateEvent: (event: Event) => void
  deleteEvent: (id: number) => void
  addGoal: (goal: Omit<Goal, 'id' | 'completed'>) => void
  updateGoal: (goal: Goal) => void
  deleteGoal: (id: number) => void
  clearAchievementNotifications: () => void
  refreshAchievements: () => void
  incrementGoalProgress: (goalId: number, delta: number) => void
  applyFocusToGoals: (minutes: number) => void
}

let nextTaskId = 1
let nextEventId = 1
let nextGoalId = 1

const getTodayKey = () => new Date().toISOString().slice(0, 10)

const isYesterday = (previous: string, current: string): boolean => {
  const prevDate = new Date(previous)
  const nextDay = new Date(prevDate)
  nextDay.setDate(prevDate.getDate() + 1)
  return nextDay.toISOString().slice(0, 10) === current
}

const initialAchievements: Achievement[] = [
  {
    id: 'first-focus-session',
    title: 'First Focus Session',
    description: 'Complete your first focus session.',
    icon: '⚡',
    unlocked: false,
    progress: 0
  },
  {
    id: 'five-focus-hours',
    title: '5 Focus Hours',
    description: 'Accumulate five focus hours.',
    icon: '⏱',
    unlocked: false,
    progress: 0
  },
  {
    id: 'ten-focus-hours',
    title: '10 Focus Hours',
    description: 'Reach ten focus hours.',
    icon: '🕒',
    unlocked: false,
    progress: 0
  },
  {
    id: 'first-completed-goal',
    title: 'First Completed Goal',
    description: 'Finish your first goal milestone.',
    icon: '🏁',
    unlocked: false,
    progress: 0
  },
  {
    id: 'five-completed-goals',
    title: '5 Completed Goals',
    description: 'Complete five goals.',
    icon: '🎯',
    unlocked: false,
    progress: 0
  },
  {
    id: 'seven-day-streak',
    title: '7 Day Streak',
    description: 'Keep your streak alive for 7 days.',
    icon: '🔥',
    unlocked: false,
    progress: 0
  },
  {
    id: 'thirty-day-streak',
    title: '30 Day Streak',
    description: 'Achieve a 30-day streak.',
    icon: '🏆',
    unlocked: false,
    progress: 0
  },
  {
    id: 'mission-9-achiever',
    title: 'Mission 9+ Achiever',
    description: 'Reach strong Mission 9+ readiness.',
    icon: '🚀',
    unlocked: false,
    progress: 0
  },
  {
    id: 'mission-legend',
    title: 'Mission Legend',
    description: 'Achieve top productivity and mission readiness.',
    icon: '👑',
    unlocked: false,
    progress: 0
  },
  {
    id: 'hundred-vocab',
    title: '100 Vocabulary Words',
    description: 'Learn one hundred vocabulary words.',
    icon: '📘',
    unlocked: false,
    progress: 0
  },
  {
    id: 'five-hundred-vocab',
    title: '500 Vocabulary Words',
    description: 'Master five hundred vocabulary words.',
    icon: '📗',
    unlocked: false,
    progress: 0
  },
  {
    id: 'robotics-beginner',
    title: 'Robotics Beginner',
    description: 'Complete five hours of Robotics training.',
    icon: '🤖',
    unlocked: false,
    progress: 0
  },
  {
    id: 'robotics-explorer',
    title: 'Robotics Explorer',
    description: 'Complete twenty hours of Robotics training.',
    icon: '🛠️',
    unlocked: false,
    progress: 0
  },
  {
    id: 'fitness-streak-7',
    title: 'Fitness Streak 7 Days',
    description: 'Build a 7-day fitness streak.',
    icon: '💪',
    unlocked: false,
    progress: 0
  }
]

function buildAchievements(state: AppState): Achievement[] {
  const activeCGPA = state.currentCGPA > 0 ? state.currentCGPA : calculateCGPA(state.subjects)
  const cgpaScore = state.cgpaGoal > 0 ? Math.round((activeCGPA / state.cgpaGoal) * 100) : 0
  const focusScore = state.dailyFocusGoal > 0 ? Math.min((state.focusHoursToday / state.dailyFocusGoal) * 100, 100) : 0
  const taskScore = state.tasks.length > 0 ? Math.round((state.tasks.filter((t) => t.completed).length / state.tasks.length) * 100) : 0
  const englishScore = Math.round(
    (Math.min(state.vocabularyWords, 100) + Math.min((state.speakingMinutes / 60) * 100, 100) + Math.min((state.readingPages / 30) * 100, 100)) / 3
  )
  const roboticsScore = state.roboticsGoalHours > 0 ? Math.round(Math.min((state.roboticsHours / state.roboticsGoalHours) * 100, 100)) : 0
  const goalScore = calculateGoalScore(state.goals)
  const completedGoals = state.goals.filter((goal) => goal.completed).length
  const productivityScore = Math.round(
    (focusScore * 0.25 +
      taskScore * 0.25 +
      englishScore * 0.2 +
      roboticsScore * 0.15 +
      cgpaScore * 0.15 +
      goalScore * 0.1) / 1.1
  )
  const missionProbability = Math.round(
    cgpaScore * 0.6 +
    focusScore * 0.2 +
    taskScore * 0.1 +
    englishScore * 0.1
  )

  return [
    {
      id: 'first-focus-session',
      title: 'First Focus Session',
      description: 'Complete your first focus session.',
      icon: '⚡',
      unlocked: state.totalFocusHours >= 0.1,
      progress: Math.min(100, Math.round((state.totalFocusHours / 1) * 100))
    },
    {
      id: 'five-focus-hours',
      title: '5 Focus Hours',
      description: 'Accumulate five focus hours.',
      icon: '⏱',
      unlocked: state.totalFocusHours >= 5,
      progress: Math.min(100, Math.round((state.totalFocusHours / 5) * 100))
    },
    {
      id: 'ten-focus-hours',
      title: '10 Focus Hours',
      description: 'Reach ten focus hours.',
      icon: '🕒',
      unlocked: state.totalFocusHours >= 10,
      progress: Math.min(100, Math.round((state.totalFocusHours / 10) * 100))
    },
    {
      id: 'first-completed-goal',
      title: 'First Completed Goal',
      description: 'Finish your first goal milestone.',
      icon: '🏁',
      unlocked: completedGoals >= 1,
      progress: Math.min(100, Math.round((completedGoals / 1) * 100))
    },
    {
      id: 'five-completed-goals',
      title: '5 Completed Goals',
      description: 'Complete five goals.',
      icon: '🎯',
      unlocked: completedGoals >= 5,
      progress: Math.min(100, Math.round((completedGoals / 5) * 100))
    },
    {
      id: 'seven-day-streak',
      title: '7 Day Streak',
      description: 'Keep your streak alive for 7 days.',
      icon: '🔥',
      unlocked: state.currentStreak >= 7,
      progress: Math.min(100, Math.round((state.currentStreak / 7) * 100))
    },
    {
      id: 'thirty-day-streak',
      title: '30 Day Streak',
      description: 'Achieve a 30-day streak.',
      icon: '🏆',
      unlocked: state.currentStreak >= 30,
      progress: Math.min(100, Math.round((state.currentStreak / 30) * 100))
    },
    {
      id: 'mission-9-achiever',
      title: 'Mission 9+ Achiever',
      description: 'Reach strong Mission 9+ readiness.',
      icon: '🚀',
      unlocked: missionProbability >= 80,
      progress: Math.min(100, missionProbability)
    },
    {
      id: 'mission-legend',
      title: 'Mission Legend',
      description: 'Achieve top productivity and mission readiness.',
      icon: '👑',
      unlocked: productivityScore >= 95,
      progress: Math.min(100, productivityScore)
    },
    {
      id: 'hundred-vocab',
      title: '100 Vocabulary Words',
      description: 'Learn one hundred vocabulary words.',
      icon: '📘',
      unlocked: state.vocabularyWords >= 100,
      progress: Math.min(100, Math.round((state.vocabularyWords / 100) * 100))
    },
    {
      id: 'five-hundred-vocab',
      title: '500 Vocabulary Words',
      description: 'Master five hundred vocabulary words.',
      icon: '📗',
      unlocked: state.vocabularyWords >= 500,
      progress: Math.min(100, Math.round((state.vocabularyWords / 500) * 100))
    },
    {
      id: 'robotics-beginner',
      title: 'Robotics Beginner',
      description: 'Complete five hours of Robotics training.',
      icon: '🤖',
      unlocked: state.roboticsHours >= 5,
      progress: Math.min(100, Math.round((state.roboticsHours / 5) * 100))
    },
    {
      id: 'robotics-explorer',
      title: 'Robotics Explorer',
      description: 'Complete twenty hours of Robotics training.',
      icon: '🛠️',
      unlocked: state.roboticsHours >= 20,
      progress: Math.min(100, Math.round((state.roboticsHours / 20) * 100))
    },
    {
      id: 'fitness-streak-7',
      title: 'Fitness Streak 7 Days',
      description: 'Build a 7-day fitness streak.',
      icon: '💪',
      unlocked: state.fitnessStreak >= 7,
      progress: Math.min(100, Math.round((state.fitnessStreak / 7) * 100))
    }
  ]
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const refreshAchievements = () => {
        const state = get()
        const achievements = buildAchievements(state)
        const newUnlocked = achievements.filter(
          (achievement) =>
            achievement.unlocked &&
            !state.achievements.some((stored) => stored.id === achievement.id && stored.unlocked)
        )

        set({
          achievements,
          achievementNotifications: [
            ...state.achievementNotifications,
            ...newUnlocked.map((achievement) => `Unlocked: ${achievement.title}`)
          ].slice(-10)
        })
      }

      const updateActivity = (changes: Partial<AppState>, _activity: ActivityType) => {
        const state = get()
        const todayKey = getTodayKey()
        let currentStreak = state.currentStreak
        let longestStreak = state.longestStreak

        if (state.lastActiveDate !== todayKey) {
          if (state.lastActiveDate && isYesterday(state.lastActiveDate, todayKey)) {
            currentStreak += 1
          } else {
            currentStreak = 1
          }
          longestStreak = Math.max(longestStreak, currentStreak)
        }

        const nextState = {
          ...state,
          ...changes,
          currentStreak,
          longestStreak,
          lastActiveDate: todayKey
        }
        const achievements = buildAchievements(nextState)
        const newUnlocked = achievements.filter(
          (achievement) =>
            achievement.unlocked &&
            !state.achievements.some((stored) => stored.id === achievement.id && stored.unlocked)
        )

        set({
          ...changes,
          currentStreak,
          longestStreak,
          lastActiveDate: todayKey,
          achievements,
          achievementNotifications: [
            ...state.achievementNotifications,
            ...newUnlocked.map((achievement) => `Unlocked: ${achievement.title}`)
          ].slice(-10)
        })
      }

      return {
        onboardingComplete: false,
        userName: 'Narayan',
        mission: '',
        tasks: [],
        events: [],
        goals: [],
        cgpaGoal: 9.0,
        dailyFocusGoal: 8,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: '',
        focusHoursToday: 0,
        totalFocusHours: 0,
        currentCGPA: 0,
        subjects: [],

        vocabularyWords: 0,
        speakingMinutes: 0,
        readingPages: 0,
        englishWords: 0,
        englishSpeaking: 0,
        englishReading: 0,
        roboticsHours: 0,
        roboticsGoalHours: 10,
        fitnessDays: 0,
        fitnessStreak: 0,
        fitnessLastCompletedDate: '',

        achievements: initialAchievements,
        achievementNotifications: [],

        setMission: (mission) => set({ mission }),

        addTask: (title, category = 'Personal', priority = 'medium', dueDate = '', goalId) => {
          const task: Task = {
            id: nextTaskId++,
            title,
            completed: false,
            priority,
            category,
            dueDate,
            goalId
          }
          set({ tasks: [...get().tasks, task] })
        },

        deleteTask: (id) => {
          set({ tasks: get().tasks.filter((task) => task.id !== id) })
          refreshAchievements()
        },

        setCgpaGoal: (goal) => {
          set({ cgpaGoal: goal })
          refreshAchievements()
        },

        setCurrentCGPA: (cgpa) => {
          const normalized = Math.max(0, Math.min(10, cgpa))
          set({ currentCGPA: normalized })
          refreshAchievements()
        },

        addEvent: (event) => {
          set({ events: [...get().events, { ...event, id: nextEventId++ }] })
        },

        updateEvent: (event) => {
          set({ events: get().events.map((item) => item.id === event.id ? event : item) })
        },

        deleteEvent: (id) => {
          set({ events: get().events.filter((event) => event.id !== id) })
        },

        addGoal: (goal) => {
          const normalizedProgress = Math.max(0, Math.min(goal.progress ?? 0, goal.target))
          const completedFlag = normalizedProgress >= goal.target
          const newGoal: Goal = {
            id: nextGoalId++,
            completed: completedFlag,
            ...goal,
            progress: normalizedProgress
          }
          set({ goals: [...get().goals, newGoal] })
          if (completedFlag) {
            const state = get()
            set({ achievementNotifications: [...state.achievementNotifications, `Goal completed: ${newGoal.title}`].slice(-10) })
          }
        },

        updateGoal: (goal) => {
          const normalizedProgress = Math.max(0, Math.min(goal.progress, goal.target))
          const completedFlag = normalizedProgress >= goal.target
          set({ goals: get().goals.map((item) => item.id === goal.id ? { ...goal, progress: normalizedProgress, completed: completedFlag } : item) })
          if (completedFlag) {
            const state = get()
            set({ achievementNotifications: [...state.achievementNotifications, `Goal completed: ${goal.title}`].slice(-10) })
          }
        },

        deleteGoal: (id) => {
          set({ goals: get().goals.filter((goal) => goal.id !== id) })
        },

        setDailyFocusGoal: (hours) => {
          set({ dailyFocusGoal: hours })
          refreshAchievements()
        },

        completeOnboarding: () => set({ onboardingComplete: true }),

        toggleTask: (id) => {
          const state = get()
          let updatedTasks = state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t
          )

          // detect change for goal progress
          const toggled = state.tasks.find((t) => t.id === id)
          if (toggled) {
            const nowCompleted = !toggled.completed
            if (toggled.goalId) {
              const delta = nowCompleted ? 1 : -1
              updatedTasks = updatedTasks
              set({
                tasks: updatedTasks,
                goals: state.goals.map((g) =>
                  g.id === toggled.goalId ? { ...g, progress: Math.max(0, g.progress + delta) } : g
                )
              })
              refreshAchievements()
              return
            }
          }

          set({ tasks: updatedTasks })
          refreshAchievements()
        },

        incrementGoalProgress: (goalId, delta) => {
          const state = get()
          const updated = state.goals.map((g) => {
            if (g.id !== goalId) return g
            const nextProgress = Math.max(0, g.progress + delta)
            const completed = nextProgress >= g.target
            return { ...g, progress: nextProgress, completed }
          })
          set({ goals: updated })
          const completedGoal = updated.find((g) => g.id === goalId && g.completed)
          if (completedGoal) {
            set({ achievementNotifications: [...state.achievementNotifications, `Goal completed: ${completedGoal.title}`].slice(-10) })
          }
          refreshAchievements()
        },

        applyFocusToGoals: (minutes) => {
          const state = get()
          const typesPriority: Goal['type'][] = ['Academic', 'Robotics', 'English', 'CGPA']
          // convert minutes into a small progress unit (e.g., 1 unit per 25 minutes)
          const units = Math.max(0, Math.round(minutes / 25))
          if (units <= 0) return

          for (const type of typesPriority) {
            const goal = state.goals.find((g) => g.type === type && !g.completed)
            if (goal) {
              const updated = state.goals.map((g) => {
                if (g.id !== goal.id) return g
                const nextProgress = g.progress + units
                const completed = nextProgress >= g.target
                return { ...g, progress: nextProgress, completed }
              })
              set({ goals: updated })
              const completedGoal = updated.find((g) => g.id === goal.id && g.completed)
              if (completedGoal) {
                set({ achievementNotifications: [...state.achievementNotifications, `Goal completed: ${completedGoal.title}`].slice(-10) })
              }
              refreshAchievements()
              return
            }
          }
        },

        addSubject: (subject) => {
          set({ subjects: [...get().subjects, subject] })
          refreshAchievements()
        },

        setVocabularyWords: (words) => updateActivity({ vocabularyWords: words }, 'english'),

        setSpeakingMinutes: (minutes) => updateActivity({ speakingMinutes: minutes }, 'english'),

        setReadingPages: (pages) => updateActivity({ readingPages: pages }, 'english'),

        setEnglishWords: (words) => updateActivity({ englishWords: words }, 'english'),

        setEnglishSpeaking: (minutes) => updateActivity({ englishSpeaking: minutes }, 'english'),

        setEnglishReading: (pages) => updateActivity({ englishReading: pages }, 'english'),

        setFocusHoursToday: (hours) => {
          const state = get()
          const deltaMinutes = Math.round((hours - state.focusHoursToday) * 60)
          const totalFocusHours = Math.max(0, Math.round(((state.totalFocusHours * 60 + deltaMinutes) / 60) * 10) / 10)
          updateActivity({ focusHoursToday: hours, totalFocusHours }, 'focus')
        },

        recordFocusMinutes: (minutes) => {
          const state = get()
          const nextFocusHours = Math.round(((state.focusHoursToday * 60 + minutes) / 60) * 10) / 10
          const nextTotalFocusHours = Math.round(((state.totalFocusHours * 60 + minutes) / 60) * 10) / 10
          updateActivity({ focusHoursToday: nextFocusHours, totalFocusHours: nextTotalFocusHours }, 'focus')
        },

        setRoboticsHours: (hours) => updateActivity({ roboticsHours: hours }, 'robotics'),
        setRoboticsGoalHours: (hours) => {
          set({ roboticsGoalHours: hours })
          refreshAchievements()
        },

        completeFitnessSession: () => {
          const state = get()
          const todayKey = getTodayKey()
          let nextFitnessStreak = 1

          if (state.fitnessLastCompletedDate === todayKey) {
            nextFitnessStreak = state.fitnessStreak
          } else if (state.fitnessLastCompletedDate && isYesterday(state.fitnessLastCompletedDate, todayKey)) {
            nextFitnessStreak = state.fitnessStreak + 1
          }

          updateActivity(
            {
              fitnessDays: state.fitnessDays + 1,
              fitnessStreak: nextFitnessStreak,
              fitnessLastCompletedDate: todayKey
            },
            'fitness'
          )
        },

        clearAchievementNotifications: () => set({ achievementNotifications: [] }),
        refreshAchievements: () => refreshAchievements()
      }
    },
    {
      name: 'productivity-os-v3',
      onRehydrateStorage: () => (state) => {
        if (state?.tasks.length) {
          nextTaskId = Math.max(...state.tasks.map((t) => t.id)) + 1
        }
        if (state?.events?.length) {
          nextEventId = Math.max(...state.events.map((event) => event.id)) + 1
        }
        if (state?.goals?.length) {
          nextGoalId = Math.max(...state.goals.map((goal) => goal.id)) + 1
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

export function calculateGoalScore(goals: Goal[]): number {
  if (goals.length === 0) return 0

  const now = Date.now()
  const contributions = goals.map((goal) => {
    if (goal.completed) return 1

    const targetValue = Math.max(goal.target, 1)
    const completionRatio = Math.max(0, Math.min(goal.progress / targetValue, 1))
    const deadline = new Date(goal.deadline)
    const isValidDeadline = !Number.isNaN(deadline.getTime())
    const daysLeft = isValidDeadline ? Math.ceil((deadline.getTime() - now) / (1000 * 60 * 60 * 24)) : null

    const overduePenalty = typeof daysLeft === 'number' && daysLeft < 0
      ? Math.min(0.25, Math.abs(daysLeft) * 0.05)
      : 0

    return Math.max(0, completionRatio - overduePenalty)
  })

  const score = (contributions.reduce((sum, value) => sum + value, 0) / goals.length) * 100
  return Math.round(score)
}

export function getMissionLegendDistance(productivityScore: number): string {
  if (productivityScore >= 96) {
    return 'Mission Legend Achieved'
  }

  const distance = 96 - productivityScore
  return `${distance} point${distance === 1 ? '' : 's'} away from Mission Legend`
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
