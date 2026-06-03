import { useMemo } from 'react'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore, calculateCGPA, calculateGoalScore } from '@renderer/stores/appStore'

const rankRules = [
    { label: 'Bronze', threshold: 0 },
    { label: 'Silver', threshold: 40 },
    { label: 'Gold', threshold: 60 },
    { label: 'Platinum', threshold: 80 },
    { label: 'Mission Legend', threshold: 95 }
]

const getCurrentRank = (score: number) => {
    return rankRules.slice().reverse().find((rank) => score >= rank.threshold) ?? rankRules[0]
}

const getNextRank = (score: number) => {
    return rankRules.find((rank) => score < rank.threshold) ?? rankRules[rankRules.length - 1]
}

export function AchievementsPage(): JSX.Element {
    const achievements = useAppStore((state) => state.achievements)
    const tasks = useAppStore((state) => state.tasks)
    const goals = useAppStore((state) => state.goals)
    const focusHoursToday = useAppStore((state) => state.focusHoursToday)
    const dailyFocusGoal = useAppStore((state) => state.dailyFocusGoal)
    const cgpaGoal = useAppStore((state) => state.cgpaGoal)
    const currentCGPA = useAppStore((state) => state.currentCGPA)
    const subjects = useAppStore((state) => state.subjects)
    const vocabularyWords = useAppStore((state) => state.vocabularyWords)
    const speakingMinutes = useAppStore((state) => state.speakingMinutes)
    const readingPages = useAppStore((state) => state.readingPages)
    const roboticsHours = useAppStore((state) => state.roboticsHours)
    const roboticsGoalHours = useAppStore((state) => state.roboticsGoalHours)
    const longestStreak = useAppStore((state) => state.longestStreak)

    const unlocked = useMemo(() => achievements.filter((achievement) => achievement.unlocked), [achievements])
    const locked = useMemo(() => achievements.filter((achievement) => !achievement.unlocked), [achievements])
    const achievementCompletionPercent = achievements.length > 0 ? Math.round((unlocked.length / achievements.length) * 100) : 0
    const nearestAchievement = useMemo(
        () => locked.slice().sort((a, b) => b.progress - a.progress)[0],
        [locked]
    )

    const activeCGPA = currentCGPA > 0 ? currentCGPA : calculateCGPA(subjects)
    const completedTasks = tasks.filter((task) => task.completed).length
    const focusScore = dailyFocusGoal > 0 ? Math.min((focusHoursToday / dailyFocusGoal) * 100, 100) : 0
    const taskScore = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0
    const englishScore = Math.round(
        (Math.min(vocabularyWords, 100) + Math.min((speakingMinutes / 60) * 100, 100) + Math.min((readingPages / 30) * 100, 100)) / 3
    )
    const roboticsScore = roboticsGoalHours > 0 ? Math.round(Math.min((roboticsHours / roboticsGoalHours) * 100, 100)) : 0
    const cgpaScore = cgpaGoal > 0 ? Math.round((activeCGPA / cgpaGoal) * 100) : 0
    const goalScore = calculateGoalScore(goals)
    const productivityScore = Math.round(
        (focusScore * 0.25 + taskScore * 0.25 + englishScore * 0.2 + roboticsScore * 0.15 + cgpaScore * 0.15 + goalScore * 0.1) / 1.1
    )
    const missionProbability = Math.round(cgpaScore * 0.6 + focusScore * 0.2 + taskScore * 0.1 + englishScore * 0.1)

    const currentRank = getCurrentRank(productivityScore)
    const nextRank = getNextRank(productivityScore)
    const pointsToNext = Math.max(0, nextRank.threshold - productivityScore)
    const rankProgress = nextRank.label === currentRank.label
        ? 100
        : Math.round(((productivityScore - currentRank.threshold) / (nextRank.threshold - currentRank.threshold)) * 100)

    const recordCards = [
        { label: 'Best Focus Day', value: `${focusHoursToday.toFixed(1)}h` },
        { label: 'Longest Streak', value: `${longestStreak} days` },
        { label: 'Most Tasks Completed', value: `${completedTasks}` },
        { label: 'Highest Productivity', value: `${productivityScore}%` },
        { label: 'Highest Mission Probability', value: `${missionProbability}%` }
    ]

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <PageHeader title="Achievements" subtitle="Track your rewards, records, and rank progression." />

            <div className="grid gap-4 lg:grid-cols-4">
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-widest text-white/50">Total Achievements</p>
                    <p className="mt-3 text-4xl font-bold text-white">{achievements.length}</p>
                    <p className="mt-2 text-sm text-white/60">Lifetime milestones available.</p>
                </GlassCard>
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-widest text-white/50">Unlocked</p>
                    <p className="mt-3 text-4xl font-bold text-white">{unlocked.length}</p>
                    <p className="mt-2 text-sm text-white/60">Your current unlock count.</p>
                </GlassCard>
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-widest text-white/50">Locked</p>
                    <p className="mt-3 text-4xl font-bold text-white">{locked.length}</p>
                    <p className="mt-2 text-sm text-white/60">Milestones still in progress.</p>
                </GlassCard>
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-widest text-white/50">Completion</p>
                    <p className="mt-3 text-4xl font-bold text-white">{achievementCompletionPercent}%</p>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${achievementCompletionPercent}%` }} />
                    </div>
                </GlassCard>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                {recordCards.map((record) => (
                    <GlassCard key={record.label} hover>
                        <p className="text-xs uppercase tracking-widest text-white/50">{record.label}</p>
                        <p className="mt-3 text-3xl font-semibold text-white">{record.value}</p>
                    </GlassCard>
                ))}
            </div>

            <GlassCard hover>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-white/50">Performance History</p>
                        <h3 className="mt-2 text-2xl font-semibold text-white">Rank progression</h3>
                        <p className="mt-2 max-w-2xl text-sm text-white/60">Maintain momentum across Bronze, Silver, Gold, Platinum, and Mission Legend.</p>
                    </div>
                    <div className="rounded-3xl bg-white/5 px-4 py-3 text-right">
                        <p className="text-xs uppercase tracking-widest text-white/50">Current Rank</p>
                        <p className="mt-2 text-xl font-semibold text-white">{currentRank.label}</p>
                    </div>
                </div>

                <div className="mt-6 space-y-4">
                    <div className="rounded-3xl bg-white/5 p-4">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-sm text-white/60">{currentRank.label}</span>
                            <span className="text-sm font-semibold text-white">{nextRank.label}</span>
                        </div>
                        <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-gradient-to-r from-accent-teal to-accent-blue" style={{ width: `${rankProgress}%` }} />
                        </div>
                        <p className="mt-3 text-sm text-white/60">{pointsToNext > 0 ? `${pointsToNext} points needed for ${nextRank.label}` : 'You are at the top rank.'}</p>
                    </div>

                    <div className="rounded-3xl bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-widest text-white/50">Nearest Achievement</p>
                        <p className="mt-3 text-lg font-semibold text-white">{nearestAchievement?.title ?? 'All achievements unlocked'}</p>
                        <p className="mt-2 text-sm text-white/60">{nearestAchievement ? nearestAchievement.description : 'You have unlocked every achievement.'}</p>
                    </div>
                </div>
            </GlassCard>

            <div className="grid gap-4 lg:grid-cols-2">
                <GlassCard hover>
                    <h3 className="mb-4 text-lg font-semibold text-white">Unlocked Achievements</h3>
                    <div className="space-y-4">
                        {unlocked.map((achievement) => (
                            <div key={achievement.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-green/10 text-xl text-accent-green">{achievement.icon}</div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{achievement.title}</p>
                                        <p className="text-xs text-white/50">{achievement.description}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </GlassCard>

                <GlassCard hover>
                    <h3 className="mb-4 text-lg font-semibold text-white">Locked Achievements</h3>
                    <div className="space-y-4">
                        {locked.map((achievement) => (
                            <div key={achievement.id} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-xl text-white/60">{achievement.icon}</div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-white">{achievement.title}</p>
                                        <p className="text-xs text-white/50">{achievement.description}</p>
                                    </div>
                                </div>
                                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                                    <div className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple" style={{ width: `${achievement.progress}%` }} />
                                </div>
                                <p className="mt-2 text-xs text-white/50">{achievement.progress}% toward unlock</p>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            </div>
        </div>
    )
}
