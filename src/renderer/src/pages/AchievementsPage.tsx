import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { SectionCard, StatCardPro } from '@renderer/components/ui/PremiumComponents'
import { useAppStore, calculateTotalXP, getCurrentRank, RANKS } from '@renderer/stores/appStore'
import { Trophy, Star, Target, CheckCircle } from 'lucide-react'

export function AchievementsPage(): JSX.Element {
    const achievements = useAppStore((state) => state.achievements)
    const appState = useAppStore()

    const unlocked = useMemo(() => achievements.filter((achievement) => achievement.unlocked), [achievements])
    const locked = useMemo(() => achievements.filter((achievement) => !achievement.unlocked), [achievements])
    const achievementCompletionPercent = achievements.length > 0 ? Math.round((unlocked.length / achievements.length) * 100) : 0

    const totalXP = calculateTotalXP(appState)
    const currentRank = getCurrentRank(totalXP)

    const nextRank = useMemo(() => {
        const idx = RANKS.findIndex((r) => r.name === currentRank.name)
        return RANKS[idx + 1] || null
    }, [currentRank])

    const rankProgress = nextRank
        ? Math.round(((totalXP - currentRank.minXP) / (nextRank.minXP - currentRank.minXP)) * 100)
        : 100

    return (
        <div className="mx-auto max-w-7xl space-y-8 pb-12">
            <PageHeader title="Achievements & Ranks" subtitle="Track your rewards, records, and XP progression." />

            <div className="grid gap-4 lg:grid-cols-4">
                <StatCardPro label="Total XP" value={totalXP} icon={Star} colorClass="text-yellow-400" />
                <StatCardPro label="Unlocked" value={unlocked.length} suffix={`/ ${achievements.length}`} icon={Trophy} colorClass="text-green-400" />
                <StatCardPro label="Locked" value={locked.length} icon={Target} colorClass="text-red-400" />
                <StatCardPro label="Completion" value={achievementCompletionPercent} suffix="%" icon={CheckCircle} colorClass="text-blue-400" />
            </div>

            <SectionCard title={<span className="flex items-center gap-2"><Trophy className="text-purple-400" size={20} /> Rank Progression</span>}>
                <div className="flex flex-col gap-8 md:flex-row md:items-center">
                    <div className="flex-1">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-white/60">Current Rank</p>
                                <h3 className={`text-3xl font-bold ${currentRank.color}`}>{currentRank.name}</h3>
                            </div>
                            {nextRank && (
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-white/60">Next Rank</p>
                                    <h3 className={`text-xl font-bold ${nextRank.color}`}>{nextRank.name}</h3>
                                </div>
                            )}
                        </div>

                        <div className="h-4 w-full overflow-hidden rounded-full bg-white/10">
                            <div className={`h-full rounded-full transition-all duration-1000 ${currentRank.bg.replace('/20', '')}`} style={{ width: `${rankProgress}%`, backgroundColor: 'currentColor' }} />
                        </div>

                        {nextRank && (
                            <p className="mt-3 text-sm text-white/60">{nextRank.minXP - totalXP} XP needed to rank up.</p>
                        )}
                    </div>

                    <div className="hidden md:flex h-32 w-32 items-center justify-center rounded-full border-4 bg-white/5 border-white/10 text-6xl shadow-2xl">
                        {currentRank.name === 'Legendary' ? '👑' : currentRank.name === 'Elite' ? '⚡' : currentRank.name === 'Focused' ? '🎯' : currentRank.name === 'Consistent' ? '🔥' : '🌱'}
                    </div>
                </div>
            </SectionCard>

            <div className="space-y-6">
                <SectionCard title="Unlocked Achievements">
                    {unlocked.length === 0 ? (
                        <p className="text-sm text-white/50">No achievements unlocked yet. Keep working on your goals!</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {unlocked.map((achievement, i) => (
                                <motion.div
                                    key={achievement.id}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="group relative overflow-hidden rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5 shadow-[0_0_15px_rgba(234,179,8,0.1)] transition-all hover:bg-yellow-500/20"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-yellow-500/20 text-2xl drop-shadow-md">
                                            {achievement.icon}
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-bold text-yellow-400">{achievement.title}</h4>
                                            <p className="text-xs text-yellow-500/70 mt-1">{achievement.description}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </SectionCard>

                <SectionCard title="Locked Achievements">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {locked.map((achievement, i) => (
                            <motion.div
                                key={achievement.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 grayscale transition-all hover:grayscale-0"
                            >
                                <div className="flex items-center gap-4 opacity-50">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl">
                                        {achievement.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-bold text-white/80">{achievement.title}</h4>
                                        <p className="text-xs text-white/50 mt-1">{achievement.description}</p>
                                    </div>
                                </div>
                                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                    <div className="h-full rounded-full bg-white/40" style={{ width: `${achievement.progress}%` }} />
                                </div>
                                <p className="mt-2 text-right text-xs text-white/40">{achievement.progress}%</p>
                            </motion.div>
                        ))}
                    </div>
                </SectionCard>
            </div>
        </div>
    )
}
