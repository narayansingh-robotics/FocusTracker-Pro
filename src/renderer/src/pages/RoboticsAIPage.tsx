import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { EmptyState } from '@renderer/components/ui/EmptyState'

export function RoboticsAIPage(): JSX.Element {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Robotics & AI Tracker" subtitle="Your learning roadmap and skill progress." />

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Courses Done" value={0} accent="from-accent-blue/20 to-accent-teal/20" />
        <StatCard label="Projects Done" value={0} accent="from-accent-purple/20 to-accent-pink/20" delay={0.1} />
        <StatCard label="Skills Tracked" value={0} accent="from-accent-green/20 to-accent-teal/20" delay={0.2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Learning Roadmap</h3>
          <EmptyState
            icon="🗺️"
            title="No roadmap yet"
            description="Build your learning path by adding courses and milestones."
          />
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Skill Progress</h3>
          <EmptyState
            icon="◆"
            title="No skills tracked"
            description="Add skills to visualize your Robotics & AI progress."
          />
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">Projects</h3>
        <EmptyState
          icon="🤖"
          title="No projects yet"
          description="Start your first robotics or AI project to track it here."
        />
      </GlassCard>
    </div>
  )
}
