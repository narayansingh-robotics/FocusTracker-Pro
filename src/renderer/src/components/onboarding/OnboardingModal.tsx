import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@renderer/stores/appStore'

const STEPS = [
  { id: 'welcome', title: 'Welcome, Narayan', subtitle: 'Your personal productivity command center.' },
  { id: 'mission', title: 'Create Your Mission', subtitle: 'What are you working toward this semester?' },
  { id: 'task', title: 'Add First Task', subtitle: 'Start with one thing you want to accomplish today.' },
  { id: 'cgpa', title: 'Set CGPA Goal', subtitle: 'Define your academic target for Mission 9+.' },
  { id: 'focus', title: 'Set Daily Focus Goal', subtitle: 'How many hours do you want to focus each day?' }
]

export function OnboardingModal(): JSX.Element | null {
  const { onboardingComplete, userName, setMission, addTask, setCgpaGoal, setDailyFocusGoal, completeOnboarding } = useAppStore()
  const [step, setStep] = useState(0)
  const [mission, setMissionLocal] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [cgpaGoal, setCgpaGoalLocal] = useState('9.0')
  const [focusGoal, setFocusGoalLocal] = useState('8')

  if (onboardingComplete) return null

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  function handleNext(): void {
    if (step === 1 && mission.trim()) setMission(mission.trim())
    if (step === 2 && taskTitle.trim()) addTask(taskTitle.trim())
    if (step === 3) setCgpaGoal(parseFloat(cgpaGoal) || 9.0)
    if (step === 4) setDailyFocusGoal(parseFloat(focusGoal) || 8)

    if (isLast) {
      completeOnboarding()
      return
    }
    setStep((s) => s + 1)
  }

  function canProceed(): boolean {
    if (step === 1) return mission.trim().length > 0
    if (step === 2) return taskTitle.trim().length > 0
    if (step === 3) return parseFloat(cgpaGoal) > 0
    if (step === 4) return parseFloat(focusGoal) > 0
    return true
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
      <motion.div
        className="glass mx-4 w-full max-w-lg p-8"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Progress dots */}
        <div className="mb-8 flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-accent-blue' : i < step ? 'w-1.5 bg-accent-blue/50' : 'w-1.5 bg-white/10'
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-xs font-medium uppercase tracking-widest text-accent-blue">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">
              {step === 0 ? `Welcome, ${userName}` : current.title}
            </h2>
            <p className="mt-2 text-sm text-white/50">{current.subtitle}</p>

            <div className="mt-8">
              {step === 0 && (
                <div className="rounded-2xl bg-gradient-to-br from-accent-blue/10 to-accent-purple/10 p-6 text-center">
                  <p className="text-4xl">👋</p>
                  <p className="mt-4 text-sm leading-relaxed text-white/60">
                    FocusTracker Pro helps you track focus, academics, fitness, and personal growth — all in one place.
                  </p>
                </div>
              )}

              {step === 1 && (
                <textarea
                  value={mission}
                  onChange={(e) => setMissionLocal(e.target.value)}
                  placeholder="e.g. Achieve 9+ CGPA and master Robotics & AI..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-glass-border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/25 focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue/30"
                  autoFocus
                />
              )}

              {step === 2 && (
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Review lecture notes for ML..."
                  className="w-full rounded-xl border border-glass-border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/25 focus:border-accent-blue focus:outline-none focus:ring-1 focus:ring-accent-blue/30"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && canProceed() && handleNext()}
                />
              )}

              {step === 3 && (
                <div>
                  <label className="text-xs font-medium text-white/40">Target CGPA</label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={cgpaGoal}
                    onChange={(e) => setCgpaGoalLocal(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-glass-border bg-white/[0.04] px-4 py-3 text-2xl font-bold text-white focus:border-accent-blue focus:outline-none"
                    autoFocus
                  />
                </div>
              )}

              {step === 4 && (
                <div>
                  <label className="text-xs font-medium text-white/40">Daily focus hours</label>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    step={0.5}
                    value={focusGoal}
                    onChange={(e) => setFocusGoalLocal(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-glass-border bg-white/[0.04] px-4 py-3 text-2xl font-bold text-white focus:border-accent-blue focus:outline-none"
                    autoFocus
                  />
                  <p className="mt-2 text-xs text-white/30">Recommended: 4–8 hours for sustainable focus.</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex justify-between">
          {step > 0 ? (
            <button type="button" className="btn-ghost" onClick={() => setStep((s) => s - 1)}>
              Back
            </button>
          ) : (
            <div />
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={handleNext}
            disabled={!canProceed()}
          >
            {isLast ? 'Get Started' : 'Continue'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
