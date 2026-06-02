import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { EmptyState } from '@renderer/components/ui/EmptyState'

export function FitnessTrackerPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Fitness Tracker" subtitle="Workouts, weight, hydration, and daily streaks." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Workout Today" value="Pending" accent="from-accent-green/20 to-accent-teal/20" />
        <StatCard label="Weight" value="—" suffix="kg" accent="from-accent-blue/20 to-accent-purple/20" delay={0.1} />
        <StatCard label="Water" value={0} suffix="/8" accent="from-accent-teal/20 to-accent-blue/20" delay={0.2} />
        <StatCard label="Steps Streak" value={0} suffix="days" accent="from-accent-orange/20 to-accent-pink/20" delay={0.3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="flex flex-col items-center justify-center text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white/5 text-3xl">
            🏋️
          </div>
          <h3 className="text-lg font-semibold text-white">Workout Pending</h3>
          <p className="mt-1 text-sm text-white/40">0-day workout streak</p>
          <button type="button" className="btn-primary mt-4">Mark Complete</button>
        </GlassCard>

        <GlassCard className="flex flex-col items-center">
          <ProgressRing value={0} max={8} label="0/8" sublabel="Glasses" size={120} />
          <div className="mt-4 flex gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-8 w-4 rounded-full bg-white/10" />
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Daily Streaks</h3>
          <EmptyState
            icon="🔥"
            title="No streaks yet"
            description="Log workouts and hit daily goals to build streaks."
          />
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">Weight Tracking</h3>
        <EmptyState
          icon="⚖️"
          title="No weight data"
          description="Log your weight to see trends over time."
        />
      </GlassCard>
    </div>
  )
}
