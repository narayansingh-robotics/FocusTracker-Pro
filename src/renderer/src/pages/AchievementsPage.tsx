import { motion } from 'framer-motion'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore } from '@renderer/stores/appStore'

export function AchievementsPage(): JSX.Element {
    const achievements = useAppStore((state) => state.achievements)
    const currentStreak = useAppStore((state) => state.currentStreak)
    const longestStreak = useAppStore((state) => state.longestStreak)

    const unlocked = achievements.filter((achievement) => achievement.unlocked)
    const locked = achievements.filter((achievement) => !achievement.unlocked)

    return (
        <div className="mx-auto max-w-7xl space-y-8">
            <PageHeader title="Achievements" subtitle="Your milestones, unlocks, and progression status." />

            <div className="grid gap-4 lg:grid-cols-3">
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-wider text-white/50">Unlocked</p>
                    <h3 className="mt-3 text-3xl font-bold text-white">{unlocked.length}</h3>
                    <p className="mt-2 text-sm text-white/60">Achievements earned</p>
                </GlassCard>
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-wider text-white/50">Current Streak</p>
                    <h3 className="mt-3 text-3xl font-bold text-white">{currentStreak} days</h3>
                    <p className="mt-2 text-sm text-white/60">Active productivity streak</p>
                </GlassCard>
                <GlassCard hover>
                    <p className="text-xs uppercase tracking-wider text-white/50">Longest Streak</p>
                    <h3 className="mt-3 text-3xl font-bold text-white">{longestStreak} days</h3>
                    <p className="mt-2 text-sm text-white/60">Best run so far</p>
                </GlassCard>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {achievements.map((achievement) => (
                    <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <GlassCard hover>
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm uppercase tracking-wider text-white/50">{achievement.title}</p>
                                    <p className="mt-2 text-sm text-white/70">{achievement.description}</p>
                                </div>
                                <div className={`rounded-full px-3 py-1 text-xs font-semibold ${achievement.unlocked ? 'bg-accent-green/10 text-accent-green' : 'bg-white/5 text-white/50'}`}>
                                    {achievement.unlocked ? 'Unlocked' : 'Locked'}
                                </div>
                            </div>

                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-purple"
                                    style={{ width: `${achievement.progress}%` }}
                                />
                            </div>
                            <p className="mt-2 text-xs text-white/50">Progress: {achievement.progress}%</p>
                        </GlassCard>
                    </motion.div>
                ))}
            </div>

            <GlassCard hover>
                <h3 className="mb-4 text-lg font-semibold text-white">Achievement Stats</h3>
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-wider text-white/50">Total Rewards</p>
                        <p className="mt-3 text-2xl font-bold text-white">{achievements.length}</p>
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-wider text-white/50">Locked</p>
                        <p className="mt-3 text-2xl font-bold text-white">{locked.length}</p>
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-wider text-white/50">Unlocked Rate</p>
                        <p className="mt-3 text-2xl font-bold text-white">{achievements.length > 0 ? Math.round((unlocked.length / achievements.length) * 100) : 0}%</p>
                    </div>
                </div>
            </GlassCard>
        </div>
    )
}
