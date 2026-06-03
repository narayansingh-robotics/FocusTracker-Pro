import { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { EMPTY_ENGLISH_WEEKLY, useAppStore } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ResetButton } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, BookOpen, Mic, Book } from 'lucide-react'


export function EnglishTrackerPage(): JSX.Element {
  const [showResetModal, setShowResetModal] = useState(false)

  const words = useAppStore((state) => state.vocabularyWords)
  const speaking = useAppStore((state) => state.speakingMinutes)
  const reading = useAppStore((state) => state.readingPages)

  const setWords = useAppStore((state) => state.setVocabularyWords)
  const setSpeaking = useAppStore((state) => state.setSpeakingMinutes)
  const setReading = useAppStore((state) => state.setReadingPages)
  const resetEnglish = useAppStore((state) => state.resetEnglish)

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="English Tracker" subtitle="Build vocabulary, speaking, and reading habits." />
        <ResetButton onClick={() => setShowResetModal(true)} />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <SectionCard className="flex flex-col items-center">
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
        </SectionCard>
        <SectionCard className="flex flex-col items-center">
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
        </SectionCard>
        <SectionCard className="flex flex-col items-center">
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
        </SectionCard>
      </div>
      <SectionCard title="Daily English Entry">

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
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCardPro
          label="Vocabulary"
          value={words}
          icon={BookOpen} colorClass="text-blue-500"
        />
        <StatCardPro
          label="Speaking"
          value={Math.round((speaking / 60) * 100)}
          suffix="%"
          icon={Mic} colorClass="text-pink-500"
        />
        <StatCardPro
          label="Reading"
          value={Math.round((reading / 35) * 100)}
          suffix="%"
          icon={Book} colorClass="text-green-500"
        />
      </div>

      <SectionCard title="Weekly Progress">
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
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2">
        <SectionCard title="Recent Words">
          <EmptyStateCard icon="📖" title="No words yet" description="Start learning vocabulary to build your word list." />
        </SectionCard>
        <SectionCard title="Reading Log">
          <EmptyStateCard icon="📕" title="No reading logged" description="Log your reading sessions to track progress." />
        </SectionCard>
      </div>

      {/* Universal Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset English Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset your English progress? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={() => { resetEnglish(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
