import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore, type Goal } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ResetButton } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, Target, CheckCircle, Clock, TrendingUp } from 'lucide-react'

const goalTypes = [
    'Academic',
    'Career',
    'Fitness',
    'Personal Development',
    'Financial',
    'CGPA',
    'English',
    'Robotics',
    'Personal'
] as const

const formatCountdown = (deadline: string): string => {
    if (!deadline) return 'No deadline'
    const [y, m, d] = deadline.split('-').map(Number)
    const due = new Date(y, m - 1, d)
    due.setHours(0, 0, 0, 0)
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const diffMs = due.getTime() - now.getTime()
    if (diffMs < 0) return 'Overdue'
    if (diffMs === 0) return 'Due today'
    const days = Math.round(diffMs / (1000 * 60 * 60 * 24))
    return `${days} day${days === 1 ? '' : 's'} left`
}

const getGoalStatus = (goal: Goal) => {
    let daysLeft: number | null = null
    if (goal.deadline) {
        const [y, m, d] = goal.deadline.split('-').map(Number)
        const due = new Date(y, m - 1, d)
        due.setHours(0, 0, 0, 0)
        const now = new Date()
        now.setHours(0, 0, 0, 0)
        daysLeft = Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    }

    if (goal.completed) {
        return { label: 'Completed', className: 'bg-accent-green/15 text-accent-green' }
    }

    if (goal.progress <= 0) {
        return { label: 'Not Started', className: 'bg-white/10 text-white/60' }
    }

    if (daysLeft !== null && daysLeft <= 3 && daysLeft >= 0) {
        return { label: 'At Risk', className: 'bg-accent-orange/15 text-accent-orange' }
    }

    return { label: 'In Progress', className: 'bg-accent-blue/15 text-accent-blue' }
}

const localToday = (() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
})()

