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
  category: 'Study' | 'English' | 'Robotics' | 'Fitness' | 'Personal' | 'Exam'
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
  notes?: string
}

export interface BodyMetrics {
  weight: number
  height: number
  chest?: number
  waist?: number
  arms?: number
  thighs?: number
  bodyFat?: number
}

export interface BodyMetricEntry extends BodyMetrics {
  id: number
  date: string
}

export interface RoboticsCourse {
  id: number
  title: string
  provider: string
  progress: number
  completed: boolean
  certificateLink?: string
  completionDate?: string
}

export interface RoboticsSkill {
  id: number
  name: string
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  category?: string
}

export interface RoboticsProject {
  id: number
  title: string
  description: string
  status: 'planning' | 'in-progress' | 'completed'
  category?: string
}

export interface VocabWord {
  id: number
  word: string
  translation: string
  date: string
  category?: string
}

export interface ReadingLog {
  id: number
  title: string
  pages: number
  date: string
}

export interface SpeakingLog {
  id: number
  topic: string
  duration: number
  date: string
}

export interface Settings {
  theme: 'dark' | 'light' | 'system'
  animations: boolean
  notifications: boolean
}

export interface AttendanceSubject {
  id: string
  name: string
  total: number
  attended: number
}

export interface Assignment {
  id: string
  title: string
  subject: string
  dueDate: string
  priority: 'high' | 'medium' | 'low'
  completed: boolean
}

export interface Exam {
  id: string
  title: string
  subject: string
  date: string
}

export interface AppState {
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
  previousProductivityScore: number
  lastProductivityScore: number
  productivityScoreDate: string
  subjects: Subject[]

  vocabularyWords: number
  speakingMinutes: number
  readingPages: number
  englishWords: number
  englishSpeaking: number
  englishReading: number
  vocabList: VocabWord[]
  readingLogs: ReadingLog[]
  speakingLogs: SpeakingLog[]
  englishRoadmap: Record<string, boolean>
  englishStreak: number
  englishLongestStreak: number
  englishLastActiveDate: string
  recordEnglishActivity: () => void
  roboticsHours: number
  roboticsGoalHours: number
  roboticsCourses: RoboticsCourse[]
  roboticsSkills: RoboticsSkill[]
  roboticsProjects: RoboticsProject[]
  roboticsRoadmap: Record<string, boolean>
  hasPortfolio: boolean
  hasResume: boolean
  roboticsStreak: number
  roboticsLongestStreak: number
  roboticsLastActiveDate: string
  recordRoboticsActivity: () => void
  fitnessDays: number
  fitnessStreak: number
  fitnessLongestStreak: number
  fitnessLastCompletedDate: string
  fitnessScore: number
  hydrationGlasses: number
  hydrationTarget: number
  hydrationStreak: number
  lastHydrationDate: string
  bodyMetrics: BodyMetrics
  bodyMetricHistory: BodyMetricEntry[]
  workouts: Workout[]
  caloriesBurned: number

  events: Event[]
  goals: Goal[]

  attendanceSubjects: AttendanceSubject[]
  assignments: Assignment[]
  exams: Exam[]

  achievements: Achievement[]
  achievementNotifications: string[]

  settings: Settings

  setVocabularyWords: (words: number) => void
  setSpeakingMinutes: (minutes: number) => void
  setReadingPages: (pages: number) => void
  setEnglishWords: (words: number) => void
  setEnglishSpeaking: (minutes: number) => void

