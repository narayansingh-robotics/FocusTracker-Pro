import { useState } from 'react'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ResetButton } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, Target, CheckCircle, TrendingUp } from 'lucide-react'

export function RoboticsAIPage(): JSX.Element {
  const roboticsHours = useAppStore((state) => state.roboticsHours)
  const roboticsGoalHours = useAppStore((state) => state.roboticsGoalHours)
  const setRoboticsHours = useAppStore((state) => state.setRoboticsHours)
  const setRoboticsGoalHours = useAppStore((state) => state.setRoboticsGoalHours)
  const resetRobotics = useAppStore((state) => state.resetRobotics)
  const [showResetModal, setShowResetModal] = useState(false)

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="Robotics & AI Tracker" subtitle="Your learning roadmap and skill progress." />
        <ResetButton onClick={() => setShowResetModal(true)} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCardPro label="Courses Done" value={0} icon={CheckCircle} colorClass="text-blue-500" />
        <StatCardPro label="Projects Done" value={0} icon={Target} colorClass="text-pink-500" />
        <StatCardPro label="Skills Tracked" value={0} icon={TrendingUp} colorClass="text-green-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Learning Roadmap">
          <div className="grid gap-3 md:grid-cols-2 mb-6">
            <label className="space-y-2 text-sm text-white/60">
              <span>Hours completed</span>
              <input
                type="number"
                min={0}
                value={roboticsHours}
                onChange={(e) => setRoboticsHours(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white focus:border-accent-blue focus:outline-none"
              />
            </label>
            <label className="space-y-2 text-sm text-white/60">
              <span>Weekly goal</span>
              <input
                type="number"
                min={0}
                value={roboticsGoalHours}
                onChange={(e) => setRoboticsGoalHours(parseFloat(e.target.value) || 0)}
                className="w-full rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white focus:border-accent-blue focus:outline-none"
              />
            </label>
          </div>
          <EmptyStateCard
            icon="🗺️"
            title="No roadmap yet"
            description="Build your learning path by adding courses and milestones."
          />
        </SectionCard>

        <SectionCard title="Skill Progress">
          <EmptyStateCard
            icon="◆"
            title="No skills tracked"
            description="Add skills to visualize your Robotics & AI progress."
          />
        </SectionCard>
      </div>

      <SectionCard title="Projects">
        <EmptyStateCard
          icon="🤖"
          title="No projects yet"
          description="Start your first robotics or AI project to track it here."
        />
      </SectionCard>

      {/* Universal Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Robotics Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset your robotics learning progress? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={() => { resetRobotics(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
