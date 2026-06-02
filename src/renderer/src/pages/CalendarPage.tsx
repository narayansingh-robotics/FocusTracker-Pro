import { motion } from 'framer-motion'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { generateCalendarDays } from '@renderer/stores/appStore'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function CalendarPage(): JSX.Element {
  const now = new Date()
  const year = now.getFullYear()
  const monthIndex = now.getMonth()
  const monthLabel = now.toLocaleString('default', { month: 'long', year: 'numeric' })
  const days = generateCalendarDays(year, monthIndex)

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Calendar" subtitle="Track daily completion and habit streaks." />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Current Streak" value={0} suffix="days" accent="from-accent-orange/20 to-accent-pink/20" delay={0.1} />
        <StatCard label="Longest Streak" value={0} suffix="days" accent="from-accent-purple/20 to-accent-blue/20" delay={0.15} />
        <StatCard label="Days Completed" value={0} suffix="days" accent="from-accent-green/20 to-accent-teal/20" delay={0.2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">{monthLabel}</h3>
            <div className="flex gap-2">
              <button type="button" className="btn-ghost px-3 py-1.5 text-xs">← Prev</button>
              <button type="button" className="btn-ghost px-3 py-1.5 text-xs">Next →</button>
            </div>
          </div>

          <div className="mb-2 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2 text-center text-xs font-medium text-white/30">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => (
              <motion.div
                key={i}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-all ${
                  !day.isCurrentMonth
                    ? 'opacity-0'
                    : day.isToday
                      ? 'bg-accent-blue/20 ring-2 ring-accent-blue/50'
                      : 'bg-white/[0.02]'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: day.isCurrentMonth ? 1 : 0, scale: 1 }}
                transition={{ delay: i * 0.01 }}
              >
                {day.isCurrentMonth && (
                  <span className={`font-medium ${day.isToday ? 'text-accent-blue' : 'text-white/70'}`}>{day.date}</span>
                )}
              </motion.div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Habit Streaks</h3>
          <EmptyState
            icon="🔥"
            title="No streaks yet"
            description="Complete daily tasks and focus sessions to build your first streak."
          />
        </GlassCard>
      </div>
    </div>
  )
}
