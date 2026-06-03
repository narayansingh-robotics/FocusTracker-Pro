import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import {
  EMPTY_WEEKLY_CHART,
  EMPTY_MONTHLY_CHART,
  EMPTY_YEARLY_CHART
} from '@renderer/stores/appStore'
import { useAppStore, calculateCGPA } from '@renderer/stores/appStore'
import { usePomodoroStore } from '@renderer/stores/pomodoroStore'

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly'

const tabs: { id: Period; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' }
]

const tooltipStyle = {
  backgroundColor: 'rgba(28, 28, 30, 0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  backdropFilter: 'blur(20px)'
}

export function AnalyticsPage(): JSX.Element {
  const [period, setPeriod] = useState<Period>('daily')
  const focusHoursToday = useAppStore((state) => state.focusHoursToday)
  const dailyFocusGoal = useAppStore((state) => state.dailyFocusGoal)
  const tasks = useAppStore((state) => state.tasks)
  const vocabularyWords = useAppStore((state) => state.vocabularyWords)
  const speakingMinutes = useAppStore((state) => state.speakingMinutes)
  const readingPages = useAppStore((state) => state.readingPages)
  const roboticsHours = useAppStore((state) => state.roboticsHours)
  const roboticsGoalHours = useAppStore((state) => state.roboticsGoalHours)
  const subjects = useAppStore((state) => state.subjects)
  const cgpaGoal = useAppStore((state) => state.cgpaGoal)
  const currentStreak = useAppStore((state) => state.currentStreak)
  const enteredCGPA = useAppStore((state) => state.currentCGPA)
  const achievementCount = useAppStore((state) => state.achievements.filter((achievement) => achievement.unlocked).length)

  const activeCGPA = enteredCGPA > 0 ? enteredCGPA : calculateCGPA(subjects)
  const totalPomodoros = usePomodoroStore(
    (state) => state.sessions.filter((s) => s.type === 'focus').length
  )

  const completedTasks = tasks.filter((t) => t.completed).length

  const taskScore = tasks.length > 0
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const completionPercent = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0

  const focusScore = dailyFocusGoal > 0 ? Math.min((focusHoursToday / dailyFocusGoal) * 100, 100) : 0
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

  const dailyChartData = [
    {
      time: 'Today',
      focus: focusHoursToday,
      tasks: completedTasks
    }
  ]

  const focusQuality = Math.round((focusScore + taskScore + englishScore) / 3)
  const performanceChartData = [
    { label: 'Focus', value: focusScore },
    { label: 'Tasks', value: taskScore },
    { label: 'English', value: englishScore },
    { label: 'Robotics', value: roboticsScore },
    { label: 'CGPA', value: cgpaScore }
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Analytics" subtitle="Deep insights into your productivity patterns." />

      <p className="text-sm text-white/60">Current streak: {currentStreak} days</p>

      <div className="glass inline-flex gap-1 rounded-xl p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setPeriod(tab.id)}
            className={`relative rounded-lg px-5 py-2 text-sm font-medium transition-colors ${period === tab.id ? 'text-white' : 'text-white/40 hover:text-white/70'
              }`}
          >
            {period === tab.id && (
              <motion.div
                layoutId="analytics-tab"
                className="absolute inset-0 rounded-lg bg-white/10"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Focus Score" value={Math.round(focusScore)} suffix="%" accent="from-accent-blue/20 to-accent-teal/20" />
        <StatCard label="Task Score" value={taskScore} suffix="%" accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
        <StatCard label="English Score" value={englishScore} suffix="%" accent="from-accent-purple/20 to-accent-pink/20" delay={0.2} />
        <StatCard label="Robotics Score" value={roboticsScore} suffix="%" accent="from-accent-orange/20 to-accent-pink/20" delay={0.3} />
        <StatCard label="Mission Probability" value={missionProbability} suffix="%" accent="from-accent-cyan/20 to-accent-blue/20" delay={0.4} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={period}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {period === 'daily' && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <StatCard label="Focus Hours" value={focusHoursToday} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" />
                <StatCard label="Tasks Done" value={completedTasks} accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
                <StatCard label="Pomodoros" value={totalPomodoros} accent="from-accent-purple/20 to-accent-pink/20" delay={0.2} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Focus by Hour</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={dailyChartData}>
                    <defs>
                      <linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0A84FF" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#0A84FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="focus" stroke="#0A84FF" fill="url(#dailyGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'weekly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard
                  label="Total Focus"
                  value={focusHoursToday}
                  suffix="h"
                  accent="from-accent-blue/20 to-accent-purple/20" />
                <StatCard
                  label="Avg Completion"
                  value={completionPercent}
                  suffix="%"
                  accent="from-accent-green/20 to-accent-teal/20"
                  delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Weekly Focus Hours</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={EMPTY_WEEKLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="focus" fill="#BF5AF2" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'monthly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Total Hours" value={0} suffix="h" accent="from-accent-blue/20 to-accent-teal/20" />
                <StatCard label="Best Week" value={0} suffix="h" accent="from-accent-orange/20 to-accent-pink/20" delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Monthly by Week</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={EMPTY_MONTHLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="week" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="hours" stroke="#30D158" strokeWidth={2} dot={{ fill: '#30D158', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}

          {period === 'yearly' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <StatCard label="Total Hours" value={0} suffix="h" accent="from-accent-purple/20 to-accent-blue/20" />
                <StatCard label="Avg Streak" value={0} suffix="days" accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
              </div>
              <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Yearly Overview</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={EMPTY_YEARLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="hours" fill="#0A84FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Performance Summary</h3>
          <p className="text-sm text-white/60">Your productivity blend across focus, tasks, learning, and fitness signals.</p>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Achievement unlocks</span>
              <span className="text-sm font-semibold text-white">{achievementCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Active streak</span>
              <span className="text-sm font-semibold text-white">{currentStreak} days</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Focus quality</span>
              <span className="text-sm font-semibold text-white">{focusQuality}%</span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-2">
          <h3 className="mb-4 text-lg font-semibold text-white">Momentum radar</h3>
          <div className="grid gap-3 sm:grid-cols-5">
            {performanceChartData.map((point) => (
              <div key={point.label} className="rounded-3xl bg-white/5 p-4 text-center">
                <p className="text-sm text-white/60">{point.label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{point.value}%</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
