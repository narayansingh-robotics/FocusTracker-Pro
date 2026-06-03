import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { useAppStore, calculateCGPA, type Subject } from '@renderer/stores/appStore'

export function CGPAPage(): JSX.Element {
  const { cgpaGoal, currentCGPA, setCurrentCGPA, setCgpaGoal, subjects, addSubject, currentStreak } = useAppStore()
  const [showAddForm, setShowAddForm] = useState(false)
  const [predictedSGPA, setPredictedSGPA] = useState(9)

  const [newSubject, setNewSubject] = useState({ name: '', grade: 0, credits: 3, target: 9 })

  const calculatedCGPA = calculateCGPA(subjects)
  const activeCGPA = currentCGPA > 0 ? currentCGPA : calculatedCGPA
  const progressToTarget = cgpaGoal > 0 ? Math.min((activeCGPA / cgpaGoal) * 100, 100) : 0

  const semesterDaysLeft = 45

  const requiredSGPA =
    activeCGPA >= cgpaGoal
      ? 0
      : (cgpaGoal + (cgpaGoal - activeCGPA)).toFixed(2)

  const missionProbability =
    activeCGPA >= cgpaGoal
      ? 1
      : Math.max(
        0.1,
        1 - (cgpaGoal - activeCGPA) / cgpaGoal
      )

  const predictedCGPA =
    subjects.length > 0
      ? ((activeCGPA + predictedSGPA) / 2).toFixed(2)
      : predictedSGPA.toFixed(2)

  function handleAddSubject(): void {
    if (!newSubject.name.trim()) return
    addSubject({ ...newSubject, name: newSubject.name.trim() })
    setNewSubject({ name: '', grade: 0, credits: 3, target: 9 })
    setShowAddForm(false)
  }

  function updateGrade(index: number, grade: number): void {
    const updated = subjects.map((s, i) => (i === index ? { ...s, grade } : s))
    useAppStore.setState({ subjects: updated })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Mission 9+ CGPA"
        subtitle={`Target CGPA: ${cgpaGoal.toFixed(1)} — Add subjects to start tracking.`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="flex flex-col items-center justify-center text-center">
          <ProgressRing
            value={progressToTarget}
            label={activeCGPA.toFixed(2)}
            sublabel="Current CGPA"
            size={140}
          />
          <p className="mt-4 text-sm text-white/50">
            Target: <span className="font-semibold text-accent-green">{cgpaGoal.toFixed(1)}</span>
          </p>
          <p className="mt-2 text-sm text-white/60">
            Streak: <span className="font-semibold text-accent-blue">{currentStreak} days</span>
          </p>
          {subjects.length === 0 && (
            <p className="mt-1 text-xs text-white/30">Add subjects to calculate CGPA</p>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <h3 className="mb-6 text-lg font-semibold text-white">
            Mission 9+ Roadmap
          </h3>

          <div className="grid gap-4 md:grid-cols-2">

            <div className="rounded-xl bg-white/[0.03] p-4">
              <label className="text-sm text-white/50" htmlFor="current-cgpa">Current CGPA</label>
              <input
                id="current-cgpa"
                type="number"
                min={0}
                max={10}
                step={0.01}
                value={currentCGPA > 0 ? currentCGPA : (subjects.length > 0 ? calculatedCGPA : 0)}
                onChange={(e) => setCurrentCGPA(parseFloat(e.target.value) || 0)}
                className="mt-2 w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-3xl font-bold text-white focus:border-accent-blue focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <label className="text-sm text-white/50" htmlFor="target-cgpa">Target CGPA</label>
              <input
                id="target-cgpa"
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={cgpaGoal}
                onChange={(e) => setCgpaGoal(parseFloat(e.target.value) || 0)}
                className="mt-2 w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-3xl font-bold text-accent-green focus:border-accent-blue focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Gap Remaining</p>
              <h3 className="mt-2 text-3xl font-bold text-accent-orange">
                {(Math.max(cgpaGoal - activeCGPA, 0)).toFixed(2)}
              </h3>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Mission Status</p>

              <h3 className="mt-2 text-2xl font-bold">
                {progressToTarget >= 90 ? (
                  <span className="text-accent-green">
                    ON TRACK 🚀
                  </span>
                ) : (
                  <span className="text-accent-orange">
                    NEED FOCUS ⚡
                  </span>
                )}
              </h3>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">
                Semester Countdown
              </p>

              <h3 className="mt-2 text-3xl font-bold text-cyan-400">
                {semesterDaysLeft}
              </h3>

              <p className="mt-1 text-sm text-white/50">
                Days Remaining
              </p>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                  style={{ width: '75%' }}
                />
              </div>
            </div>

          </div>
        </GlassCard>

      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">
            CGPA Predictor
          </h3>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-white/50">
                Expected SGPA Next Semester
              </label>

              <input
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={predictedSGPA}
                onChange={(e) =>
                  setPredictedSGPA(parseFloat(e.target.value) || 0)
                }
                className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-white"
              />
            </div>

            <div className="rounded-xl bg-accent-blue/10 p-4">
              <p className="text-sm text-white/50">
                Predicted CGPA
              </p>

              <h2 className="mt-2 text-4xl font-bold text-accent-blue">
                {predictedCGPA}
              </h2>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">
            AI Academic Coach
          </h3>
          <div className="mb-4 grid grid-cols-3 gap-3">

            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-white/50">
                Required SGPA
              </p>

              <p className="text-lg font-bold text-cyan-400">
                {requiredSGPA}
              </p>
            </div>

            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-white/50">
                Success %
              </p>

              <p className="text-lg font-bold text-green-400">
                {(missionProbability * 100).toFixed(0)}%
              </p>
            </div>

            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-white/50">
                Days Left
              </p>

              <p className="text-lg font-bold text-orange-400">
                {semesterDaysLeft}
              </p>
            </div>
            <div className="mb-4">
              <div className="mb-2 flex justify-between text-xs text-white/50">
                <span>Mission Probability</span>
                <span>{(missionProbability * 100).toFixed(0)}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-green-400 to-cyan-400"
                  style={{
                    width: `${missionProbability * 100}%`
                  }}
                />
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/60">
                Required Improvement
              </p>

              <h3 className="mt-2 text-2xl font-bold text-accent-orange">
                {(cgpaGoal - activeCGPA).toFixed(2)}
              </h3>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <ul className="space-y-2 text-sm text-white/70">
                <li>🎯 Maintain SGPA above 9.0</li>
                <li>📚 Weekly revision sessions</li>
                <li>📝 Complete assignments early</li>
                <li>🔥 Attendance above 85%</li>
              </ul>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-3">
          <h3 className="mb-3 text-lg font-semibold text-white">
            Semester Analytics
          </h3>
          <p className="mb-6 text-sm text-white/60">
            Analytics are automatically calculated from your tracked subjects.
          </p>

          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Subjects</p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {subjects.length}
              </h2>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Credits</p>
              <h2 className="mt-2 text-3xl font-bold text-accent-blue">
                {subjects.reduce((sum, s) => sum + s.credits, 0)}
              </h2>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Average Grade</p>
              <h2 className="mt-2 text-3xl font-bold text-accent-green">
                {subjects.length
                  ? (
                    subjects.reduce((sum, s) => sum + s.grade, 0) /
                    subjects.length
                  ).toFixed(2)
                  : '0.00'}
              </h2>
            </div>

            <div className="rounded-xl bg-white/[0.03] p-4">
              <p className="text-sm text-white/50">Target Progress</p>
              <h2 className="mt-2 text-3xl font-bold text-accent-orange">
                {progressToTarget.toFixed(0)}%
              </h2>
            </div>
          </div>
        </GlassCard>


        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Subject Tracking</h3>
            <button type="button" className="btn-ghost px-3 py-1.5 text-xs" onClick={() => setShowAddForm(true)}>
              + Add Subject
            </button>
          </div>

          {showAddForm && (
            <div className="mb-4 space-y-2 rounded-xl bg-white/[0.03] p-4">
              <input
                type="text"
                placeholder="Subject name"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                className="w-full rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white placeholder-white/25 focus:border-accent-blue focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Credits"
                  value={newSubject.credits}
                  onChange={(e) => setNewSubject({ ...newSubject, credits: parseInt(e.target.value) || 0 })}
                  className="w-24 rounded-lg border border-glass-border bg-white/5 px-3 py-2 text-sm text-white focus:border-accent-blue focus:outline-none"
                />
                <button type="button" className="btn-primary flex-1 text-xs" onClick={handleAddSubject}>Add</button>
              </div>
            </div>
          )}

          {subjects.length === 0 ? (
            <EmptyState
              icon="📚"
              title="No subjects added"
              description="Click Add Subject, enter credits and target grade, and analytics update automatically."
              action={
                <button type="button" className="btn-primary text-xs" onClick={() => setShowAddForm(true)}>
                  Add Subject
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {subjects.map((subject, i) => (
                <div key={subject.name} className="flex items-center gap-4 rounded-xl bg-white/[0.03] px-4 py-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{subject.name}</p>
                    <p className="text-xs text-white/30">{subject.credits} credits · Target: {subject.target}</p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.5}
                    value={subject.grade}
                    onChange={(e) => updateGrade(i, parseFloat(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-glass-border bg-white/5 px-2 py-1 text-center text-sm font-bold text-white focus:border-accent-blue focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <h3 className="mb-4 text-lg font-semibold text-white">Grade Distribution</h3>
          {subjects.length === 0 ? (
            <EmptyState icon="📊" title="No grades to chart" description="Add subjects to see grade distribution." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={subjects.map((s: Subject) => ({ name: s.name.split(' ')[0], grade: s.grade, target: s.target }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                <YAxis domain={[0, 10]} stroke="rgba(255,255,255,0.3)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(28,28,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="grade" fill="#0A84FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="rgba(255,255,255,0.1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </GlassCard>
      </div>
    </div>
  )
}
