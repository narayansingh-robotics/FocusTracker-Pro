import { useState, useMemo } from 'react'
import { useAppStore, type Workout, RANKS, getCurrentRank, calculateTotalXP } from '@renderer/stores/appStore'
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts'
import { Activity, Flame, Droplets, Trophy, Target, TrendingUp, Plus, Award, Star, Zap, Dumbbell, History, AlertTriangle } from 'lucide-react'
import { SectionCard, StatCardPro, ResetButton } from '@renderer/components/ui/PremiumComponents'

export function FitnessTrackerPage(): JSX.Element {
  const appState = useAppStore()
  const {
    workouts,
    hydrationGlasses,
    hydrationTarget,
    fitnessStreak,
    bodyMetrics,
    bodyMetricHistory,
    addWorkout,
    completeFitnessSession,
    addHydrationGlass,
    removeHydrationGlass,
    addBodyMetricEntry,
    resetFitness
  } = appState

  // --- UI STATE ---
  const [isLoggingWorkout, setIsLoggingWorkout] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)
  const [workoutForm, setWorkoutForm] = useState({
    name: '',
    category: 'Strength' as Workout['category'],
    duration: '',
    intensity: 'medium' as Workout['intensity'],
    notes: ''
  })
  const [metricsForm, setMetricsForm] = useState({
    weight: bodyMetrics.weight || '',
    chest: bodyMetrics.chest || '',
    waist: bodyMetrics.waist || '',
    arms: bodyMetrics.arms || '',
    thighs: bodyMetrics.thighs || '',
    bodyFat: bodyMetrics.bodyFat || ''
  })

  // --- XP ENGINE & RANKS ---
  const totalXP = useMemo(() => calculateTotalXP(appState), [appState])
  const currentRank = useMemo(() => getCurrentRank(totalXP), [totalXP])

  const nextRank = useMemo(() => {
    const idx = RANKS.findIndex((r) => r.name === currentRank.name)
    return RANKS[idx + 1] || null
  }, [currentRank])

  // --- ANALYTICS ---
  const weeklyData = useMemo(() => {
    const data: { name: string; dateStr: string; duration: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      data.push({
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateStr: d.toISOString().slice(0, 10),
        duration: 0
      })
    }
    workouts.forEach((w) => {
      const wDate = w.date.slice(0, 10)
      const day = data.find((d) => d.dateStr === wDate)
      if (day) day.duration += w.duration
    })
    return data
  }, [workouts])

  const sortedWorkouts = useMemo(() => {
    return [...workouts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [workouts])

  const weightTrendData = useMemo(() => {
    return [...bodyMetricHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(entry => ({
      dateStr: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      weight: entry.weight
    }))
  }, [bodyMetricHistory])

  // --- AI COACH INSIGHTS ---
  const aiInsights = useMemo(() => {
    const recentWorkouts = workouts.filter((w) => new Date(w.date).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000)
    const isHydrated = hydrationGlasses >= hydrationTarget
    const strengths: string[] = []
    const improvements: string[] = []

    if (recentWorkouts.length >= 3) strengths.push('Consistent workout routine this week')
    else improvements.push('Try to schedule at least 3 workouts this week')

    if (isHydrated) strengths.push('Great job hitting your hydration goal today!')
    else improvements.push(`You are ${hydrationTarget - hydrationGlasses} glasses away from your water goal`)

    if (fitnessStreak > 3) strengths.push(`Awesome ${fitnessStreak}-day streak!`)
    else improvements.push('Keep exercising daily to build your consistency streak')

    const score = Math.min(100, Math.round(recentWorkouts.length * 20 + (isHydrated ? 20 : 0) + fitnessStreak * 5))
    return { strengths, improvements, score }
  }, [workouts, hydrationGlasses, hydrationTarget, fitnessStreak])

  // --- ACHIEVEMENTS ---
  const fitnessAchievements = useMemo(() => {
    return [
      { id: 'first', title: 'First Workout', description: 'Log your first workout', unlocked: workouts.length > 0, progress: workouts.length > 0 ? 100 : 0 },
      { id: 'streak', title: '7 Day Streak', description: 'Reach a 7 day streak', unlocked: fitnessStreak >= 7, progress: Math.min(100, (fitnessStreak / 7) * 100) },
      { id: 'hydro', title: 'Hydration Master', description: 'Hit your daily water goal', unlocked: hydrationGlasses >= hydrationTarget, progress: Math.min(100, (hydrationGlasses / Math.max(hydrationTarget, 1)) * 100) },
      { id: 'champ', title: 'Consistency Champion', description: 'Achieve 80%+ Consistency Score', unlocked: aiInsights.score >= 80, progress: Math.min(100, (aiInsights.score / 80) * 100) }
    ]
  }, [workouts.length, fitnessStreak, hydrationGlasses, hydrationTarget, aiInsights.score])

  // --- HANDLERS ---
  const handleLogWorkout = (): void => {
    if (!workoutForm.name || !workoutForm.duration) return
    addWorkout(workoutForm.name, workoutForm.category, Number(workoutForm.duration), workoutForm.intensity, workoutForm.notes)
    completeFitnessSession() // Integrates global store Streaks Logic
    setIsLoggingWorkout(false)
    setWorkoutForm({ name: '', category: 'Strength', duration: '', intensity: 'medium', notes: '' })
  }

  const handleSaveMetrics = (): void => {
    addBodyMetricEntry({
      weight: Number(metricsForm.weight) || 0,
      height: bodyMetrics.height,
      chest: metricsForm.chest ? Number(metricsForm.chest) : undefined,
      waist: metricsForm.waist ? Number(metricsForm.waist) : undefined,
      arms: metricsForm.arms ? Number(metricsForm.arms) : undefined,
      thighs: metricsForm.thighs ? Number(metricsForm.thighs) : undefined,
      bodyFat: metricsForm.bodyFat ? Number(metricsForm.bodyFat) : undefined
    })
    setMetricsForm({
      weight: '', chest: '', waist: '', arms: '', thighs: '', bodyFat: ''
    })
  }

  const handleResetFitness = () => {
    resetFitness()
    setShowResetModal(false)
  }

  const hydrationPercent = Math.min(100, hydrationTarget > 0 ? Math.round((hydrationGlasses / hydrationTarget) * 100) : 0)

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-8 font-sans text-white space-y-8 overflow-y-auto">
      {/* Header Area */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="bg-gradient-to-r from-emerald-400 to-teal-500 bg-clip-text text-4xl font-bold text-transparent">Fitness Command Center</h1>
          <p className="mt-2 text-lg text-gray-400">Your professional performance dashboard</p>
        </div>
        <div className="flex gap-3">
          <ResetButton onClick={() => setShowResetModal(true)} />
          <button
            onClick={() => setIsLoggingWorkout(!isLoggingWorkout)}
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-bold text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:bg-emerald-400"
          >
            <Dumbbell size={20} />
            {isLoggingWorkout ? 'Cancel Logging' : 'Log Workout'}
          </button>
        </div>
      </div>

      {/* Quick Logging Form */}
      {isLoggingWorkout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <SectionCard className="w-full max-w-2xl border-emerald-500/30 shadow-2xl" title={<span className="flex items-center gap-2 text-emerald-400"><Dumbbell size={20} /> Log New Session</span>}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
              <input type="text" placeholder="Workout Name (e.g. Back Day)" value={workoutForm.name} onChange={(e) => setWorkoutForm({ ...workoutForm, name: e.target.value })} className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-white outline-none focus:border-emerald-500/50 md:col-span-2" />
              <select value={workoutForm.category} onChange={(e) => setWorkoutForm({ ...workoutForm, category: e.target.value as Workout['category'] })} className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-white outline-none focus:border-emerald-500/50">
                <option>Strength</option><option>Cardio</option><option>Walking</option><option>Cycling</option><option>Yoga</option><option>Sports</option><option>Custom</option>
              </select>
              <input type="number" placeholder="Duration (mins)" value={workoutForm.duration} onChange={(e) => setWorkoutForm({ ...workoutForm, duration: e.target.value })} className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-white outline-none focus:border-emerald-500/50" />
              <select value={workoutForm.intensity} onChange={(e) => setWorkoutForm({ ...workoutForm, intensity: e.target.value as Workout['intensity'] })} className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-white outline-none focus:border-emerald-500/50">
                <option value="low">Low Intensity</option><option value="medium">Medium Intensity</option><option value="high">High Intensity</option>
              </select>
              <input type="text" placeholder="Notes (Optional)" value={workoutForm.notes} onChange={(e) => setWorkoutForm({ ...workoutForm, notes: e.target.value })} className="rounded-lg border border-white/10 bg-black/40 px-4 py-2 text-white outline-none focus:border-emerald-500/50 md:col-span-5" />
            </div>
            <div className="mt-4 flex justify-end">
              <button onClick={() => setIsLoggingWorkout(false)} className="mr-3 px-6 py-2 text-white/50 hover:text-white">Cancel</button>
              <button onClick={handleLogWorkout} className="rounded-lg bg-emerald-500 px-6 py-2 font-bold text-black transition-colors hover:bg-emerald-400">Save Workout</button>
            </div>
          </SectionCard>
        </div>
      )}

      {/* Phase 1: KPIs */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCardPro label="Current Streak" value={fitnessStreak} suffix="Days" icon={Flame} colorClass="text-orange-500" />
        <StatCardPro label="Total Workouts" value={workouts.length} icon={Activity} colorClass="text-emerald-500" />
        <StatCardPro label="Consistency Score" value={`${aiInsights.score}%`} icon={Target} colorClass="text-purple-500" />
        <StatCardPro label="Hydration" value={hydrationGlasses} suffix={`/ ${hydrationTarget}`} icon={Droplets} colorClass="text-blue-500" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* Phase 6: XP System Card */}
        <SectionCard className="relative flex flex-col justify-center overflow-hidden lg:col-span-1 bg-gradient-to-br from-white/5 to-white/[0.02]" title={<span className="flex items-center gap-2"><Trophy className="text-purple-400" size={20} /> Fitness Rank</span>}>
          <div className="relative z-10 flex items-center gap-6">
            <div className={`flex h-24 w-24 items-center justify-center rounded-full border-4 ${currentRank.border} ${currentRank.bg}`}>
              <Trophy size={36} className={currentRank.color} />
            </div>
            <div className="flex-1">
              <div className={`text-3xl font-black tracking-wider ${currentRank.color}`}>{currentRank.name}</div>
              <div className="mb-2 mt-3 flex items-center justify-between text-sm font-medium text-gray-400">
                <span>{totalXP} XP</span>
                <span>{nextRank ? `${nextRank.minXP} XP` : 'Max Rank'}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-black/50">
                <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-1000" style={{ width: nextRank ? `${((totalXP - currentRank.minXP) / (nextRank.minXP - currentRank.minXP)) * 100}%` : '100%' }}></div>
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Phase 2: Analytics Chart */}
        <SectionCard className="lg:col-span-2" title={<span className="flex items-center gap-2"><TrendingUp className="text-emerald-400" size={20} /> Weekly Activity (Mins)</span>}>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff20', borderRadius: '8px', color: '#fff' }} />
                <Area type="monotone" dataKey="duration" stroke="#34d399" strokeWidth={3} fillOpacity={1} fill="url(#colorDuration)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Phase 5: Hydration Center */}
        <SectionCard className="flex flex-col justify-between" title={<span className="flex items-center gap-2"><Droplets className="text-blue-400" size={20} /> Hydration Center</span>}>
          <div className="flex flex-col items-center gap-6">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg className="h-full w-full -rotate-90 transform drop-shadow-xl" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff10" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="#3b82f6" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${hydrationPercent * 2.827} 282.7`} className="transition-all duration-1000 ease-out" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white">{hydrationGlasses}</span>
                <span className="mt-1 text-xs font-medium uppercase tracking-wider text-gray-400">Glasses</span>
              </div>
            </div>
            <div className="w-full space-y-3">
              <button onClick={addHydrationGlass} className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/20 px-4 py-3 font-bold text-blue-400 transition-all hover:bg-blue-500/30">
                <Plus size={18} /> Add 1 Glass
              </button>
              <button onClick={removeHydrationGlass} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-gray-400 transition-colors hover:bg-white/10">
                Remove Last Entry
              </button>
            </div>
          </div>
        </SectionCard>

        {/* Phase 8: AI Coach */}
        <SectionCard className="flex flex-col border-emerald-500/20 bg-gradient-to-br from-emerald-900/30 to-teal-900/30" title={<span className="flex items-center gap-2 text-emerald-400"><Zap size={20} /> AI Fitness Coach</span>}>
          <div className="flex-1 space-y-6">
            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-emerald-400">Strengths</h4>
              <ul className="space-y-2">
                {aiInsights.strengths.map((s, i) => <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-gray-300"><Star size={16} className="mt-0.5 shrink-0 text-emerald-500/80" /> {s}</li>)}
                {aiInsights.strengths.length === 0 && <li className="text-sm italic text-gray-500">Log more workouts to analyze strengths.</li>}
              </ul>
            </div>
            <div className="h-px w-full bg-white/10"></div>
            <div>
              <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-orange-400">Areas to Improve</h4>
              <ul className="space-y-2">
                {aiInsights.improvements.map((s, i) => <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-gray-300"><Target size={16} className="mt-0.5 shrink-0 text-orange-500/80" /> {s}</li>)}
                {aiInsights.improvements.length === 0 && <li className="text-sm italic text-gray-500">You are doing perfectly right now!</li>}
              </ul>
            </div>
          </div>
        </SectionCard>

        {/* Phase 3: Body Metrics */}
        <div className="flex flex-col gap-6 lg:col-span-1">
          <SectionCard title={<span className="flex items-center gap-2 text-rose-400"><Activity size={20} /> Body Metrics</span>}>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Weight (kg)</label><input type="number" value={metricsForm.weight} onChange={(e) => setMetricsForm({ ...metricsForm, weight: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Body Fat (%)</label><input type="number" value={metricsForm.bodyFat} onChange={(e) => setMetricsForm({ ...metricsForm, bodyFat: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Chest (cm)</label><input type="number" value={metricsForm.chest} onChange={(e) => setMetricsForm({ ...metricsForm, chest: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Waist (cm)</label><input type="number" value={metricsForm.waist} onChange={(e) => setMetricsForm({ ...metricsForm, waist: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Arms (cm)</label><input type="number" value={metricsForm.arms} onChange={(e) => setMetricsForm({ ...metricsForm, arms: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
              <div><label className="mb-1 ml-1 block text-xs text-gray-400">Thighs (cm)</label><input type="number" value={metricsForm.thighs} onChange={(e) => setMetricsForm({ ...metricsForm, thighs: e.target.value })} className="w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-white transition-colors focus:border-rose-500/50 focus:outline-none" /></div>
            </div>
            <button onClick={handleSaveMetrics} className="mt-5 w-full rounded-xl border border-rose-500/30 bg-rose-500/20 py-3 font-bold text-rose-400 transition-all hover:bg-rose-500/30">Save Measurements</button>
          </SectionCard>

          <SectionCard className="flex-1" title={<span className="flex items-center gap-2 text-rose-400"><TrendingUp size={20} /> Weight Trend</span>}>
            {weightTrendData.length > 0 ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weightTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="dateStr" stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis domain={['auto', 'auto']} stroke="#ffffff50" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <RechartsTooltip contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff20', borderRadius: '8px', color: '#fff' }} />
                    <Line type="monotone" dataKey="weight" stroke="#fb7185" strokeWidth={3} dot={{ fill: '#fb7185', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-48 items-center justify-center text-sm text-gray-500 italic">Log weight metrics to see your trend.</div>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Phase 7: Achievements */}
      <SectionCard title={<span className="flex items-center gap-2"><Award className="text-yellow-400" size={20} /> Fitness Achievements</span>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {fitnessAchievements.map((a) => (
            <div key={a.id} className={`rounded-xl border p-5 transition-all ${a.unlocked ? 'border-yellow-500/30 bg-yellow-500/10' : 'border-white/5 bg-black/20'}`}>
              <div className="mb-3 flex items-center justify-between">
                <div className={`rounded-lg p-2 ${a.unlocked ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/5 text-gray-500'}`}>
                  <Award size={20} />
                </div>
                {a.unlocked && <span className="rounded bg-yellow-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-yellow-500">Unlocked</span>}
              </div>
              <h4 className={`text-sm font-bold ${a.unlocked ? 'text-yellow-400' : 'text-gray-400'}`}>{a.title}</h4>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-gray-500">{a.description}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/50">
                <div className={`h-full rounded-full transition-all duration-1000 ${a.unlocked ? 'bg-yellow-400' : 'bg-gray-600'}`} style={{ width: `${a.progress}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Phase 4: Workout History */}
      <SectionCard title={<span className="flex items-center gap-2"><History className="text-blue-400" size={20} /> Recent Workouts</span>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 text-sm text-gray-400">
                <th className="px-4 pb-4 font-medium">Date</th>
                <th className="px-4 pb-4 font-medium">Workout</th>
                <th className="px-4 pb-4 font-medium">Category</th>
                <th className="px-4 pb-4 font-medium">Duration</th>
                <th className="px-4 pb-4 font-medium">Intensity</th>
                <th className="px-4 pb-4 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {sortedWorkouts.slice(0, 10).map((w) => (
                <tr key={w.id} className="group border-b border-white/5 transition-colors hover:bg-white/5">
                  <td className="px-4 py-4 text-sm text-gray-400">{new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                  <td className="px-4 py-4 text-sm font-bold text-white">{w.name}</td>
                  <td className="px-4 py-4 text-sm">
                    <span className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-gray-300">{w.category}</span>
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-emerald-400">{w.duration} min</td>
                  <td className="px-4 py-4 text-sm">
                    <span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${w.intensity === 'high' ? 'bg-red-500/20 text-red-400' : w.intensity === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {w.intensity.toUpperCase()}
                    </span>
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-4 text-sm text-gray-500" title={w.notes}>{w.notes || '-'}</td>
                </tr>
              ))}
              {sortedWorkouts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center italic text-gray-500">No workouts recorded yet. Start training today!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Universal Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
              <AlertTriangle size={32} />
            </div>
            <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Fitness Data?</h3>
            <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset all fitness data? This action cannot be undone.</p>
            <div className="flex gap-4">
              <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
              <button onClick={handleResetFitness} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