  setEnglishReading: (pages: number) => void
  addVocabWord: (word: string, translation: string, category?: string) => void
  deleteVocabWord: (id: number) => void
  addReadingLog: (title: string, pages: number) => void
  deleteReadingLog: (id: number) => void
  addSpeakingLog: (topic: string, duration: number) => void
  deleteSpeakingLog: (id: number) => void
  setFocusHoursToday: (hours: number) => void
  recordFocusMinutes: (minutes: number) => void
  setRoboticsHours: (hours: number) => void
  setRoboticsGoalHours: (hours: number) => void
  addRoboticsCourse: (course: Omit<RoboticsCourse, 'id' | 'completed'>) => void
  updateRoboticsCourse: (id: number, progress: number) => void
  deleteRoboticsCourse: (id: number) => void
  addRoboticsSkill: (skill: Omit<RoboticsSkill, 'id'>) => void
  deleteRoboticsSkill: (id: number) => void
  addRoboticsProject: (project: Omit<RoboticsProject, 'id'>) => void
  updateRoboticsProject: (id: number, status: RoboticsProject['status']) => void
  deleteRoboticsProject: (id: number) => void
  toggleRoboticsRoadmap: (milestone: string) => void
  toggleEnglishRoadmap: (milestone: string) => void
  togglePortfolio: () => void
  toggleResume: () => void
  completeFitnessSession: () => void
  addWorkout: (name: string, category: Workout['category'], duration: number, intensity: Workout['intensity'], notes?: string) => void
  deleteWorkout: (id: number) => void
  addHydrationGlass: () => void
  removeHydrationGlass: () => void
  setBodyMetrics: (weight: number, height: number) => void
  updateBodyMetrics: (metrics: Partial<BodyMetrics>) => void
  addBodyMetricEntry: (metrics: Omit<BodyMetricEntry, 'id' | 'date'>) => void
  calculateFitnessScore: () => number
  refreshFitnessAchievements: () => void

  setMission: (mission: string) => void
  addTask: (title: string, category?: string, priority?: Task['priority'], dueDate?: string, goalId?: number) => void
  deleteTask: (id: number) => void
  setCgpaGoal: (goal: number) => void
  setCurrentCGPA: (cgpa: number) => void
  setDailyFocusGoal: (hours: number) => void
  recordProductivityScore: (score: number, date: string) => void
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

  addAttendanceSubject: (name: string, attended: number, total: number) => void
  updateAttendanceSubject: (id: string, name: string, attended: number, total: number) => void
  updateAttendance: (id: string, attendedDelta: number, totalDelta: number) => void
  deleteAttendanceSubject: (id: string) => void
  resetAttendance: () => void

  addAssignment: (assignment: Omit<Assignment, 'id' | 'completed'>) => void
  updateAssignment: (id: string, updates: Partial<Assignment>) => void
  deleteAssignment: (id: string) => void
  toggleAssignment: (id: string) => void
  addExam: (exam: Omit<Exam, 'id'>) => void
  updateExam: (id: string, updates: Partial<Exam>) => void
  deleteExam: (id: string) => void
  resetAssignmentsAndExams: () => void

  resetFitness: () => void
  resetEnglish: () => void
  resetCGPA: () => void
  resetRobotics: () => void
  resetGoals: () => void
  resetCalendar: () => void
  resetAll: () => void
  updateSettings: (settings: Partial<Settings>) => void
}

let nextTaskId = 1
let nextEventId = 1
let nextGoalId = 1
let nextWorkoutId = 1
let nextBodyMetricId = 1
let nextRoboticsCourseId = 1
let nextRoboticsSkillId = 1
let nextRoboticsProjectId = 1
let nextVocabId = 1
let nextReadingLogId = 1
let nextSpeakingLogId = 1

const getTodayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const isYesterday = (previous: string, current: string): boolean => {
  if (!previous || !current) return false
  const [py, pm, pd] = previous.split('-').map(Number)
  const prevDate = new Date(py, pm - 1, pd)
  prevDate.setDate(prevDate.getDate() + 1)
  const nextDayStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(prevDate.getDate()).padStart(2, '0')}`
  return nextDayStr === current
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
  },
  {
    id: 'first-word',
    title: 'First Word',
    description: 'Learn your first vocabulary word.',
    icon: '📝',
    unlocked: false,
    progress: 0
  },
  {
    id: 'fifty-words',
    title: '50 Words',
    description: 'Learn 50 vocabulary words.',
    icon: '🧠',
    unlocked: false,
    progress: 0
  },
  {
    id: 'reading-warrior',
    title: 'Reading Warrior',
    description: 'Read 500 pages.',
    icon: '📚',
    unlocked: false,
    progress: 0
  },
  {
    id: 'speaking-master',
    title: 'Speaking Master',
    description: 'Speak for 300 minutes.',
    icon: '🗣️',
    unlocked: false,
    progress: 0
  },
  {
    id: 'fluency-expert',
    title: 'Fluency Expert',
    description: 'Reach a Fluency Score of 90+.',
    icon: '🌟',
    unlocked: false,
    progress: 0
  }
]

function buildAchievements(state: AppState): Achievement[] {
  const activeCGPA = state.currentCGPA > 0 ? state.currentCGPA : calculateCGPA(state.subjects)
  const cgpaScore = state.cgpaGoal > 0 ? Math.round((activeCGPA / state.cgpaGoal) * 100) : 0
  const focusScore = state.dailyFocusGoal > 0 ? Math.min((state.focusHoursToday / state.dailyFocusGoal) * 100, 100) : 0
  const taskScore = state.tasks.length > 0 ? Math.round((state.tasks.filter((t) => t.completed).length / state.tasks.length) * 100) : 0
  const englishScore = calculateFluencyScore(state)
  const fitnessScore = Math.min(state.workouts.length * 10, 50) + (state.hydrationGlasses >= state.hydrationTarget ? 50 : Math.round((state.hydrationGlasses / Math.max(state.hydrationTarget, 1)) * 50))
  const goalScore = calculateGoalScore(state.goals)
  const completedGoals = state.goals.filter((goal) => goal.completed).length

  const totalAttended = state.attendanceSubjects.reduce((acc, sub) => acc + sub.attended, 0)
  const totalClasses = state.attendanceSubjects.reduce((acc, sub) => acc + sub.total, 0)
  const hasAttendanceData = state.attendanceSubjects.length > 0 && totalClasses > 0
  const attendanceScore = hasAttendanceData ? Math.round((totalAttended / totalClasses) * 100) : 0

  const hasAssignmentData = state.assignments.length > 0
  const assignmentScore = hasAssignmentData ? Math.round((state.assignments.filter((a) => a.completed).length / state.assignments.length) * 100) : 0

  let prodWeight = 0
  let prodEarned = 0
  prodEarned += focusScore * 0.20; prodWeight += 0.20;
  prodEarned += goalScore * 0.15; prodWeight += 0.15;
  prodEarned += cgpaScore * 0.15; prodWeight += 0.15;
  if (hasAttendanceData) { prodEarned += attendanceScore * 0.15; prodWeight += 0.15; }
  if (hasAssignmentData) { prodEarned += assignmentScore * 0.15; prodWeight += 0.15; }
  prodEarned += fitnessScore * 0.10; prodWeight += 0.10;
  prodEarned += englishScore * 0.10; prodWeight += 0.10;

  const productivityScore = prodWeight > 0 ? Math.round(prodEarned / prodWeight) : 0

  let missWeight = 0
  let missEarned = 0
  missEarned += cgpaScore * 0.40; missWeight += 0.40;
  if (hasAttendanceData) { missEarned += attendanceScore * 0.20; missWeight += 0.20; }
  if (hasAssignmentData) { missEarned += assignmentScore * 0.20; missWeight += 0.20; }
  missEarned += focusScore * 0.10; missWeight += 0.10;
  missEarned += taskScore * 0.10; missWeight += 0.10;

  const missionProbability = missWeight > 0 ? Math.round(missEarned / missWeight) : 0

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
    },
    {
      id: 'first-word',
      title: 'First Word',
      description: 'Learn your first vocabulary word.',
      icon: '📝',
      unlocked: state.vocabularyWords >= 1,
      progress: Math.min(100, Math.round((state.vocabularyWords / 1) * 100))
    },
    {
      id: 'fifty-words',
      title: '50 Words',
      description: 'Learn 50 vocabulary words.',
      icon: '🧠',
      unlocked: state.vocabularyWords >= 50,
      progress: Math.min(100, Math.round((state.vocabularyWords / 50) * 100))
    },
    {
      id: 'reading-warrior',
      title: 'Reading Warrior',
      description: 'Read 500 pages.',
      icon: '📚',
      unlocked: state.readingPages >= 500,
      progress: Math.min(100, Math.round((state.readingPages / 500) * 100))
    },
    {
      id: 'speaking-master',
      title: 'Speaking Master',
      description: 'Speak for 300 minutes.',
      icon: '🗣️',
      unlocked: state.speakingMinutes >= 300,
      progress: Math.min(100, Math.round((state.speakingMinutes / 300) * 100))
    },
    {
      id: 'fluency-expert',
      title: 'Fluency Expert',
      description: 'Reach a Fluency Score of 90+.',
      icon: '🌟',
      unlocked: englishScore >= 90,
      progress: Math.min(100, Math.round((englishScore / 90) * 100))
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

      const updateActivity = (changes: Partial<AppState>) => {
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
        previousProductivityScore: 0,
        lastProductivityScore: 0,
        productivityScoreDate: '',
        currentCGPA: 0,
        subjects: [],

        vocabularyWords: 0,
        speakingMinutes: 0,
        readingPages: 0,
        englishWords: 0,
        englishSpeaking: 0,
        englishReading: 0,
        vocabList: [],
        readingLogs: [],
        speakingLogs: [],
        englishRoadmap: {},
        englishStreak: 0,
        englishLongestStreak: 0,
        englishLastActiveDate: '',
        roboticsHours: 0,
        roboticsGoalHours: 10,
        roboticsCourses: [],
        roboticsSkills: [],
        roboticsProjects: [],
        roboticsRoadmap: {},
        hasPortfolio: false,
        hasResume: false,
        roboticsStreak: 0,
        roboticsLongestStreak: 0,
        roboticsLastActiveDate: '',
        fitnessDays: 0,
        fitnessStreak: 0,
        fitnessLongestStreak: 0,
        fitnessLastCompletedDate: '',
        fitnessScore: 0,
        hydrationGlasses: 0,
        hydrationTarget: 8,
        hydrationStreak: 0,
        lastHydrationDate: '',
        bodyMetrics: { weight: 0, height: 0 },
        bodyMetricHistory: [],
        workouts: [],
        caloriesBurned: 0,

        attendanceSubjects: [],
        assignments: [],
        exams: [],

        achievements: initialAchievements,
        achievementNotifications: [],
        settings: {
          theme: 'dark',
          animations: true,
          notifications: true
        },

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

        recordProductivityScore: (score, date) => {
          const state = get()
          const normalizedScore = Math.max(0, Math.min(100, Math.round(score)))

          if (state.productivityScoreDate !== date) {
            set({
              previousProductivityScore: state.productivityScoreDate ? state.lastProductivityScore : state.previousProductivityScore,
              lastProductivityScore: normalizedScore,
              productivityScoreDate: date
            })
            return
          }

          if (state.lastProductivityScore !== normalizedScore) {
            set({ lastProductivityScore: normalizedScore })
          }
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

        setVocabularyWords: (words) => updateActivity({ vocabularyWords: words }),

        setSpeakingMinutes: (minutes) => updateActivity({ speakingMinutes: minutes }),

        setReadingPages: (pages) => updateActivity({ readingPages: pages }),

        setEnglishWords: (words) => updateActivity({ englishWords: words }),

        setEnglishSpeaking: (minutes) => updateActivity({ englishSpeaking: minutes }),

        setEnglishReading: (pages) => updateActivity({ englishReading: pages }),

        recordEnglishActivity: () => {
          const state = get()
          const todayKey = getTodayKey()
          let englishStreak = state.englishStreak
          let englishLongestStreak = state.englishLongestStreak

          if (state.englishLastActiveDate !== todayKey) {
            if (state.englishLastActiveDate && isYesterday(state.englishLastActiveDate, todayKey)) {
              englishStreak += 1
            } else {
              englishStreak = 1
            }
            englishLongestStreak = Math.max(englishLongestStreak, englishStreak)
            set({
              englishStreak,
              englishLongestStreak,
              englishLastActiveDate: todayKey
            })
          }
        },

        addVocabWord: (word, translation, category) => {
          set({
            vocabList: [...get().vocabList, { id: nextVocabId++, word, translation, date: new Date().toISOString(), category }],
            vocabularyWords: get().vocabularyWords + 1
          })
          get().refreshAchievements()
        },

        deleteVocabWord: (id) => {
          set((state) => ({
            vocabList: state.vocabList.filter((v) => v.id !== id),
            vocabularyWords: Math.max(0, state.vocabularyWords - 1)
          }))
        },

        addReadingLog: (title, pages) => {
          set({
            readingLogs: [...get().readingLogs, { id: nextReadingLogId++, title, pages, date: new Date().toISOString() }],
            readingPages: get().readingPages + pages
          })
          get().recordEnglishActivity()
          get().refreshAchievements()
        },

        deleteReadingLog: (id) => {
          const log = get().readingLogs.find((r) => r.id === id)
          if (log) {
            set((state) => ({
              readingLogs: state.readingLogs.filter((r) => r.id !== id),
              readingPages: Math.max(0, state.readingPages - log.pages)
            }))
          }
        },

        addSpeakingLog: (topic, duration) => {
          set({
            speakingLogs: [...get().speakingLogs, { id: nextSpeakingLogId++, topic, duration, date: new Date().toISOString() }],
            speakingMinutes: get().speakingMinutes + duration
          })
          get().recordEnglishActivity()
          get().refreshAchievements()
        },

        deleteSpeakingLog: (id) => {
          const log = get().speakingLogs.find((s) => s.id === id)
          if (log) {
            set((state) => ({
              speakingLogs: state.speakingLogs.filter((s) => s.id !== id),
              speakingMinutes: Math.max(0, state.speakingMinutes - log.duration)
            }))
          }
        },

        setFocusHoursToday: (hours) => {
          const state = get()
          const deltaMinutes = Math.round((hours - state.focusHoursToday) * 60)
          const totalFocusHours = Math.max(0, Math.round(((state.totalFocusHours * 60 + deltaMinutes) / 60) * 10) / 10)
          updateActivity({ focusHoursToday: hours, totalFocusHours })
        },

        recordFocusMinutes: (minutes) => {
          const state = get()
          const nextFocusHours = Math.round(((state.focusHoursToday * 60 + minutes) / 60) * 10) / 10
          const nextTotalFocusHours = Math.round(((state.totalFocusHours * 60 + minutes) / 60) * 10) / 10
          updateActivity({ focusHoursToday: nextFocusHours, totalFocusHours: nextTotalFocusHours })
        },

        recordRoboticsActivity: () => {
          const state = get()
          const todayKey = getTodayKey()
          let roboticsStreak = state.roboticsStreak
          let roboticsLongestStreak = state.roboticsLongestStreak

          if (state.roboticsLastActiveDate !== todayKey) {
            if (state.roboticsLastActiveDate && isYesterday(state.roboticsLastActiveDate, todayKey)) {
              roboticsStreak += 1
            } else {
              roboticsStreak = 1
            }
            roboticsLongestStreak = Math.max(roboticsLongestStreak, roboticsStreak)
            set({
              roboticsStreak,
              roboticsLongestStreak,
              roboticsLastActiveDate: todayKey
            })
          }
        },

        setRoboticsHours: (hours) => {
          set({ roboticsHours: hours })
          get().refreshAchievements()
        },
        setRoboticsGoalHours: (hours) => {
          set({ roboticsGoalHours: hours })
          refreshAchievements()
        },

        addRoboticsCourse: (course) => {
          set({
            roboticsCourses: [...get().roboticsCourses, { ...course, id: nextRoboticsCourseId++, completed: course.progress >= 100 }]
          })
          get().recordRoboticsActivity()
        },
        updateRoboticsCourse: (id, progress) => {
          set({
            roboticsCourses: get().roboticsCourses.map((c) => c.id === id ? { ...c, progress: Math.max(0, Math.min(100, progress)), completed: progress >= 100 } : c)
          })
        },
        deleteRoboticsCourse: (id) => set({
          roboticsCourses: get().roboticsCourses.filter((c) => c.id !== id)
        }),

        addRoboticsSkill: (skill) => {
          set({
            roboticsSkills: [...get().roboticsSkills, { ...skill, id: nextRoboticsSkillId++ }]
          })
          get().recordRoboticsActivity()
        },
        deleteRoboticsSkill: (id) => set({
          roboticsSkills: get().roboticsSkills.filter((s) => s.id !== id)
        }),

        addRoboticsProject: (project) => {
          set({
            roboticsProjects: [...get().roboticsProjects, { ...project, id: nextRoboticsProjectId++ }]
          })
          get().recordRoboticsActivity()
        },
        updateRoboticsProject: (id, status) => {
          set({
            roboticsProjects: get().roboticsProjects.map((p) => p.id === id ? { ...p, status } : p)
          })
        },
        deleteRoboticsProject: (id) => set({
          roboticsProjects: get().roboticsProjects.filter((p) => p.id !== id)
        }),

        toggleRoboticsRoadmap: (milestone) => {
          const currentRoadmap = get().roboticsRoadmap
          const isCompleting = !currentRoadmap[milestone]
          set({ roboticsRoadmap: { ...currentRoadmap, [milestone]: isCompleting } })
          if (isCompleting) {
            get().recordRoboticsActivity()
          }
        },

        toggleEnglishRoadmap: (milestone) => {
          const currentRoadmap = get().englishRoadmap || {}
          set({ englishRoadmap: { ...currentRoadmap, [milestone]: !currentRoadmap[milestone] } })
          if (!currentRoadmap[milestone]) {
            get().recordEnglishActivity()
          }
        },

        togglePortfolio: () => set({ hasPortfolio: !get().hasPortfolio }),
        toggleResume: () => set({ hasResume: !get().hasResume }),

        completeFitnessSession: () => {
          const state = get()
          const todayKey = getTodayKey()
          let fitnessStreak = state.fitnessStreak
          let fitnessLongestStreak = state.fitnessLongestStreak

          if (state.fitnessLastCompletedDate === todayKey) {
            return
          } else if (state.fitnessLastCompletedDate && isYesterday(state.fitnessLastCompletedDate, todayKey)) {
            fitnessStreak += 1
          } else {
            fitnessStreak = 1
          }
          fitnessLongestStreak = Math.max(fitnessLongestStreak, fitnessStreak)
          set({ fitnessStreak, fitnessLongestStreak, fitnessLastCompletedDate: todayKey, fitnessDays: state.fitnessDays + 1 })
          get().refreshAchievements()
        },

        addWorkout: (name, category, duration, intensity, notes) => {
          const workout: Workout = {
            id: nextWorkoutId++,
            name,
            category,
            duration,
            intensity,
            date: new Date().toISOString(),
            notes
          }
          set({ workouts: [...get().workouts, workout] })
        },
        deleteWorkout: (id) => {
          set({ workouts: get().workouts.filter((w) => w.id !== id) })
        },
        addHydrationGlass: () => {
          const state = get()
          const todayKey = getTodayKey()
          if (state.lastHydrationDate !== todayKey) {
            set({ hydrationGlasses: 1, lastHydrationDate: todayKey })
          } else {
            set({ hydrationGlasses: state.hydrationGlasses + 1 })
          }
        },
        removeHydrationGlass: () => set({ hydrationGlasses: Math.max(0, get().hydrationGlasses - 1) }),
        setBodyMetrics: (weight, height) => set({ bodyMetrics: { weight, height } }),
        updateBodyMetrics: (metrics) => set({ bodyMetrics: { ...get().bodyMetrics, ...metrics } }),
        addBodyMetricEntry: (metrics) => {
          const entry: BodyMetricEntry = {
            id: nextBodyMetricId++,
            date: new Date().toISOString(),
            ...metrics
          }
          set({ bodyMetricHistory: [...get().bodyMetricHistory, entry], bodyMetrics: { ...get().bodyMetrics, ...metrics } })
        },
        calculateFitnessScore: () => {
          const state = get()
          return Math.min(state.workouts.length * 10, 50) + (state.hydrationGlasses >= state.hydrationTarget ? 50 : Math.round((state.hydrationGlasses / state.hydrationTarget) * 50))
        },
        refreshFitnessAchievements: () => get().refreshAchievements(),
        clearAchievementNotifications: () => set({ achievementNotifications: [] }),
        refreshAchievements: () => refreshAchievements(),

        addAttendanceSubject: (name, attended, total) => {
          set({
            attendanceSubjects: [...get().attendanceSubjects, { id: crypto.randomUUID(), name, attended: Math.max(0, attended), total: Math.max(0, total) }]
          })
        },
        updateAttendanceSubject: (id, name, attended, total) => {
          set({
            attendanceSubjects: get().attendanceSubjects.map(sub =>
              sub.id === id ? { ...sub, name, attended: Math.max(0, attended), total: Math.max(0, total) } : sub
            )
          })
        },
        updateAttendance: (id, attendedDelta, totalDelta) => {
          set({
            attendanceSubjects: get().attendanceSubjects.map(sub =>
              sub.id === id
                ? { ...sub, attended: Math.max(0, sub.attended + attendedDelta), total: Math.max(0, sub.total + totalDelta) }
                : sub
            )
          })
        },
        deleteAttendanceSubject: (id) => {
          set({
            attendanceSubjects: get().attendanceSubjects.filter(sub => sub.id !== id)
          })
        },
        resetAttendance: () => {
          set({ attendanceSubjects: [] })
          get().refreshAchievements()
        },

        addAssignment: (assignment) => {
          set({ assignments: [...get().assignments, { ...assignment, id: crypto.randomUUID(), completed: false }] })
        },
        updateAssignment: (id, updates) => {
          set({
            assignments: get().assignments.map(a => a.id === id ? { ...a, ...updates } : a)
          })
        },
        deleteAssignment: (id) => {
          set({ assignments: get().assignments.filter(a => a.id !== id) })
        },
        toggleAssignment: (id) => {
          set({ assignments: get().assignments.map(a => a.id === id ? { ...a, completed: !a.completed } : a) })
          get().refreshAchievements()
        },

        addExam: (exam) => {
          set({ exams: [...get().exams, { ...exam, id: crypto.randomUUID() }] })
        },
        updateExam: (id, updates) => {
          set({
            exams: get().exams.map(e => e.id === id ? { ...e, ...updates } : e)
          })
        },
        deleteExam: (id) => {
          set({ exams: get().exams.filter(e => e.id !== id) })
        },
        resetAssignmentsAndExams: () => {
          set({ assignments: [], exams: [] })
          get().refreshAchievements()
        },

        resetFitness: () => {
          set({
            fitnessDays: 0,
            fitnessStreak: 0,
            fitnessLongestStreak: 0,
            fitnessLastCompletedDate: '',
            fitnessScore: 0,
            hydrationGlasses: 0,
            hydrationStreak: 0,
            lastHydrationDate: '',
            bodyMetrics: { weight: 0, height: 0 },
            bodyMetricHistory: [],
            workouts: []
          })
          get().refreshAchievements()
        },
        resetEnglish: () => {
          set({
            vocabularyWords: 0,
            speakingMinutes: 0,
            readingPages: 0,
            englishWords: 0,
            englishSpeaking: 0,
            englishReading: 0,
            vocabList: [],
            readingLogs: [],
            speakingLogs: [],
            englishRoadmap: {}
          })
          set({ englishStreak: 0, englishLongestStreak: get().englishLongestStreak, englishLastActiveDate: '' })
          get().refreshAchievements()
        },
        resetCGPA: () => {
          set({
            cgpaGoal: 9.0,
            currentCGPA: 0,
            subjects: []
          })
          get().refreshAchievements()
        },
        resetRobotics: () => {
          set({
            roboticsHours: 0,
            roboticsCourses: [],
            roboticsSkills: [],
            roboticsProjects: [],
            roboticsRoadmap: {},
            hasPortfolio: false,
            hasResume: false,
            roboticsStreak: 0,
            roboticsLongestStreak: 0,
            roboticsLastActiveDate: ''
          })
          get().refreshAchievements()
        },
        resetGoals: () => {
          set({ goals: [] })
          get().refreshAchievements()
        },
        resetCalendar: () => {
          set({ events: [] })
          get().refreshAchievements()
        },
        resetAll: () => {
          get().resetFitness()
          get().resetEnglish()
          get().resetCGPA()
          get().resetRobotics()
          get().resetGoals()
          get().resetCalendar()
          get().resetAttendance()
          get().resetAssignmentsAndExams()
          set({ tasks: [], totalFocusHours: 0, focusHoursToday: 0, previousProductivityScore: 0, lastProductivityScore: 0, productivityScoreDate: '', currentStreak: 0, longestStreak: 0 })
          get().refreshAchievements()
        },
        updateSettings: (newSettings) => set({ settings: { ...get().settings, ...newSettings } })
      }
    },
    {
      name: 'productivity-os-v3',
      onRehydrateStorage: () => (state) => {
        const maxId = (arr: { id: number }[] | undefined) => (arr?.length ? Math.max(...arr.map(i => i.id)) : 0)
        nextTaskId = maxId(state?.tasks) + 1
        nextEventId = maxId(state?.events) + 1
        nextGoalId = maxId(state?.goals) + 1
        nextWorkoutId = maxId(state?.workouts) + 1
        nextBodyMetricId = maxId(state?.bodyMetricHistory) + 1
        nextRoboticsCourseId = maxId(state?.roboticsCourses) + 1
        nextRoboticsSkillId = maxId(state?.roboticsSkills) + 1
        nextRoboticsProjectId = maxId(state?.roboticsProjects) + 1
        nextVocabId = maxId(state?.vocabList) + 1
        nextReadingLogId = maxId(state?.readingLogs) + 1
        nextSpeakingLogId = maxId(state?.speakingLogs) + 1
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

    let daysLeft: number | null = null
    if (goal.deadline) {
      const [y, m, d] = goal.deadline.split('-').map(Number)
      const due = new Date(y, m - 1, d)
      due.setHours(0, 0, 0, 0)
      const today = new Date(now)
      today.setHours(0, 0, 0, 0)
      daysLeft = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    }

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

export const RANKS = [
  { name: 'Beginner', minXP: 0, color: 'text-gray-400', bg: 'bg-gray-400/20', border: 'border-gray-400/50' },
  { name: 'Consistent', minXP: 1000, color: 'text-amber-600', bg: 'bg-amber-600/20', border: 'border-amber-600/50' },
  { name: 'Focused', minXP: 2500, color: 'text-gray-300', bg: 'bg-gray-300/20', border: 'border-gray-300/50' },
  { name: 'Elite', minXP: 5000, color: 'text-yellow-400', bg: 'bg-yellow-400/20', border: 'border-yellow-400/50' },
  { name: 'Legendary', minXP: 10000, color: 'text-purple-500', bg: 'bg-purple-500/20', border: 'border-purple-500/50' }
]

export function calculateTotalXP(state: AppState): number {
  const fitnessXP = state.workouts.length * 50 + state.fitnessStreak * 20
  const focusXP = state.totalFocusHours * 100
  const englishXP = state.vocabularyWords * 2 + state.speakingMinutes * 5 + state.readingPages * 10
  const roboticsXP = state.roboticsHours * 50 +
    (state.roboticsCourses?.filter((c) => c.completed).length || 0) * 50 +
    (state.roboticsProjects?.filter((p) => p.status === 'completed').length || 0) * 100
  const tasksXP = state.tasks.filter((t) => t.completed).length * 10
  const goalsXP = state.goals.filter((g) => g.completed).length * 200
  const cgpaXP = state.currentCGPA > 8 ? 1000 : (state.currentCGPA > 7 ? 500 : 0)
  const attendanceXP = state.attendanceSubjects.reduce((sum, sub) => sum + sub.attended, 0) * 10
  const assignmentsXP = state.assignments.filter((a) => a.completed).length * 50
  return Math.round(fitnessXP + focusXP + englishXP + roboticsXP + tasksXP + goalsXP + cgpaXP + attendanceXP + assignmentsXP)
}

export function getCurrentRank(xp: number) {
  return [...RANKS].reverse().find((r) => xp >= r.minXP) || RANKS[0]
}

export function calculateFluencyScore(state: AppState): number {
  const vocabScore = Math.min((state.vocabularyWords / 1000) * 100, 100) * 0.4
  const speakingScore = Math.min((state.speakingMinutes / 600) * 100, 100) * 0.3
  const readingScore = Math.min((state.readingPages / 500) * 100, 100) * 0.3
  return Math.round(vocabScore + speakingScore + readingScore)
}
