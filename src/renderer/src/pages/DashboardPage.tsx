import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { StatCard } from '@renderer/components/ui/StatCard'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { useAppStore, getGreeting, calculateCGPA, calculateGoalScore, getCompletionPercent, getMissionLegendDistance, type Task } from '@renderer/stores/appStore'
import { usePomodoroStore } from '@renderer/stores/pomodoroStore'
import { getTopRecommendation, getStrongestArea, getWeakestArea, getMissionPrediction, getProductivityCommentary } from '@renderer/lib/aiCoach'

const priorityColors = {
  high: 'bg-accent-pink/20 text-accent-pink',
  medium: 'bg-accent-orange/20 text-accent-orange',
  low: 'bg-white/10 text-white/50'
}

export function DashboardPage(): JSX.Element {
  const {
    userName,
    mission,
    tasks,
    focusHoursToday,
    dailyFocusGoal,
    currentStreak,
    toggleTask,
    vocabularyWords,
    speakingMinutes,
    readingPages,
    subjects,
    cgpaGoal,
    roboticsHours,
    roboticsGoalHours,
    achievements,
    currentCGPA,
    events,
    goals,
    addTask
  } = useAppStore()
  const totalPomodoros = usePomodoroStore((state) => state.sessions.filter((s) => s.type === 'focus').length)
  const pomodoroStart = usePomodoroStore((s) => s.start)
  const greeting = getGreeting()
  const completionPercent = getCompletionPercent(tasks)
  const todayKey = new Date().toISOString().slice(0, 10)
  const todaysPendingTasks = tasks.filter((task) => !task.completed && task.dueDate === todayKey)
  const activeGoals = goals.filter((goal) => !goal.completed)
  const overdueGoalsCount = activeGoals.filter((goal) => {
    const deadline = new Date(goal.deadline)
    return !Number.isNaN(deadline.getTime()) && deadline.getTime() < Date.now()
  }).length
  const atRiskGoalsCount = activeGoals.filter((goal) => {
    const deadline = new Date(goal.deadline)
    if (Number.isNaN(deadline.getTime())) return false
    const daysLeft = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysLeft > 0 && daysLeft <= 3
  }).length
  const upcomingEvents = events
    .slice()
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 3)
  const topGoals = activeGoals
    .slice()
    .sort((a, b) => b.progress / Math.max(a.target, 1) - a.progress / Math.max(b.target, 1))
    .slice(0, 3)
  const completedTasks = tasks.filter((t) => t.completed).length
  const activeCGPA = currentCGPA > 0 ? currentCGPA : calculateCGPA(subjects)

  const taskCategories = ['Study', 'English', 'Robotics', 'Fitness', 'Personal'] as const
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskCategory, setNewTaskCategory] = useState<(typeof taskCategories)[number]>('Study')
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium')
  const [newTaskDueDate, setNewTaskDueDate] = useState(todayKey)
  const [newTaskGoalId, setNewTaskGoalId] = useState<number | undefined>(undefined)

  const handleAddTask = (): void => {
    if (!newTaskTitle.trim()) return

    addTask(newTaskTitle.trim(), newTaskCategory, newTaskPriority, newTaskDueDate, newTaskGoalId)
    setNewTaskTitle('')
  }

  const cgpaProgress =
    cgpaGoal > 0
      ? Math.min((activeCGPA / cgpaGoal) * 100, 100)
      : 0
  const focusScore = dailyFocusGoal > 0
    ? Math.min((focusHoursToday / dailyFocusGoal) * 100, 100)
    : 0
  const taskScore = tasks.length > 0
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const wordsScore = Math.min(vocabularyWords, 100)
  const speakingScore = Math.min((speakingMinutes / 60) * 100, 100)
  const readingScore = Math.min((readingPages / 30) * 100, 100)

  const englishScore = Math.round(
    (wordsScore + speakingScore + readingScore) / 3
  )

  const roboticsScore = roboticsGoalHours > 0
    ? Math.round(Math.min((roboticsHours / roboticsGoalHours) * 100, 100))
    : 0

  const cgpaScore = cgpaGoal > 0
    ? Math.round((activeCGPA / cgpaGoal) * 100)
    : 0

  const missionProbability = Math.round(
    cgpaScore * 0.6 +
    focusScore * 0.2 +
    taskScore * 0.1 +
    englishScore * 0.1
  )

  const productivityScore = Math.round(
    focusScore * 0.25 +
    taskScore * 0.25 +
    englishScore * 0.2 +
    roboticsScore * 0.15 +
    cgpaScore * 0.15
  )

  const weeklyTrendLabel =
    currentStreak >= 7
      ? 'Peak streak momentum'
      : focusScore >= 90
        ? 'Strong weekly consistency'
        : taskScore >= 80
          ? 'Task completion is improving'
          : 'Keep building momentum this week'

  const motivationLines = [
    getMissionLegendDistance(productivityScore),
    focusScore < 100
      ? 'Complete one Pomodoro session to improve your score'
      : completedTasks < tasks.length
        ? 'Finish a task to keep your score moving'
        : 'Great consistency this week',
    currentStreak >= 5
      ? `Strong streak: ${currentStreak} days in a row`
      : 'Maintain your streak to lock in momentum'
  ]

  const unlockedAchievements = useMemo(
    () => achievements.filter((achievement) => achievement.unlocked),
    [achievements]
  )
  const lockedAchievements = useMemo(
    () => achievements.filter((achievement) => !achievement.unlocked),
    [achievements]
  )

  const latestAchievement = unlockedAchievements[unlockedAchievements.length - 1]
  const nextAchievement = lockedAchievements.slice().sort((a, b) => b.progress - a.progress)[0]
  const achievementsCompletionPercent = achievements.length > 0
    ? Math.round((unlockedAchievements.length / achievements.length) * 100)
    : 0

  const missionStatus =
    missionProbability < 40
      ? 'Danger Zone'
      : missionProbability < 60
        ? 'Recovering'
        : missionProbability < 80
          ? 'Strong Progress'
          : 'Mission 9+ Locked In'

  const aiCoachSignals = useMemo(() => ({
    productivityScore,
    missionProbability,
    focusScore,
    taskScore,
    englishScore,
    roboticsScore,
    cgpaScore,
    goalScore: calculateGoalScore(goals),
    currentStreak,
    totalTasks: tasks.length,
    completedTasks,
    totalGoals: goals.length,
    completedGoals: goals.filter((goal) => goal.completed).length,
    overdueGoals: overdueGoalsCount,
    atRiskGoals: atRiskGoalsCount,
    totalPomodoros,
    focusHoursToday,
    dailyFocusGoal,
    activeCGPA
  }), [
    productivityScore,
    missionProbability,
    focusScore,
    taskScore,
    englishScore,
    roboticsScore,
    cgpaScore,
    goals,
    currentStreak,
    tasks,
    completedTasks,
    overdueGoalsCount,
    atRiskGoalsCount,
    totalPomodoros,
    focusHoursToday,
    dailyFocusGoal,
    activeCGPA
  ])

  const aiCoachData = useMemo(
    () => {
      const top = getTopRecommendation(aiCoachSignals)
      const strong = getStrongestArea(aiCoachSignals)
      const weak = getWeakestArea(aiCoachSignals)
      const pred = getMissionPrediction(aiCoachSignals)
      const comm = getProductivityCommentary(aiCoachSignals)
      return {
        insights: [
          top,
          { title: 'Strongest Area', message: strong, priority: 'low' as const },
          { title: 'Area to Improve', message: weak, priority: 'medium' as const },
          { title: 'Productivity Status', message: comm, priority: 'low' as const }
        ],
        missionRecommendation: { title: 'Mission Prediction', message: pred }
      }
    },
    [aiCoachSignals]
  )

  let rank = 'Bronze'

  if (productivityScore >= 95) {
    rank = 'Mission Legend'
  } else if (productivityScore >= 80) {
    rank = 'Platinum'
  } else if (productivityScore >= 60) {
    rank = 'Gold'
  } else if (productivityScore >= 40) {
    rank = 'Silver'
  }

  const navigate = useNavigate()

  const handleAddGoalQuick = (): void => navigate('/goals')
  const handleAddEventQuick = (): void => navigate('/calendar')
  const handleStartFocusQuick = (): void => {
    pomodoroStart()
    navigate('/pomodoro')
  }

  type DeadlineItem = { type: 'task' | 'goal'; id: number; title: string; date: string }
  const deadlinesRaw = [
    ...tasks.filter((t) => t.dueDate).map((t) => ({ type: 'task' as const, id: t.id, title: t.title, date: t.dueDate })),
    ...goals.filter((g) => g.deadline).map((g) => ({ type: 'goal' as const, id: g.id, title: g.title, date: g.deadline }))
  ]
  const deadlines = deadlinesRaw.filter((d): d is DeadlineItem => Boolean(d.date)).sort((a, b) => a.date.localeCompare(b.date))

  const upcomingDeadlines = deadlines.slice(0, 5)

  const todayTasks = tasks.filter((task) => !task.completed && task.dueDate === todayKey)
  const overdueTasks = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < todayKey)
  const upcomingTasks = tasks
    .filter((task) => !task.completed && task.dueDate && task.dueDate > todayKey)
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
    .slice(0, 5)
  const todayEvents = events.filter((event) => event.date === todayKey)
  const getGoalTitle = (goalId?: number) => goals.find((goal) => goal.id === goalId)?.title

  const daysLeft = (dateStr: string): number => {
    const d = new Date(dateStr)
    const now = new Date()
    return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  }

  const insights: string[] = []
  // simple heuristics
  activeGoals.forEach((g) => {
    const remaining = Math.max(0, g.target - g.progress)
    const dl = daysLeft(g.deadline)
    const needPerDay = remaining / Math.max(dl, 1)
    if (dl <= 3 && remaining > 0) insights.push(`${g.title} is close to deadline — ${remaining} units left`)
    if (needPerDay > 1) insights.push(`${g.title} is behind schedule — needs ${needPerDay.toFixed(1)} per day`)
  })
  if (roboticsScore > 70) insights.push('Robotics progress improving')
  if (englishScore >= 100) insights.push('English target achieved')
  if (insights.length === 0) insights.push('All systems steady — keep up the momentum')

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <PageHeader
          title={`${greeting}, ${userName}`}
          subtitle={mission || 'Set up your mission to get started.'}
        />

        <div className="space-y-6">
          <GlassCard hover className="relative overflow-hidden rounded-[32px] border border-white/10 bg-white/10">
            <div className="absolute -right-32 top-6 h-56 w-56 rounded-full bg-accent-blue/10 blur-3xl" />
            <div className="absolute -left-24 -bottom-16 h-72 w-72 rounded-full bg-accent-purple/10 blur-3xl" />
            <div className="grid gap-6 xl:grid-cols-[1.55fr_0.95fr]">
              <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.35em] text-white/50">Productivity Command Center</p>
                    <h1 className="mt-3 text-5xl font-semibold text-white">{productivityScore}</h1>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">Your productivity score combines focus, completed tasks, English progress, robotics growth, and CGPA momentum into one premium snapshot.</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-right">
                    <p className="text-xs uppercase tracking-[0.35em] text-white/50">Rank</p>
                    <p className="mt-3 text-2xl font-semibold text-white">{rank}</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Weekly Trend</p>
                    <p className="mt-3 text-lg font-semibold text-white">{weeklyTrendLabel}</p>
                  </div>
                  <div className="rounded-3xl bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Mission Probability</p>
                    <p className="mt-3 text-lg font-semibold text-white">{missionProbability}%</p>
                    <p className="mt-2 text-xs text-white/50">{missionStatus}</p>
                  </div>
                  <div className="rounded-3xl bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">Harnessed Focus</p>
                    <p className="mt-3 text-lg font-semibold text-white">{focusHoursToday}h</p>
                    <p className="mt-2 text-xs text-white/50">{focusScore}% of daily goal</p>
                  </div>
                </div>

                <div className="rounded-[28px] bg-white/5 p-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-white/50">Progress Bar</p>
                      <p className="mt-2 text-sm text-white/70">Your current productivity score against Mission Legend.</p>
                    </div>
                    <p className="text-xl font-semibold text-white">{productivityScore}%</p>
                  </div>
                  <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${productivityScore}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <ProgressRing
                  value={productivityScore}
                  label={`${productivityScore}%`}
                  sublabel="Overall"
                  size={180}
                />
              </div>
            </div>
          </GlassCard>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Focus Hours" value={focusHoursToday} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" delay={0.05} />
            <StatCard label="Tasks Done" value={completedTasks} suffix={`/${tasks.length}`} accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
            <StatCard label="Current CGPA" value={activeCGPA.toFixed(2)} accent="from-accent-purple/20 to-accent-pink/20" delay={0.15} />
            <StatCard label="English Progress" value={englishScore} suffix="%" accent="from-accent-amber/20 to-accent-yellow/20" delay={0.2} />
            <StatCard label="Robotics Progress" value={roboticsScore} suffix="%" accent="from-accent-orange/20 to-accent-pink/20" delay={0.25} />
          </div>

          <GlassCard hover className="rounded-[32px] border border-white/10 bg-white/10">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.45fr]">
              <div className="rounded-3xl bg-white/5 p-6">
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">Smart Motivation</p>
                <h2 className="mt-4 text-2xl font-semibold text-white">Stay just ahead of your next milestone</h2>
                <p className="mt-3 text-sm leading-6 text-white/60">Actionable motivation based on your current streak, score, and focus rhythm.</p>
              </div>
              <div className="grid gap-4">
                {motivationLines.map((line, index) => (
                  <div key={index} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-sm font-medium text-white">{line}</p>
                  </div>
                ))}
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <GlassCard hover>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/50">Achievement Snapshot</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">Latest Unlock</h3>
                </div>
                <div className="rounded-3xl bg-white/10 px-3 py-2 text-sm text-white/70">{achievementsCompletionPercent}%</div>
              </div>

              {latestAchievement ? (
                <div>
                  <p className="text-5xl">{latestAchievement.icon}</p>
                  <p className="mt-4 text-lg font-semibold text-white">{latestAchievement.title}</p>
                  <p className="mt-2 text-sm text-white/60">{latestAchievement.description}</p>
                </div>
              ) : (
                <p className="text-sm text-white/60">No achievements unlocked yet. Start with your first focus session.</p>
              )}

              <div className="mt-5 rounded-3xl bg-white/5 p-4">
                <p className="text-xs uppercase tracking-wider text-white/50">Next Milestone</p>
                <p className="mt-2 font-semibold text-white">{nextAchievement?.title ?? 'All achievements unlocked'}</p>
                <p className="mt-2 text-sm text-white/60">{nextAchievement?.description ?? 'You are at full completion.'}</p>
                {nextAchievement && (
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${nextAchievement.progress}%` }} />
                  </div>
                )}
              </div>
            </div>
          </GlassCard>

          {achievements.slice(0, 2).map((achievement) => (
            <GlassCard key={achievement.id} hover>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-white/50">{achievement.unlocked ? 'Unlocked' : 'Progress'}</p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{achievement.title}</h3>
                </div>
                <div className={`h-10 w-10 rounded-full ${achievement.unlocked ? 'bg-accent-green/20 text-accent-green' : 'bg-white/10 text-white/50'} flex items-center justify-center`}>{achievement.icon}</div>
              </div>
              <p className="mt-3 text-sm text-white/60">{achievement.description}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${achievement.progress}%` }} />
              </div>
            </GlassCard>
          ))}
        </div>

      </div>

      <motion.div
        className="glass relative overflow-hidden p-8"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-blue/10 blur-3xl" />
        <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-accent-purple/10 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-accent-blue">Productivity OS V5.0</p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {currentStreak > 0 ? (
                <>You're on a <span className="gradient-text">{currentStreak}-day streak</span></>
              ) : (
                <>Start your first <span className="gradient-text">focus session</span></>
              )}
            </h2>
            <p className="mt-2 max-w-lg text-sm text-white/50">
              {completedTasks} of {tasks.length} tasks completed · {focusHoursToday}h of {dailyFocusGoal}h focus goal
            </p>
          </div>
          <ProgressRing
            value={completionPercent}
            label={`${completionPercent}%`}
            sublabel="Complete"
            size={100}
          />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <GlassCard hover>
          <h3 className="mb-3 text-lg font-semibold text-white">Upcoming Deadlines</h3>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-white/50">No upcoming deadlines.</p>
          ) : (
            <div className="space-y-2">
              {upcomingDeadlines.map((d) => (
                <div key={`${d.type}-${d.id}`} className={`rounded-2xl p-3 ${d.date < new Date().toISOString().slice(0, 10) ? 'bg-red-900/20 border border-red-400/10' : 'bg-white/5'}`}>
                  <p className="text-sm font-semibold text-white">{d.title}</p>
                  <p className="text-xs text-white/50">{d.type === 'task' ? 'Task due' : 'Goal deadline'} • {d.date} {d.date < new Date().toISOString().slice(0, 10) && <span className="text-xs text-red-300">(Overdue)</span>}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard hover>
          <h3 className="mb-3 text-lg font-semibold text-white">Active Goals</h3>
          {topGoals.length === 0 ? (
            <p className="text-sm text-white/50">No active goals.</p>
          ) : (
            <div className="space-y-2">
              {topGoals.map((goal) => (
                <div key={goal.id} className="rounded-2xl bg-white/5 p-3">
                  <p className="text-sm font-semibold text-white">{goal.title}</p>
                  <p className="text-xs text-white/50">{Math.round((goal.progress / Math.max(goal.target, 1)) * 100)}% • {daysLeft(goal.deadline)} days left</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard hover>
          <h3 className="mb-3 text-lg font-semibold text-white">Planning Center</h3>
          <p className="text-sm text-white/50">A unified view of today, overdue, and upcoming priorities.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Today</p>
              <p className="mt-2 text-2xl font-semibold text-white">{todayTasks.length}</p>
              <p className="mt-1 text-xs text-white/50">Due today</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Overdue</p>
              <p className="mt-2 text-2xl font-semibold text-white">{overdueTasks.length}</p>
              <p className="mt-1 text-xs text-white/50">Tasks behind schedule</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Upcoming</p>
              <p className="mt-2 text-2xl font-semibold text-white">{upcomingTasks.length}</p>
              <p className="mt-1 text-xs text-white/50">Next 5 tasks</p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {todayEvents.length > 0 && (
              <div className="rounded-3xl bg-white/5 p-3">
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">Today's events</p>
                <div className="mt-3 space-y-2">
                  {todayEvents.map((event) => (
                    <div key={event.id} className="rounded-2xl border border-white/10 bg-black/10 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{event.title}</p>
                          <p className="text-xs text-white/50">{event.time}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {event.taskId && <span className="rounded-full bg-accent-blue/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-blue">Task link</span>}
                          {event.goalId && <span className="rounded-full bg-accent-pink/10 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-accent-pink">Goal link</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-3xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Tasks due today</p>
              {todayTasks.length === 0 ? (
                <p className="mt-3 text-sm text-white/50">No tasks scheduled for today.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {todayTasks.map((task) => (
                    <div key={task.id} className="rounded-2xl border border-white/10 bg-black/10 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{task.title}</p>
                        <span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.2em] ${priorityColors[task.priority]}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/50">{task.category}{task.goalId ? ` • Goal: ${getGoalTitle(task.goalId)}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Upcoming tasks</p>
              {upcomingTasks.length === 0 ? (
                <p className="mt-3 text-sm text-white/50">No upcoming tasks set.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="rounded-2xl border border-white/10 bg-black/10 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-white">{task.title}</p>
                        <span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.2em] ${priorityColors[task.priority]}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-white/50">Due {task.dueDate} {task.goalId ? `• Goal: ${getGoalTitle(task.goalId)}` : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="mt-4">
        <GlassCard hover>
          <h3 className="mb-3 text-lg font-semibold text-white">Productivity Insights</h3>
          <div className="space-y-2 text-sm text-white/60">
            {insights.map((ins, i) => (
              <div key={i} className="rounded-2xl bg-white/5 p-3">{ins}</div>
            ))}
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Focus Hours" value={focusHoursToday} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" delay={0.1} />
        <StatCard label="Completion" value={completionPercent} suffix="%" accent="from-accent-purple/20 to-accent-pink/20" delay={0.15} />
        <StatCard label="Streak" value={currentStreak} suffix="days" accent="from-accent-orange/20 to-accent-pink/20" delay={0.2} />
        <StatCard label="Tasks Done" value={completedTasks} suffix={`/${tasks.length}`} accent="from-accent-green/20 to-accent-teal/20" delay={0.25} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Mission 9+ CGPA
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            {currentCGPA.toFixed(2)} → {cgpaGoal.toFixed(1)}
          </h3>

          <p className="mt-1 text-sm text-white/60">
            Progress: {cgpaProgress.toFixed(0)}%
          </p>

          <div className="mt-4 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
              style={{ width: `${cgpaProgress}%` }}
            />
          </div>
        </GlassCard>

        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Robotics & AI
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            {roboticsHours} / {roboticsGoalHours}h
          </h3>

          <p className="mt-1 text-sm text-white/60">
            Weekly Learning Goal
          </p>
        </GlassCard>

        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            English Fluency
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            {englishScore}%
          </h3>

          <p className="mt-1 text-sm text-white/60">
            {vocabularyWords} words • {speakingMinutes} min • {readingPages} pages
          </p>

          <div className="mt-4 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
              style={{ width: `${Math.min(englishScore, 100)}%` }}
            />
          </div>
        </GlassCard>
        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Fitness
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            5 Days
          </h3>

          <p className="mt-1 text-sm text-white/60">
            Workout Streak
          </p>
        </GlassCard>

      </div>

      <GlassCard hover>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/50">Mission 9+ CGPA</p>
            <h2 className="mt-2 text-3xl font-bold text-white">
              {currentCGPA.toFixed(2)} / {cgpaGoal.toFixed(1)}
            </h2>
            <p className="mt-1 text-white/60">
              Progress: {cgpaProgress.toFixed(0)}%
            </p>
          </div>

          <div className="text-5xl">
            🎓
          </div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple"
            style={{ width: `${cgpaProgress}%` }}
          />
        </div>
      </GlassCard>

      <GlassCard hover>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-purple/20 text-2xl">
            🤖
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">AI Coach</h3>
            <p className="mt-2 text-white/70">Personalized recommendations based on your productivity, goals, and momentum.</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {aiCoachData.insights.map((insight) => (
                <div key={insight.title} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs uppercase tracking-[0.35em] text-white/50">{insight.priority}</p>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${insight.priority === 'high' ? 'bg-accent-pink/15 text-accent-pink' : insight.priority === 'medium' ? 'bg-accent-orange/15 text-accent-orange' : 'bg-white/10 text-white/50'}`}>
                      {insight.priority.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="mt-3 text-sm font-semibold text-white">{insight.title}</h4>
                  <p className="mt-2 text-sm text-white/60">{insight.message}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Mission Recommendation</p>
              <p className="mt-3 text-sm font-semibold text-white">{aiCoachData.missionRecommendation.title}</p>
              <p className="mt-2 text-sm text-white/60">{aiCoachData.missionRecommendation.message}</p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-5">
        <GlassCard className="lg:col-span-2" hover>
          <h3 className="mb-4 text-lg font-semibold text-white">Today's Tasks</h3>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task name"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-accent-blue focus:outline-none"
            />
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value as (typeof taskCategories)[number])}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
            >
              {taskCategories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select
              value={newTaskGoalId ?? ''}
              onChange={(e) => setNewTaskGoalId(e.target.value ? Number(e.target.value) : undefined)}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
            >
              <option value="">No goal</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as Task['priority'])}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAddTask}
            className="mb-4 rounded-2xl bg-accent-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-blue/90"
          >
            Add Task
          </button>

          {todaysPendingTasks.length === 0 ? (
            <EmptyState
              icon="✓"
              title="No tasks due today"
              description="Tasks help you make progress toward Goals. Link tasks to a Goal to automatically advance it when completed. Use the form above to add one."
            />
          ) : (
            <div className="space-y-2">
              {todaysPendingTasks.map((task, i) => (
                <motion.div
                  key={task.id}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-glass-border bg-white/[0.03] px-4 py-3"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  onClick={() => toggleTask(task.id)}
                >
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${task.completed ? 'border-accent-green bg-accent-green/20' : 'border-white/20'}`}>
                    {task.completed && (
                      <svg className="h-3 w-3 text-accent-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${task.completed ? 'text-white/40 line-through' : 'text-white'}`}>{task.title}</p>
                    <p className="text-xs text-white/30">{task.category}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${priorityColors[task.priority]}`}>
                    {task.priority}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-1" hover>
          <h3 className="mb-4 text-lg font-semibold text-white">Planner Summary</h3>
          <div className="space-y-4">
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-widest text-white/50">Upcoming Events</p>
              <p className="mt-2 text-3xl font-bold text-white">{upcomingEvents.length}</p>
              <div className="mt-3 space-y-2">
                {upcomingEvents.length === 0 ? (
                  <p className="text-sm text-white/50">No events scheduled.</p>
                ) : (
                  upcomingEvents.map((event) => (
                    <div key={event.id} className="rounded-2xl bg-white/5 p-3">
                      <p className="text-sm font-semibold text-white">{event.title}</p>
                      <p className="text-xs text-white/50">{event.date} • {event.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-widest text-white/50">Active Goals</p>
              <p className="mt-2 text-3xl font-bold text-white">{activeGoals.length}</p>
              <div className="mt-3 space-y-2">
                {topGoals.length === 0 ? (
                  <p className="text-sm text-white/50">No active goals yet.</p>
                ) : (
                  topGoals.map((goal) => (
                    <div key={goal.id} className="rounded-2xl bg-white/5 p-3">
                      <p className="text-sm font-semibold text-white">{goal.title}</p>
                      <p className="text-xs text-white/50">{Math.round((goal.progress / Math.max(goal.target, 1)) * 100)}% complete</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2" hover>
          <h3 className="mb-4 text-lg font-semibold text-white">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={handleAddGoalQuick} className="rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-4 text-left">
              <div className="text-2xl">✔</div>
              <div className="text-xs font-medium text-white/80 mt-2">Add Goal</div>
            </button>
            <button onClick={() => (document.querySelector('input[placeholder="Task name"]') as HTMLInputElement | null)?.focus?.()} className="rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-4 text-left">
              <div className="text-2xl">＋</div>
              <div className="text-xs font-medium text-white/80 mt-2">Add Task</div>
            </button>
            <button onClick={handleAddEventQuick} className="rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-4 text-left">
              <div className="text-2xl">📅</div>
              <div className="text-xs font-medium text-white/80 mt-2">Add Event</div>
            </button>
            <button onClick={handleStartFocusQuick} className="rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 p-4 text-left">
              <div className="text-2xl">🍅</div>
              <div className="text-xs font-medium text-white/80 mt-2">Start Focus</div>
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
