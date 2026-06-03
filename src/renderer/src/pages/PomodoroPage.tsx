import { motion } from 'framer-motion'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { usePomodoroStore, formatTimer } from '@renderer/stores/pomodoroStore'
import { useAppStore } from '@renderer/stores/appStore'
import { useState } from 'react'

export function PomodoroPage(): JSX.Element {
  const { dailyFocusGoal } = useAppStore()
  const {
    mode,
    secondsLeft,
    isRunning,
    sessions,
    totalFocusToday,
    focusDuration,
    breakDuration,
    setDurations,
    start,
    pause,
    reset,
    switchMode
  } = usePomodoroStore()
  const [focusInput, setFocusInput] = useState(focusDuration)
  const [breakInput, setBreakInput] = useState(breakDuration)
  const dailyGoalMinutes = dailyFocusGoal * 60
  const progress = mode === 'focus'
    ? ((focusDuration * 60 - secondsLeft) / (focusDuration * 60)) * 100
    : ((breakDuration * 60 - secondsLeft) / (breakDuration * 60)) * 100

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Pomodoro Center" subtitle="25-minute focus sessions with 5-minute breaks." />

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2 flex flex-col items-center py-10">
          <div className="mb-6 flex gap-2">
            {(['focus', 'break'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${mode === m
                  ? m === 'focus'
                    ? 'bg-accent-blue/20 text-accent-blue ring-1 ring-accent-blue/30'
                    : 'bg-accent-green/20 text-accent-green ring-1 ring-accent-green/30'
                  : 'text-white/40 hover:text-white/70'
                  }`}
              >
                {m === 'focus'
                  ? `🍅 Focus (${focusDuration}m)`
                  : `☕ Break (${breakDuration}m)`
                }
              </button>
            ))}
          </div>

          <motion.div
            className="relative"
            animate={isRunning ? { scale: [1, 1.02, 1] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <ProgressRing
              value={progress}
              label={formatTimer(secondsLeft)}
              sublabel={mode === 'focus' ? 'Focus' : 'Break'}
              size={200}
              strokeWidth={10}
            />
          </motion.div>

          <div className="mt-8 flex gap-3">
            {!isRunning ? (
              <button type="button" className="btn-primary px-8" onClick={start}>
                {secondsLeft === (
                  mode === 'focus'
                    ? focusDuration * 60
                    : breakDuration * 60
                ) ? 'Start' : 'Resume'}
              </button>
            ) : (
              <button type="button" className="btn-ghost px-8" onClick={pause}>Pause</button>
            )}
            <button type="button" className="btn-ghost" onClick={reset}>Reset</button>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <StatCard label="Focus Today" value={totalFocusToday} suffix="min" trend={`Goal: ${dailyGoalMinutes}m`} accent="from-accent-blue/20 to-accent-purple/20" />
          <StatCard label="Sessions" value={sessions.length} suffix="today" accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
          <GlassCard>
            <h3 className="mb-3 text-sm font-semibold text-white/70">How it works</h3>
            <div className="space-y-2 text-xs text-white/40">
              <p>🍅 25 min focused work</p>
              <p>☕ 5 min short break</p>
              <p>🔄 Repeat for deep focus</p>
            </div>
          </GlassCard>
        </div>
      </div>
      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">
          Timer Settings
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm text-white/50">
              Focus Minutes
            </label>

            <input
              type="number"
              value={focusInput}
              onChange={(e) => setFocusInput(Number(e.target.value))}
              className="w-full rounded-xl bg-white/5 px-4 py-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/50">
              Break Minutes
            </label>

            <input
              type="number"
              value={breakInput}
              onChange={(e) => setBreakInput(Number(e.target.value))}
              className="w-full rounded-xl bg-white/5 px-4 py-3 text-white"
            />
          </div>
        </div>

        <button
          type="button"
          className="btn-primary mt-4"
          onClick={() => setDurations(focusInput, breakInput)}
        >
          Save Settings
        </button>
      </GlassCard>
      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">Session History</h3>
        {sessions.length === 0 ? (
          <p className="py-8 text-center text-sm text-white/30">No sessions yet. Start your first pomodoro!</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((session, i) => (
              <motion.div
                key={session.id}
                className="flex items-center gap-4 rounded-xl bg-white/[0.03] px-4 py-3"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="text-lg">{session.type === 'focus' ? '🍅' : '☕'}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">
                    {session.type === 'focus' ? 'Focus Session' : 'Break'}
                  </p>
                  <p className="text-xs text-white/30">
                    {new Date(session.completedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className="font-mono text-sm text-white/50">{session.duration}m</span>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