export function GoalsPage(): JSX.Element {
    const goals = useAppStore((state) => state.goals)
    const addGoal = useAppStore((state) => state.addGoal)
    const updateGoal = useAppStore((state) => state.updateGoal)
    const deleteGoal = useAppStore((state) => state.deleteGoal)
    const resetGoals = useAppStore((state) => state.resetGoals)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [showResetModal, setShowResetModal] = useState(false)
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
    const [formState, setFormState] = useState({
        title: '',
        description: '',
        type: 'Academic' as Goal['type'],
        target: 10,
        progress: 0,
        deadline: localToday
    })

    const activeGoals = goals.filter((goal) => !goal.completed)
    const completedGoals = goals.filter((goal) => goal.completed)
    const overdueGoals = activeGoals.filter((goal) => {
        if (!goal.deadline) return false
        const [y, m, d] = goal.deadline.split('-').map(Number)
        const deadline = new Date(y, m - 1, d)
        deadline.setHours(0, 0, 0, 0)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return deadline.getTime() < today.getTime()
    })
    const completionRate = goals.length > 0 ? Math.round((completedGoals.length / goals.length) * 100) : 0
    const nextDeadline = useMemo(() => {
        const upcoming = activeGoals
            .filter(goal => goal.deadline)
            .sort((a, b) => a.deadline.localeCompare(b.deadline))
        return upcoming[0]
    }, [activeGoals])

    const openNewGoal = (): void => {
        setEditingGoal(null)
        setFormState({
            title: '',
            description: '',
            type: 'Academic',
            target: 10,
            progress: 0,
            deadline: localToday
        })
        setIsModalOpen(true)
    }

    const openEditGoal = (goal: Goal): void => {
        setEditingGoal(goal)
        setFormState({
            title: goal.title,
            description: goal.description,
            type: goal.type,
            target: goal.target,
            progress: goal.progress,
            deadline: goal.deadline
        })
        setIsModalOpen(true)
    }

    const handleSubmit = (): void => {
        const goalData = {
            title: formState.title.trim(),
            description: formState.description.trim(),
            type: formState.type,
            target: Math.max(1, formState.target),
            progress: Math.max(0, Math.min(formState.target, formState.progress)),
            deadline: formState.deadline
        }

        // Validation
        const deadlineOk = !!goalData.deadline && !Number.isNaN(new Date(goalData.deadline).getTime())
        if (!goalData.title) return
        if (!deadlineOk) return
        if (goalData.target < 1) return
        if (goalData.progress < 0 || goalData.progress > goalData.target) return

        if (editingGoal) {
            updateGoal({ ...editingGoal, ...goalData })
        } else {
            addGoal(goalData)
        }

        setIsModalOpen(false)
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <PageHeader title="Goals" subtitle="Plan milestones, track progress, and finish strong." />
                <ResetButton onClick={() => setShowResetModal(true)} />
            </div>

            <div className="grid gap-4 lg:grid-cols-4">
                <StatCardPro label="Active Goals" value={activeGoals.length} icon={Target} colorClass="text-blue-500" />
                <StatCardPro label="Completed" value={completedGoals.length} icon={CheckCircle} colorClass="text-green-500" />
                <StatCardPro label="Overdue" value={overdueGoals.length} icon={Clock} colorClass="text-orange-500" />
                <StatCardPro label="Completion" value={completionRate} suffix="%" icon={TrendingUp} colorClass="text-purple-500" />
            </div>

            <SectionCard className="rounded-3xl bg-white/[0.05]">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-white/50">Next Deadline</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{nextDeadline?.deadline ?? 'None set'}</p>
                    </div>
                    <button onClick={openNewGoal} className="btn-primary px-4 py-2 text-sm">New Goal</button>
                </div>
                {nextDeadline && (
                    <p className="mt-4 text-sm text-white/60">{formatCountdown(nextDeadline.deadline)}</p>
                )}
            </SectionCard>

            <div className="grid gap-6 xl:grid-cols-3">
                <SectionCard className="xl:col-span-2" title="Goal Breakdown">
                    {goals.length === 0 ? (
                        <EmptyStateCard
                            icon="🎯"
                            title="No goals yet"
                            description="Create your first goal to connect tasks and calendar events into one aligned plan."
                            action={
                                <button type="button" className="btn-primary text-xs" onClick={openNewGoal}>
                                    Add Goal
                                </button>
                            }
                        />
                    ) : (
                        <div className="space-y-4">
                            {goals.map((goal) => {
                                const completion = goal.target > 0 ? Math.round((goal.progress / goal.target) * 100) : 0
                                return (
                                    <motion.div
                                        key={goal.id}
                                        className="rounded-3xl border border-white/10 bg-white/5 p-5"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-widest text-white/50">{goal.type}</span>
                                                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getGoalStatus(goal).className}`}>{getGoalStatus(goal).label}</span>
                                                </div>
                                                <h3 className="text-xl font-semibold text-white">{goal.title}</h3>
                                                <p className="text-sm text-white/60">{goal.description}</p>
                                            </div>

                                            <div className="space-y-3 text-right text-sm text-white/60">
                                                <div>
                                                    <p className="text-xs uppercase tracking-widest text-white/50">Deadline</p>
                                                    <p className="mt-1 text-sm text-white">{goal.deadline || 'No deadline'}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs uppercase tracking-widest text-white/50">Remaining</p>
                                                    <p className="mt-1 text-sm text-white">{formatCountdown(goal.deadline)}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditGoal(goal)}
                                                    className="text-xs font-semibold text-accent-blue"
                                                >
                                                    Edit
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                                            <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${Math.min(completion, 100)}%` }} />
                                        </div>

                                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-white/60">
                                            <span>{completion}% complete</span>
                                            <span>{goal.progress}/{goal.target} progress</span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between text-sm text-white/60">
                                            <button
                                                type="button"
                                                onClick={() => deleteGoal(goal.id)}
                                                className="text-xs text-red-400"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>
                    )}
                </SectionCard>

                <SectionCard title="Goal Insights">
                    <div className="space-y-3 text-sm text-white/60">
                        <p>Finish goals ahead of deadline by focusing on top priorities.</p>
                        <p>Link tasks to goals to keep progress aligned across your daily plan.</p>
                        <p>Update progress regularly to keep advice from the AI planner accurate.</p>
                    </div>
                </SectionCard>
            </div>

            <SectionCard title="Quick Goal Actions">
                <div className="grid gap-3 sm:grid-cols-3">
                    {goalTypes.map((type) => (
                        <button
                            key={type}
                            type="button"
                            className="rounded-3xl border border-white/10 bg-white/5 px-4 py-4 text-left text-white transition hover:border-accent-blue/40"
                            onClick={() => {
                                setFormState({
                                    title: `${type} milestone`,
                                    description: '',
                                    type,
                                    target: 10,
                                    progress: 0,
                                    deadline: localToday
                                })
                                setEditingGoal(null)
                                setIsModalOpen(true)
                            }}
                        >
                            <p className="text-xs uppercase tracking-widest text-white/40">{type}</p>
                            <p className="mt-2 text-sm font-semibold text-white">Create new goal</p>
                        </button>
                    ))}
                </div>
            </SectionCard>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-black/90 p-6 shadow-2xl">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-xl font-semibold text-white">
                                    {editingGoal ? 'Edit Goal' : 'New Goal'}
                                </h3>
                                <p className="text-sm text-white/60">Capture what matters and make it measurable.</p>
                            </div>
                            <button type="button" className="text-white/40 hover:text-white" onClick={() => setIsModalOpen(false)}>
                                Close
                            </button>
                        </div>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <label className="space-y-2 text-sm text-white/60">
                                <span>Title</span>
                                <input
                                    value={formState.title}
                                    onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                />
                            </label>
                            <label className="space-y-2 text-sm text-white/60">
                                <span>Type</span>
                                <select
                                    value={formState.type}
                                    onChange={(e) => setFormState({ ...formState, type: e.target.value as Goal['type'] })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                >
                                    {goalTypes.map((type) => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </label>
                            <label className="space-y-2 text-sm text-white/60 sm:col-span-2">
                                <span>Description</span>
                                <textarea
                                    value={formState.description}
                                    onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                    rows={4}
                                />
                            </label>
                            <label className="space-y-2 text-sm text-white/60">
                                <span>Target</span>
                                <input
                                    type="number"
                                    min={1}
                                    value={formState.target}
                                    onChange={(e) => setFormState({ ...formState, target: Number(e.target.value) })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                />
                            </label>
                            <label className="space-y-2 text-sm text-white/60">
                                <span>Progress</span>
                                <input
                                    type="number"
                                    min={0}
                                    max={formState.target || 100}
                                    value={formState.progress}
                                    onChange={(e) => setFormState({ ...formState, progress: Number(e.target.value) })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                />
                            </label>
                            <label className="space-y-2 text-sm text-white/60">
                                <span>Deadline</span>
                                <input
                                    type="date"
                                    value={formState.deadline}
                                    onChange={(e) => setFormState({ ...formState, deadline: e.target.value })}
                                    className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-blue focus:outline-none"
                                />
                            </label>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                className="btn-ghost px-4 py-2 text-sm"
                                onClick={() => setIsModalOpen(false)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn-primary px-4 py-2 text-sm"
                                onClick={handleSubmit}
                                disabled={!formState.title.trim() || !formState.deadline || Number.isNaN(new Date(formState.deadline).getTime()) || formState.target < 1}
                            >
                                {editingGoal ? 'Save Goal' : 'Create Goal'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Universal Reset Modal */}
            {showResetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Goals Data?</h3>
                        <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset all your goals? This action cannot be undone.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
                            <button onClick={() => { resetGoals(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
