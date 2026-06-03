import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { useAppStore, type Goal } from '@renderer/stores/appStore'

const goalTypes = [
    'Academic',
    'CGPA',
    'English',
    'Robotics',
    'Fitness',
    'Personal'
] as const

const formatCountdown = (deadline: string): string => {
    const due = new Date(deadline)
    const now = new Date()
    const diffMs = due.getTime() - now.getTime()
    if (diffMs <= 0) return 'Due today'
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
    return `${days} day${days === 1 ? '' : 's'} left`
}

export function GoalsPage(): JSX.Element {
    const goals = useAppStore((state) => state.goals)
    const addGoal = useAppStore((state) => state.addGoal)
    const updateGoal = useAppStore((state) => state.updateGoal)
    const deleteGoal = useAppStore((state) => state.deleteGoal)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingGoal, setEditingGoal] = useState<Goal | null>(null)
    const [formState, setFormState] = useState({
        title: '',
        description: '',
        type: 'Academic' as Goal['type'],
        target: 10,
        progress: 0,
        deadline: new Date().toISOString().slice(0, 10)
    })

    const activeGoals = goals.filter((goal) => !goal.completed)
    const completedGoals = goals.filter((goal) => goal.completed)
    const nextDeadline = useMemo(() => {
        const upcoming = activeGoals
            .map((goal) => ({ goal, date: new Date(goal.deadline) }))
            .filter(({ date }) => !Number.isNaN(date.getTime()))
            .sort((a, b) => a.date.getTime() - b.date.getTime())
        return upcoming[0]?.goal
    }, [activeGoals])

    const openNewGoal = (): void => {
        setEditingGoal(null)
        setFormState({
            title: '',
            description: '',
            type: 'Academic',
            target: 10,
            progress: 0,
            deadline: new Date().toISOString().slice(0, 10)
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
            <PageHeader title="Goals" subtitle="Plan milestones, track progress, and finish strong." />

            <div className="grid gap-4 lg:grid-cols-3">
                <StatCard label="Active Goals" value={activeGoals.length} accent="from-accent-blue/20 to-accent-teal/20" />
                <StatCard label="Completed" value={completedGoals.length} accent="from-accent-green/20 to-accent-teal/20" delay={0.1} />
                <GlassCard className="rounded-3xl bg-white/[0.05] p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-white/50">Next Deadline</p>
                            <p className="mt-2 text-2xl font-semibold text-white">{nextDeadline?.deadline ?? 'None set'}</p>
                        </div>
                        <button onClick={openNewGoal} className="btn-primary px-4 py-2 text-sm">New Goal</button>
                    </div>
                    {nextDeadline && (
                        <p className="mt-4 text-sm text-white/60">{formatCountdown(nextDeadline.deadline)}</p>
                    )}
                </GlassCard>
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
                <GlassCard className="xl:col-span-2">
                    <h3 className="mb-4 text-lg font-semibold text-white">Goal Breakdown</h3>
                    {goals.length === 0 ? (
                        <EmptyState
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
                                        className="rounded-3xl border border-white/10 bg-white/5 p-4"
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25 }}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-xs uppercase tracking-widest text-white/50">{goal.type} Goal</p>
                                                <h3 className="mt-2 text-xl font-semibold text-white">{goal.title}</h3>
                                            </div>
                                            <div className="space-y-2 text-right text-sm">
                                                <span className="block text-white/60">{formatCountdown(goal.deadline)}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditGoal(goal)}
                                                    className="text-xs font-semibold text-accent-blue"
                                                >
                                                    Edit
                                                </button>
                                            </div>
                                        </div>

                                        <p className="mt-3 text-sm text-white/60">{goal.description}</p>

                                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                                            <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${Math.min(completion, 100)}%` }} />
                                        </div>
                                        <div className="mt-3 flex items-center justify-between text-sm text-white/60">
                                            <div className="flex items-center gap-2">
                                                <span>{completion}% complete</span>
                                                <div className="flex gap-1">
                                                    {completion >= 25 && <span className="text-xs text-white/60">●25</span>}
                                                    {completion >= 50 && <span className="text-xs text-white/60">●50</span>}
                                                    {completion >= 75 && <span className="text-xs text-white/60">●75</span>}
                                                    {completion >= 100 && <span className="text-xs text-accent-green">●100</span>}
                                                </div>
                                            </div>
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
                </GlassCard>

                <GlassCard>
                    <h3 className="mb-4 text-lg font-semibold text-white">Goal Insights</h3>
                    <div className="space-y-3 text-sm text-white/60">
                        <p>Finish goals ahead of deadline by focusing on top priorities.</p>
                        <p>Link tasks to goals to keep progress aligned across your daily plan.</p>
                        <p>Update progress regularly to keep advice from the AI planner accurate.</p>
                    </div>
                </GlassCard>
            </div>

            <GlassCard>
                <h3 className="mb-4 text-lg font-semibold text-white">Quick Goal Actions</h3>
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
                                    deadline: new Date().toISOString().slice(0, 10)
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
            </GlassCard>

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
        </div>
    )
}
