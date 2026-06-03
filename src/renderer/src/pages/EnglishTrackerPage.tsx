import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { GlassCard } from '@renderer/components/ui/GlassCard'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { StatCard } from '@renderer/components/ui/StatCard'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { EmptyState } from '@renderer/components/ui/EmptyState'
import { EMPTY_ENGLISH_WEEKLY, useAppStore } from '@renderer/stores/appStore'


export function EnglishTrackerPage(): JSX.Element {

  const words = useAppStore((state) => state.vocabularyWords)
  const speaking = useAppStore((state) => state.speakingMinutes)
  const reading = useAppStore((state) => state.readingPages)

  const setWords = useAppStore((state) => state.setVocabularyWords)
  const setSpeaking = useAppStore((state) => state.setSpeakingMinutes)
  const setReading = useAppStore((state) => state.setReadingPages)

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="English Tracker" subtitle="Build vocabulary, speaking, and reading habits." />

      <div className="grid grid-cols-3 gap-6">
        <GlassCard className="flex flex-col items-center">
          <ProgressRing
            value={words}
            max={100}
            label={words.toString()}
            sublabel="Words"
            size={110}
          />
          <p className="mt-3 text-sm text-white/50">
            Vocabulary · {words} words learned
          </p>
        </GlassCard>
        <GlassCard className="flex flex-col items-center">
          <ProgressRing
            value={speaking}
            max={60}
            label={`${speaking}m`}
            sublabel="Speaking"
            size={110}
          />
          <p className="mt-3 text-sm text-white/50">
            Speaking · {speaking} min logged
          </p>
        </GlassCard>
        <GlassCard className="flex flex-col items-center">
          <ProgressRing
            value={reading}
            max={35}
            label={reading.toString()}
            sublabel="Pages"
            size={110}
          />
          <p className="mt-3 text-sm text-white/50">
            Reading · {reading} pages logged
          </p>
        </GlassCard>
      </div>
      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">
          Daily English Entry
        </h3>

        <div className="grid gap-4 md:grid-cols-3">

          <div>
            <label className="mb-2 block text-sm text-white/50">
              Vocabulary Words
            </label>

            <input
              type="number"
              value={words}
              onChange={(e) => setWords(Number(e.target.value))}
              className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/50">
              Speaking Minutes
            </label>

            <input
              type="number"
              value={speaking}
              onChange={(e) => setSpeaking(Number(e.target.value))}
              className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/50">
              Reading Pages
            </label>

            <input
              type="number"
              value={reading}
              onChange={(e) => setReading(Number(e.target.value))}
              className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-white"
            />
          </div>

        </div>
      </GlassCard>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Vocabulary"
          value={words}
          suffix="%"
          trend={`${words} words learned`}
          accent="from-accent-blue/20 to-accent-purple/20"
        />
        <StatCard
          label="Speaking"
          value={Math.round((speaking / 60) * 100)}
          suffix="%"
          trend={`${speaking} min practiced`}
          accent="from-accent-pink/20 to-accent-orange/20"
          delay={0.1}
        />
        <StatCard
          label="Reading"
          value={Math.round((reading / 35) * 100)}
          suffix="%"
          trend={`${reading} pages read`}
          accent="from-accent-green/20 to-accent-teal/20"
          delay={0.2}
        />
      </div>

      <GlassCard>
        <h3 className="mb-4 text-lg font-semibold text-white">Weekly Progress</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={EMPTY_ENGLISH_WEEKLY}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(28,28,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
            <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
            <Bar dataKey="vocab" name="Vocabulary" fill="#0A84FF" radius={[4, 4, 0, 0]} />
            <Bar dataKey="speaking" name="Speaking (min)" fill="#BF5AF2" radius={[4, 4, 0, 0]} />
            <Bar dataKey="reading" name="Reading (pages)" fill="#30D158" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GlassCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <GlassCard hover>
          <h3 className="mb-3 text-sm font-semibold text-white/70">Recent Words</h3>
          <EmptyState icon="📖" title="No words yet" description="Start learning vocabulary to build your word list." />
        </GlassCard>
        <GlassCard hover>
          <h3 className="mb-3 text-sm font-semibold text-white/70">Reading Log</h3>
          <EmptyState icon="📕" title="No reading logged" description="Log your reading sessions to track progress." />
        </GlassCard>
      </div>
    </div>
  )
}
