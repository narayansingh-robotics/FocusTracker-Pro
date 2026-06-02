import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { useAppStore, getGreeting, getCompletionPercent } from '@renderer/stores/appStore'

const quickActions = [
  { label: 'Start Pomodoro', to: '/pomodoro', icon: '🍅', color: 'from-red-500/20 to-orange-500/20' },
  { label: 'View Calendar', to: '/calendar', icon: '📅', color: 'from-blue-500/20 to-cyan-500/20' },
  { label: 'Check Analytics', to: '/analytics', icon: '📊', color: 'from-purple-500/20 to-pink-500/20' },
  { label: 'Log Workout', to: '/fitness', icon: '💪', color: 'from-green-500/20 to-emerald-500/20' }
]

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
    streak,
    toggleTask,
    englishWords,
    englishSpeaking,
    englishReading
  } = useAppStore()
  const greeting = getGreeting()
  const completionPercent = getCompletionPercent(tasks)
  const completedTasks = tasks.filter((t) => t.completed).length
  const focusScore = Math.min(
    Math.round((focusHoursToday / dailyFocusGoal) * 100),
    100
  )

  const englishScore = Math.round(
    (englishWords / 100) * 40 +
    (englishSpeaking / 60) * 35 +
    (englishReading / 35) * 25
  )

  const productivityScore = Math.round(
    completionPercent * 0.4 +
    englishScore * 0.3 +
    focusScore * 0.3
  )
  let coachMessage = 'Keep building momentum today.'

  const coachTasks: string[] = []

  if (completionPercent < 100) {
    coachTasks.push('Complete remaining dashboard tasks')
  }

  if (focusScore < 100) {
    coachTasks.push(`Reach ${dailyFocusGoal}h focus goal`)
  }

  if (englishScore < 60) {
    coachTasks.push('Practice English for 30 minutes')
  }

  if (coachTasks.length === 0) {
    coachTasks.push('Maintain your momentum and consistency')
  }

  if (completionPercent < 50) {
    coachMessage = 'Focus on completing your pending tasks first.'
  } else if (focusScore < 50) {
    coachMessage = `Complete another focus session to reach your ${dailyFocusGoal}h goal.`
  } else if (englishScore < 60) {
    coachMessage = 'Spend 20 minutes improving your English skills.'
  } else if (streak > 0) {
    coachMessage = `Great job! Protect your ${streak}-day streak today.`
  }
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <PageHeader
          title={`${greeting}, ${userName}`}
          subtitle={mission || 'Set up your mission to get started.'}
        />

        <div className="mt-3 inline-flex items-center rounded-full border border-green-500/20 bg-green-500/10 px-4 py-2">
          <span className="text-sm font-semibold text-green-400">
            Productivity Score: {productivityScore} / 100
          </span>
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
            <p className="text-sm font-medium text-accent-blue">FocusTracker Pro v1.0</p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {streak > 0 ? (
                <>You're on a <span className="gradient-text">{streak}-day streak</span></>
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Focus Hours" value={focusHoursToday} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" delay={0.1} />
        <StatCard label="Completion" value={completionPercent} suffix="%" accent="from-accent-purple/20 to-accent-pink/20" delay={0.15} />
        <StatCard label="Streak" value={streak} suffix="days" accent="from-accent-orange/20 to-accent-pink/20" delay={0.2} />
        <StatCard label="Tasks Done" value={completedTasks} suffix={`/${tasks.length}`} accent="from-accent-green/20 to-accent-teal/20" delay={0.25} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">

        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Mission 9+ CGPA
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            8.1 → 9.0
          </h3>

          <p className="mt-1 text-sm text-white/60">
            Progress: 72%
          </p>

          <div className="mt-4 h-2 rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
              style={{ width: '72%' }}
            />
          </div>
        </GlassCard>

        <GlassCard hover>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Robotics & AI
          </p>

          <h3 className="mt-3 text-2xl font-bold text-white">
            3 / 10h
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
            {englishWords} words • {englishSpeaking} min • {englishReading} pages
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
              58 Days
            </h2>
            <p className="mt-1 text-white/60">
              Until Semester 3 Begins
            </p>
          </div>

          <div className="text-5xl">
            🎓
          </div>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple"
            style={{ width: '73%' }}
          />
        </div>
      </GlassCard>

      <GlassCard hover>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-purple/20 text-2xl">
            🤖
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white">
              AI Coach
            </h3>

            <p className="mt-2 text-white/70">
              {coachMessage}
            </p>

            <p className="mt-2 text-sm text-white/50">
              Today's priority:
            </p>

            <ul className="mt-2 space-y-1 text-sm text-white/70">
              {coachTasks.map((task) => (
                <li key={task}>• {task}</li>
              ))}
            </ul>

            <div className="mt-4 rounded-xl bg-accent-blue/10 p-3">
              <p className="text-sm text-accent-blue">
                Productivity Score: {productivityScore}/100
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-6 lg:grid-cols-5">
        <GlassCard className="lg:col-span-3" hover>
          <h3 className="mb-4 text-lg font-semibold text-white">Today's Tasks</h3>
          {tasks.length === 0 ? (
            <EmptyState
              icon="✓"
              title="No tasks yet"
              description="Add your first task from the dashboard or complete onboarding."
            />
          ) : (
            <div className="space-y-2">
              {tasks.map((task, i) => (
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

        <GlassCard className="lg:col-span-2" hover>
          <h3 className="mb-4 text-lg font-semibold text-white">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action, i) => (
              <Link key={action.to} to={action.to}>
                <motion.div
                  className={`flex flex-col items-center gap-2 rounded-xl bg-gradient-to-br ${action.color} p-4 text-center transition-transform hover:scale-[1.02]`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="text-2xl">{action.icon}</span>
                  <span className="text-xs font-medium text-white/80">{action.label}</span>
                </motion.div>
              </Link>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
