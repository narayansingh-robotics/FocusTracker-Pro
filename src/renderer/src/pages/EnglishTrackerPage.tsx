import { useState, useMemo } from 'react'
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { useAppStore, calculateFluencyScore } from '@renderer/stores/appStore'
import { SectionCard, EmptyStateCard, ResetButton, ProgressCard } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, BookOpen, Mic, Book, Zap, BrainCircuit, Briefcase, Trash2, CheckCircle, Search, Filter, Star } from 'lucide-react'

const ROADMAP_CATEGORIES = {
  'Foundation': ['Learn 500 Words', 'Learn 1000 Words', 'Build Reading Habit'],
  'Communication': ['Speak 15 Minutes Daily', 'Speak 30 Minutes Daily', 'Conversation Practice'],
  'Professional English': ['Interview Questions', 'Presentation Skills', 'Business Communication'],
  'Advanced Fluency': ['Public Speaking', 'Debate Skills', 'Advanced Vocabulary']
}

export function EnglishTrackerPage(): JSX.Element {
  const appState = useAppStore()
  const {
    vocabularyWords,
    speakingMinutes,
    readingPages,
    vocabList,
    readingLogs,
    speakingLogs,
    englishRoadmap,
    addVocabWord,
    deleteVocabWord,
    addReadingLog,
    deleteReadingLog,
    addSpeakingLog,
    deleteSpeakingLog,
    toggleEnglishRoadmap, englishStreak,
    resetEnglish,
    achievements
  } = appState

  const [showResetModal, setShowResetModal] = useState(false)

  // --- Form States ---
  const [quickVocab, setQuickVocab] = useState({ word: '', translation: '', category: 'Daily Life' })
  const [quickSpeak, setQuickSpeak] = useState({ topic: '', duration: 15 })
  const [quickRead, setQuickRead] = useState({ title: '', pages: 5 })

  const [showVocabForm, setShowVocabForm] = useState(false)
  const [vocabForm, setVocabForm] = useState({ word: '', translation: '', category: 'Daily Life' })
  const [showSpeakingForm, setShowSpeakingForm] = useState(false)
  const [speakingForm, setSpeakingForm] = useState({ topic: '', duration: 15 })
  const [showReadingForm, setShowReadingForm] = useState(false)
  const [readingForm, setReadingForm] = useState({ title: '', pages: 10 })

  // --- Vault States ---
  const [vocabSearch, setVocabSearch] = useState('')
  const [vocabFilter, setVocabFilter] = useState('All')

  // --- Advanced Calculations ---
  const totalRoadmapItems = 12
  const completedRoadmapItems = englishRoadmap ? Object.values(englishRoadmap).filter(Boolean).length : 0
  const roadmapProgress = Math.round((completedRoadmapItems / totalRoadmapItems) * 100)

  const getDateNDaysAgo = (days: number): string => {
    const d = new Date()
    d.setDate(d.getDate() - days)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  // --- Time-based Aggregations ---
  const oneWeekAgo = getDateNDaysAgo(7)
  const oneMonthAgo = getDateNDaysAgo(30)

  const weeklyVocab = vocabList.filter(v => v.date.slice(0, 10) >= oneWeekAgo).length
  const monthlyVocab = vocabList.filter(v => v.date.slice(0, 10) >= oneMonthAgo).length
  const vocabMastery = Math.min(100, Math.round((vocabularyWords / 1000) * 100))

  const weeklySpeaking = speakingLogs.filter(s => s.date.slice(0, 10) >= oneWeekAgo).reduce((acc, s) => acc + s.duration, 0)
  const longestSpeakingSession = speakingLogs.length > 0 ? Math.max(...speakingLogs.map(s => s.duration)) : 0
  const weeklySpeakingAvg = Math.round(weeklySpeaking / 7)

  const booksLogged = new Set(readingLogs.map(r => r.title)).size
  const readingSessions = readingLogs.length
  const weeklyReading = readingLogs.filter(r => r.date.slice(0, 10) >= oneWeekAgo).reduce((acc, r) => acc + r.pages, 0)

  const fluencyScore = calculateFluencyScore(appState)
  const level = fluencyScore < 20 ? 'A1 Beginner' : fluencyScore < 40 ? 'A2 Elementary' : fluencyScore < 60 ? 'B1 Intermediate' : fluencyScore < 80 ? 'B2 Upper Int.' : fluencyScore < 95 ? 'C1 Advanced' : 'C2 Fluent'

  const speakingConfidence = Math.min(100, Math.round(
    (Math.min(speakingMinutes / 500, 1) * 60) +
    (Math.min(weeklySpeaking / 60, 1) * 40)
  ))

  const interviewReadiness = Math.min(100, Math.round(
    (Math.min(speakingMinutes / 300, 1) * 30) +
    (Math.min(vocabularyWords / 500, 1) * 40) +
    (Math.min(readingPages / 300, 1) * 30)
  ))

  const interviewLevel = interviewReadiness < 40 ? 'Beginner' : interviewReadiness < 70 ? 'Developing' : interviewReadiness < 90 ? 'Job Ready' : 'Strong Candidate'

  const missingAreas: string[] = []
  if (vocabularyWords < 500) missingAreas.push("Core Vocabulary")
  if (speakingMinutes < 150) missingAreas.push("Speaking Practice")
  if (!englishRoadmap || !englishRoadmap['Interview Questions']) missingAreas.push("Interview Preparation")
  if (!englishRoadmap || !englishRoadmap['Business Communication']) missingAreas.push("Business Communication")

  // --- AI Coach Logic ---
  let aiRecommendation = ""
  if (vocabularyWords < 50) {
    aiRecommendation = "Vocabulary is the foundation of fluency. Focus on learning your first 50 words this week."
  } else if (speakingMinutes < 60) {
    aiRecommendation = "You are strong in reading but behind in speaking. Focus on conversation practice this week."
  } else if (interviewReadiness < 70) {
    aiRecommendation = "Improve your interview readiness by increasing speaking consistency and learning professional vocabulary."
  } else {
    aiRecommendation = "Your English communication skills are excellent! Keep up the daily reading and speaking habits."
  }

  // --- Vault Filters ---
  const filteredVocab = useMemo(() => {
    return vocabList
      .filter(v => vocabFilter === 'All' || v.category === vocabFilter)
      .filter(v => v.word.toLowerCase().includes(vocabSearch.toLowerCase()) || v.translation.toLowerCase().includes(vocabSearch.toLowerCase()))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [vocabList, vocabSearch, vocabFilter])

  const sortedReading = useMemo(() => [...readingLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [readingLogs])
  const sortedSpeaking = useMemo(() => [...speakingLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [speakingLogs])

  // --- Analytics Charts ---
  const chartData = useMemo(() => {
    const days: { date: string; vocab: number; reading: number; speaking: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dayVocab = vocabList.filter(v => {
        const vd = new Date(v.date)
        return vd.getFullYear() === d.getFullYear() && vd.getMonth() === d.getMonth() && vd.getDate() === d.getDate()
      }).length
      const dayRead = readingLogs.filter(r => {
        const rd = new Date(r.date)
        return rd.getFullYear() === d.getFullYear() && rd.getMonth() === d.getMonth() && rd.getDate() === d.getDate()
      }).reduce((sum, r) => sum + r.pages, 0)
      const daySpeak = speakingLogs.filter(s => {
        const sd = new Date(s.date)
        return sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth() && sd.getDate() === d.getDate()
      }).reduce((sum, s) => sum + s.duration, 0)
      days.push({
        date: d.toLocaleDateString('en-US', { weekday: 'short' }),
        vocab: dayVocab,
        reading: dayRead,
        speaking: daySpeak
      })
    }
    return days
  }, [vocabList, readingLogs, speakingLogs])

  const getVocabColor = (category: string) => {
    if (category === 'Technology') return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
    if (category === 'Business') return 'text-orange-400 bg-orange-400/10 border-orange-400/20'
    if (category === 'Academic') return 'text-purple-400 bg-purple-400/10 border-purple-400/20'
    if (category === 'Interview Vocabulary') return 'text-green-400 bg-green-400/10 border-green-400/20'
    return 'text-white/70 bg-white/5 border-white/10'
  }

  const englishAchievements = useMemo(() => achievements.filter(a => ['first-word', 'fifty-words', 'hundred-vocab', 'five-hundred-vocab', 'reading-warrior', 'speaking-master', 'fluency-expert'].includes(a.id)), [achievements])

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <PageHeader title="English Command Center Pro" subtitle="Your premium language learning & communication operating system." />
        <ResetButton onClick={() => setShowResetModal(true)} />
      </div>

      {/* SECTION 1 - HERO COMMAND CENTER */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
        <SectionCard className="border-blue-500/20 bg-gradient-to-br from-blue-900/30 to-purple-900/30 flex flex-col justify-center">
          <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.35em] text-blue-400 font-bold">Fluency Engine</p>
              <h1 className="text-4xl md:text-5xl font-black text-white">{level}</h1>
              <div className="flex gap-4">
                <div className="bg-black/20 rounded-lg px-4 py-2 border border-white/5">
                  <p className="text-xs text-white/50 uppercase">Learning Streak</p>
                  <p className="text-xl font-bold text-orange-400">{englishStreak} <span className="text-sm">Days</span></p>
                </div>
                <div className="bg-black/20 rounded-lg px-4 py-2 border border-white/5">
                  <p className="text-xs text-white/50 uppercase">Interview Ready</p>
                  <p className="text-xl font-bold text-green-400">{interviewReadiness}%</p>
                </div>
              </div>
            </div>
            <div className="flex justify-center w-full md:w-auto">
              <ProgressRing value={fluencyScore} label={`${fluencyScore}`} sublabel="Score" size={160} strokeWidth={12} />
            </div>
          </div>
        </SectionCard>

        {/* SECTION 3 - AI ENGLISH COACH */}
        <SectionCard className="flex flex-col justify-center">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400"><BrainCircuit size={28} /></div>
            <div>
              <h3 className="text-lg font-semibold text-white">AI English Coach</h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">{aiRecommendation}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      {/* SECTION 2 - DAILY ENGLISH MISSION */}
      <SectionCard title={<span className="flex items-center gap-2"><Zap className="text-yellow-400" size={20} /> Daily English Mission</span>}>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
            <p className="text-xs text-white/50 uppercase font-bold mb-3 flex items-center gap-2"><BookOpen size={14} /> Log Vocabulary</p>
            <div className="space-y-2">
              <input value={quickVocab.word} onChange={e => setQuickVocab({ ...quickVocab, word: e.target.value })} placeholder="Word" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <input value={quickVocab.translation} onChange={e => setQuickVocab({ ...quickVocab, translation: e.target.value })} placeholder="Meaning" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <button onClick={() => { if (!quickVocab.word) return; addVocabWord(quickVocab.word, quickVocab.translation, quickVocab.category); setQuickVocab({ word: '', translation: '', category: 'Daily Life' }); }} className="w-full bg-blue-500 text-white font-bold text-sm py-2 rounded-lg hover:bg-blue-400 transition">Save Word</button>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
            <p className="text-xs text-white/50 uppercase font-bold mb-3 flex items-center gap-2"><Mic size={14} /> Log Speaking</p>
            <div className="space-y-2">
              <input value={quickSpeak.topic} onChange={e => setQuickSpeak({ ...quickSpeak, topic: e.target.value })} placeholder="Topic" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <input type="number" value={quickSpeak.duration} onChange={e => setQuickSpeak({ ...quickSpeak, duration: Number(e.target.value) })} placeholder="Minutes" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <button onClick={() => { if (!quickSpeak.topic) return; addSpeakingLog(quickSpeak.topic, quickSpeak.duration); setQuickSpeak({ topic: '', duration: 15 }); }} className="w-full bg-pink-500 text-white font-bold text-sm py-2 rounded-lg hover:bg-pink-400 transition">Save Session</button>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
            <p className="text-xs text-white/50 uppercase font-bold mb-3 flex items-center gap-2"><Book size={14} /> Log Reading</p>
            <div className="space-y-2">
              <input value={quickRead.title} onChange={e => setQuickRead({ ...quickRead, title: e.target.value })} placeholder="Book / Article" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <input type="number" value={quickRead.pages} onChange={e => setQuickRead({ ...quickRead, pages: Number(e.target.value) })} placeholder="Pages" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
              <button onClick={() => { if (!quickRead.title) return; addReadingLog(quickRead.title, quickRead.pages); setQuickRead({ title: '', pages: 5 }); }} className="w-full bg-green-500 text-white font-bold text-sm py-2 rounded-lg hover:bg-green-400 transition">Save Reading</button>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* SECTION 9 - ANALYTICS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SectionCard title={<span className="text-sm font-bold text-white/70">Vocab Trend</span>}>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs><linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff20', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="vocab" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#vGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title={<span className="text-sm font-bold text-white/70">Speaking Trend</span>}>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs><linearGradient id="sGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ec4899" stopOpacity={0.3} /><stop offset="95%" stopColor="#ec4899" stopOpacity={0} /></linearGradient></defs>
                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff20', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="speaking" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#sGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
        <SectionCard title={<span className="text-sm font-bold text-white/70">Reading Trend</span>}>
          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs><linearGradient id="rGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient></defs>
                <Tooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff20', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="reading" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#rGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      {/* SECTION 4 - VOCABULARY VAULT */}
      <SectionCard className="flex flex-col" title={
        <div className="flex w-full items-center justify-between">
          <span className="flex items-center gap-2"><BookOpen className="text-blue-400" size={20} /> Vocabulary Vault</span>
          <button onClick={() => setShowVocabForm(!showVocabForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
            {showVocabForm ? 'Cancel' : '+ Add Word'}
          </button>
        </div>
      }>
        <div className="flex flex-col md:flex-row gap-4 mb-6 pb-6 border-b border-white/10 items-center justify-between">
          <div className="flex items-center gap-6">
            <div><p className="text-xs text-white/50 uppercase">Total</p><p className="text-xl font-bold text-white">{vocabularyWords}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Weekly</p><p className="text-xl font-bold text-blue-400">+{weeklyVocab}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Monthly</p><p className="text-xl font-bold text-purple-400">+{monthlyVocab}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Mastery</p><p className="text-xl font-bold text-green-400">{vocabMastery}%</p></div>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
              <input value={vocabSearch} onChange={e => setVocabSearch(e.target.value)} placeholder="Search..." className="w-full bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-blue-500 outline-none" />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" size={14} />
              <select value={vocabFilter} onChange={e => setVocabFilter(e.target.value)} className="bg-black/40 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:border-blue-500 outline-none appearance-none w-32">
                <option value="All">All</option>
                <option value="Technology">Technology</option>
                <option value="Business">Business</option>
                <option value="Academic">Academic</option>
                <option value="Interview Vocabulary">Interview</option>
                <option value="Daily Life">Daily Life</option>
              </select>
            </div>
          </div>
        </div>

        {showVocabForm && (
          <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
            <input value={vocabForm.word} onChange={(e) => setVocabForm({ ...vocabForm, word: e.target.value })} placeholder="New Word" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
            <input value={vocabForm.translation} onChange={(e) => setVocabForm({ ...vocabForm, translation: e.target.value })} placeholder="Translation or meaning" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
            <select value={vocabForm.category} onChange={(e) => setVocabForm({ ...vocabForm, category: e.target.value })} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none">
              <option value="Daily Life">Daily Life</option>
              <option value="Technology">Technology</option>
              <option value="Business">Business</option>
              <option value="Academic">Academic</option>
              <option value="Interview Vocabulary">Interview Vocabulary</option>
            </select>
            <button onClick={() => { if (!vocabForm.word.trim()) return; addVocabWord(vocabForm.word, vocabForm.translation, vocabForm.category); setVocabForm({ word: '', translation: '', category: 'Daily Life' }); setShowVocabForm(false); }} className="rounded-lg bg-blue-500 py-2 text-sm font-bold text-white transition hover:bg-blue-400">Save Word</button>
          </div>
        )}

        {vocabList.length === 0 && !showVocabForm ? (
          <EmptyStateCard
            icon="📖"
            title="No words added yet"
            description="Start building your professional vocabulary."
            action={<div className="mt-4 flex flex-wrap justify-center gap-2">
              {['Consistency', 'Discipline', 'Confidence', 'Innovation', 'Communication'].map(w => (
                <button key={w} className="btn-ghost text-xs py-1" onClick={() => { setVocabForm({ word: w, translation: '', category: 'Business' }); setShowVocabForm(true); }}>+ {w}</button>
              ))}
            </div>}
          />
        ) : filteredVocab.length === 0 && !showVocabForm ? (
          <div className="py-12 text-center text-sm text-white/50">No words match your search.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-y-auto max-h-[400px] pr-2">
            {filteredVocab.map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group transition hover:bg-white/[0.05]">
                <div>
                  <h4 className="text-sm font-bold text-white">{v.word}</h4>
                  <p className="text-xs text-white/50">{v.translation}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-2 py-0.5 rounded border text-[9px] uppercase font-bold tracking-wider ${getVocabColor(v.category || 'Daily Life')}`}>{v.category || 'Daily Life'}</span>
                  <button onClick={() => deleteVocabWord(v.id)} className="text-white/30 hover:text-red-400 transition opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* SECTION 6 & 5 - SPEAKING & READING */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard className="flex flex-col" title={
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2"><Mic className="text-pink-400" size={20} /> Speaking Command Center</span>
            <button onClick={() => setShowSpeakingForm(!showSpeakingForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
              {showSpeakingForm ? 'Cancel' : '+ Log Session'}
            </button>
          </div>
        }>
          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-white/10">
            <div><p className="text-xs text-white/50 uppercase">Total</p><p className="text-xl font-bold text-white">{speakingMinutes}m</p></div>
            <div><p className="text-xs text-white/50 uppercase">Wk Avg</p><p className="text-xl font-bold text-pink-400">{weeklySpeakingAvg}m</p></div>
            <div><p className="text-xs text-white/50 uppercase">Longest</p><p className="text-xl font-bold text-green-400">{longestSpeakingSession}m</p></div>
          </div>

          {showSpeakingForm && (
            <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
              <input value={speakingForm.topic} onChange={(e) => setSpeakingForm({ ...speakingForm, topic: e.target.value })} placeholder="Topic (e.g. Interview Intro)" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <input type="number" min={1} value={speakingForm.duration} onChange={(e) => setSpeakingForm({ ...speakingForm, duration: Number(e.target.value) })} placeholder="Minutes" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <button onClick={() => { if (!speakingForm.topic.trim()) return; addSpeakingLog(speakingForm.topic, speakingForm.duration); setSpeakingForm({ topic: '', duration: 15 }); setShowSpeakingForm(false); }} className="rounded-lg bg-pink-500 py-2 text-sm font-bold text-white transition hover:bg-pink-400">Save Session</button>
            </div>
          )}

          {speakingLogs.length === 0 && !showSpeakingForm ? (
            <EmptyStateCard
              icon="🗣️"
              title="No speaking sessions yet"
              description="Log your first speaking practice to build confidence."
              action={<div className="mt-4 flex flex-wrap justify-center gap-2"><button className="btn-ghost text-xs py-1" onClick={() => { setSpeakingForm({ topic: 'Interview Intro', duration: 15 }); setShowSpeakingForm(true); }}>+ Interview Intro</button></div>}
            />
          ) : sortedSpeaking.length === 0 && !showSpeakingForm ? (
            <div className="py-12 text-center text-sm text-white/50">No speaking logs found.</div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2">
              {sortedSpeaking.slice(0, 10).map((s) => (
                <div key={s.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group transition hover:bg-white/[0.05]">
                  <div>
                    <h4 className="text-sm font-bold text-white">{s.topic}</h4>
                    <p className="text-xs text-white/50">{new Date(s.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-pink-400">{s.duration} min</span>
                    <button onClick={() => deleteSpeakingLog(s.id)} className="text-white/30 hover:text-red-400 transition opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard className="flex flex-col" title={
          <div className="flex w-full items-center justify-between">
            <span className="flex items-center gap-2"><Book className="text-green-400" size={20} /> Reading Library</span>
            <button onClick={() => setShowReadingForm(!showReadingForm)} className="text-sm font-normal text-blue-400 hover:text-blue-300">
              {showReadingForm ? 'Cancel' : '+ Log Reading'}
            </button>
          </div>
        }>
          <div className="flex items-center gap-6 mb-6 pb-6 border-b border-white/10">
            <div><p className="text-xs text-white/50 uppercase">Pages</p><p className="text-xl font-bold text-white">{readingPages}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Books</p><p className="text-xl font-bold text-green-400">{booksLogged}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Sessions</p><p className="text-xl font-bold text-purple-400">{readingSessions}</p></div>
            <div><p className="text-xs text-white/50 uppercase">Weekly</p><p className="text-xl font-bold text-blue-400">{weeklyReading}p</p></div>
          </div>

          {showReadingForm && (
            <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-4 border border-white/10">
              <input value={readingForm.title} onChange={(e) => setReadingForm({ ...readingForm, title: e.target.value })} placeholder="Article or Book Title" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <input type="number" min={1} value={readingForm.pages} onChange={(e) => setReadingForm({ ...readingForm, pages: Number(e.target.value) })} placeholder="Pages read" className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none" />
              <button onClick={() => { if (!readingForm.title.trim()) return; addReadingLog(readingForm.title, readingForm.pages); setReadingForm({ title: '', pages: 5 }); setShowReadingForm(false); }} className="rounded-lg bg-green-500 py-2 text-sm font-bold text-white transition hover:bg-green-400">Save Log</button>
            </div>
          )}

          {readingLogs.length === 0 && !showReadingForm ? (
            <EmptyStateCard
              icon="📚"
              title="No reading logged"
              description="Log your reading to improve comprehension."
              action={<div className="mt-4 flex flex-wrap justify-center gap-2">
                {['Technology', 'AI', 'Business', 'Productivity'].map(t => (
                  <button key={t} className="btn-ghost text-xs py-1" onClick={() => { setReadingForm({ title: `${t} Article`, pages: 5 }); setShowReadingForm(true); }}>+ {t}</button>
                ))}
              </div>}
            />
          ) : sortedReading.length === 0 && !showReadingForm ? (
            <div className="py-12 text-center text-sm text-white/50">No reading logs found.</div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2">
              {sortedReading.slice(0, 10).map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between group transition hover:bg-white/[0.05]">
                  <div>
                    <h4 className="text-sm font-bold text-white">{r.title}</h4>
                    <p className="text-xs text-white/50">{new Date(r.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-green-400">{r.pages} pgs</span>
                    <button onClick={() => deleteReadingLog(r.id)} className="text-white/30 hover:text-red-400 transition opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title={<span className="flex items-center gap-2"><Briefcase className="text-green-400" size={20} /> Interview Readiness Engine</span>}>
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="flex justify-center w-full md:w-auto">
            <ProgressRing value={interviewReadiness} label={`${interviewReadiness}%`} sublabel="Ready" size={160} strokeWidth={12} />
          </div>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <ProgressCard title="Speaking Confidence" progress={speakingConfidence} colorClass="from-green-500 to-emerald-500" />
            <ProgressCard title="Professional Vocab" progress={vocabMastery} colorClass="from-blue-500 to-cyan-500" />
            <div className="p-4 bg-white/5 rounded-xl border border-white/5 flex flex-col justify-center items-center">
              <span className="text-xs uppercase text-white/50 tracking-wider">Current Status</span>
              <p className={`text-xl font-bold mt-1 ${interviewReadiness >= 90 ? 'text-green-400' : interviewReadiness >= 70 ? 'text-blue-400' : 'text-orange-400'}`}>{interviewLevel}</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-xs uppercase text-white/50 tracking-wider">Missing Areas</span>
              <ul className="mt-2 space-y-1">
                {missingAreas.length > 0 ? missingAreas.map(m => <li key={m} className="text-sm text-red-400">• {m}</li>) : <li className="text-sm text-green-400">None! You are fully prepared.</li>}
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title={<span className="flex items-center gap-2"><BookOpen className="text-purple-400" size={20} /> Professional Roadmap System</span>}>
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-white/60">{completedRoadmapItems} of {totalRoadmapItems} milestones complete</span>
            <span className="font-semibold text-purple-300">{roadmapProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500" style={{ width: `${roadmapProgress}%` }} />
          </div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {Object.entries(ROADMAP_CATEGORIES).map(([category, skills]) => (
            <div key={category}>
              <h4 className="text-sm font-bold text-white/80 mb-4 tracking-wide">{category}</h4>
              <div className="space-y-3">
                {skills.map(skill => (
                  <label key={skill} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors border ${englishRoadmap[skill] ? 'bg-green-500 border-green-500 text-black' : 'border-white/20 bg-black/20 group-hover:border-white/40'}`}>
                      {englishRoadmap[skill] && <CheckCircle size={14} strokeWidth={3} />}
                    </div>
                    <span className={`text-sm transition-colors ${englishRoadmap[skill] ? 'text-white/40 line-through' : 'text-white/70 group-hover:text-white'}`}>{skill}</span>
                    <input type="checkbox" className="hidden" checked={!!englishRoadmap[skill]} onChange={() => toggleEnglishRoadmap(skill)} />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* SECTION 8 - ACHIEVEMENTS */}
      <SectionCard title={<span className="flex items-center gap-2"><Star className="text-yellow-400" size={20} /> English Achievements</span>}>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {englishAchievements.map(a => (
            <div key={a.id} className={`p-4 rounded-2xl border text-center transition-all ${a.unlocked ? 'bg-yellow-500/10 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : 'bg-white/5 border-white/5 grayscale opacity-50'}`}>
              <div className="text-3xl mb-2">{a.icon}</div>
              <p className={`text-xs font-bold ${a.unlocked ? 'text-yellow-400' : 'text-white/60'}`}>{a.title}</p>
            </div>
          ))}
        </div>
      </SectionCard>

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
