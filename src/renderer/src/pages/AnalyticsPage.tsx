import { useMemo } from 'react'
import {
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { SectionCard, StatCardPro } from '@renderer/components/ui/PremiumComponents'
import {
  useAppStore,
  calculateCGPA
} from '@renderer/stores/appStore'
import { Target, Activity, BookOpen, Cpu, Trophy, Clock, CheckCircle, Zap } from 'lucide-react'
import { usePomodoroStore } from '@renderer/stores/pomodoroStore'
import {
  getTopRecommendation,
  getStrongestArea,
  getWeakestArea,
  getMissionPrediction,
  getProductivityCommentary,
  type CoachSignals
} from '@renderer/lib/aiCoach'

const tooltipStyle = {
  backgroundColor: 'rgba(28, 28, 30, 0.95)',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  backdropFilter: 'blur(20px)'
}

export function AnalyticsPage(): JSX.Element {
  const focusHoursToday = useAppStore((state) => state.focusHoursToday)
  const dailyFocusGoal = useAppStore((state) => state.dailyFocusGoal)
  const tasks = useAppStore((state) => state.tasks)
  const vocabularyWords = useAppStore((state) => state.vocabularyWords)
  const speakingMinutes = useAppStore((state) => state.speakingMinutes)
  const readingPages = useAppStore((state) => state.readingPages)
  const roboticsHours = useAppStore((state) => state.roboticsHours)
  const roboticsGoalHours = useAppStore((state) => state.roboticsGoalHours)
  const subjects = useAppStore((state) => state.subjects)
  const goals = useAppStore((state) => state.goals)
  const cgpaGoal = useAppStore((state) => state.cgpaGoal)
  const currentStreak = useAppStore((state) => state.currentStreak)
  const enteredCGPA = useAppStore((state) => state.currentCGPA)
  const achievements = useAppStore((state) => state.achievements)
  const achievementCount = achievements.filter((achievement) => achievement.unlocked).length

  const activeCGPA = enteredCGPA > 0 ? enteredCGPA : calculateCGPA(subjects)
  const now = new Date()
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const overdueTaskCount = tasks.filter((task) => !task.completed && task.dueDate && task.dueDate < todayKey).length
  const goalLinkedTaskCount = tasks.filter((task) => task.goalId != null).length
  const orderedDeadlines = [
    ...tasks.filter((task) => task.dueDate).map((task) => ({ type: 'task' as const, title: task.title, date: task.dueDate! })),
    ...goals.filter((goal) => goal.deadline).map((goal) => ({ type: 'goal' as const, title: goal.title, date: goal.deadline }))
  ]
    .filter((item) => !Number.isNaN(new Date(item.date).getTime()))
    .sort((a, b) => a.date.localeCompare(b.date))
  const nextDeadline = orderedDeadlines[0]
  const totalPomodoros = usePomodoroStore(
    (state) => state.sessions.filter((s) => s.type === 'focus').length
  )

  const completedTasks = tasks.filter((t) => t.completed).length

  const taskScore = tasks.length > 0
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const focusScore = dailyFocusGoal > 0 ? Math.min((focusHoursToday / dailyFocusGoal) * 100, 100) : 0
  const wordsScore = Math.min(vocabularyWords, 100)
  const speakingScore = Math.min((speakingMinutes / 60) * 100, 100)
  const readingScore = Math.min((readingPages / 30) * 100, 100)

  const englishScore = Math.round(
    (wordsScore + speakingScore + readingScore) / 3
  )

  const roboticsScore = roboticsGoalHours > 0
    ? Math.round(Math.min((roboticsHours / roboticsGoalHours) * 100, 100))
    : 0

  const cgpaScore = cgpaGoal > 0
    ? Math.round((activeCGPA / cgpaGoal) * 100)
    : 0

  const missionProbability = Math.round(
    cgpaScore * 0.6 +
    focusScore * 0.2 +
    taskScore * 0.1 +
    englishScore * 0.1
  )

  const overdueGoals = goals.filter((goal) => {
    if (!goal.deadline || goal.completed) return false
    const [y, m, d] = goal.deadline.split('-').map(Number)
    const due = new Date(y, m - 1, d)
    due.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return due.getTime() < today.getTime()
  }).length

  const atRiskGoals = goals.filter((goal) => {
    if (!goal.deadline || goal.completed) return false
    const [y, m, d] = goal.deadline.split('-').map(Number)
    const due = new Date(y, m - 1, d)
    due.setHours(0, 0, 0, 0)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const daysLeft = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysLeft > 0 && daysLeft <= 3
  }).length

  const completedGoals = goals.filter((goal) => goal.completed).length

  const aiCoachSignals = useMemo<CoachSignals>(
    () => ({
      productivityScore: Math.round(
        focusScore * 0.25 +
        taskScore * 0.25 +
        englishScore * 0.2 +
        roboticsScore * 0.15 +
        cgpaScore * 0.15
      ),
      missionProbability,
      focusScore,
      taskScore,
      englishScore,
      roboticsScore,
      cgpaScore,
      goalScore: 0,
      currentStreak,
      totalTasks: tasks.length,
      completedTasks,
      totalGoals: goals.length,
      completedGoals,
      overdueGoals,
      atRiskGoals,
      totalPomodoros,
      focusHoursToday,
      dailyFocusGoal,
      activeCGPA
    }), [
    focusScore,
    taskScore,
    englishScore,
    roboticsScore,
    cgpaScore,
    missionProbability,
    currentStreak,
    tasks.length,
    completedTasks,
    goals.length,
    completedGoals,
    overdueGoals,
    atRiskGoals,
    totalPomodoros,
    focusHoursToday,
    dailyFocusGoal,
    activeCGPA
  ]
  )

  const topRecommendation = useMemo(() => getTopRecommendation(aiCoachSignals), [aiCoachSignals])
  const strongestArea = useMemo(() => getStrongestArea(aiCoachSignals), [aiCoachSignals])
  const weakestArea = useMemo(() => getWeakestArea(aiCoachSignals), [aiCoachSignals])
  const missionPrediction = useMemo(() => getMissionPrediction(aiCoachSignals), [aiCoachSignals])
  const productivityCommentary = useMemo(() => getProductivityCommentary(aiCoachSignals), [aiCoachSignals])

  const dailyChartData = [
    {
      time: 'Today',
      focus: focusHoursToday,
      tasks: completedTasks
    }
  ]

  const focusQuality = Math.round((focusScore + taskScore + englishScore) / 3)
  const achievementCompletionPercent = achievements.length > 0 ? Math.round((achievementCount / achievements.length) * 100) : 0
  const nearestAchievement = achievements
    .filter((achievement) => !achievement.unlocked)
    .sort((a, b) => b.progress - a.progress)[0]
  const performanceChartData = [
    { label: 'Focus', value: focusScore },
    { label: 'Tasks', value: taskScore },
    { label: 'English', value: englishScore },
    { label: 'Robotics', value: roboticsScore },
    { label: 'CGPA', value: cgpaScore }
  ]

  const moduleComparisonData = [
    { subject: 'Focus', A: focusScore, fullMark: 100 },
    { subject: 'Tasks', A: taskScore, fullMark: 100 },
    { subject: 'English', A: englishScore, fullMark: 100 },
    { subject: 'Robotics', A: roboticsScore, fullMark: 100 },
    { subject: 'CGPA', A: cgpaScore, fullMark: 100 }
  ]

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader title="Analytics" subtitle="Deep insights into your productivity patterns." />

      <p className="text-sm text-white/60">Current streak: {currentStreak} days</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCardPro label="Focus Score" value={Math.round(focusScore)} suffix="%" icon={Target} colorClass="text-blue-500" />
        <StatCardPro label="Task Score" value={taskScore} suffix="%" icon={CheckCircle} colorClass="text-green-500" />
        <StatCardPro label="English Score" value={englishScore} suffix="%" icon={BookOpen} colorClass="text-purple-500" />
        <StatCardPro label="Robotics Score" value={roboticsScore} suffix="%" icon={Cpu} colorClass="text-orange-500" />
        <StatCardPro label="Mission Prob" value={missionProbability} suffix="%" icon={Activity} colorClass="text-cyan-500" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Planning Health">
          <div className="space-y-3">
            <StatCardPro label="Overdue Tasks" value={overdueTaskCount} colorClass="text-red-400" />
            <StatCardPro label="Goal-linked Tasks" value={goalLinkedTaskCount} colorClass="text-blue-500" />
            <StatCardPro label="Next Deadline" value={nextDeadline ? nextDeadline.title : 'All clear'} suffix={nextDeadline ? `(${nextDeadline.type})` : ''} colorClass="text-white" />
          </div>
        </SectionCard>

        <SectionCard className="xl:col-span-2" title={<span className="flex items-center gap-2"><Zap className="text-blue-500" size={20} /> AI Insights</span>}>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Top Recommendation</p>
              <h4 className="mt-3 text-sm font-semibold text-white">{topRecommendation.title}</h4>
              <p className="mt-2 text-sm text-white/60">{topRecommendation.message}</p>
              <span className={`mt-4 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${topRecommendation.priority === 'high' ? 'bg-accent-pink/15 text-accent-pink' : topRecommendation.priority === 'medium' ? 'bg-accent-orange/15 text-accent-orange' : 'bg-white/10 text-white/50'}`}>
                {topRecommendation.priority.toUpperCase()}
              </span>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Strongest Area</p>
              <p className="mt-3 text-lg font-semibold text-white">{strongestArea}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Weakest Area</p>
              <p className="mt-3 text-lg font-semibold text-white">{weakestArea}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Mission Prediction</p>
              <p className="mt-3 text-sm text-white/60">{missionPrediction}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Productivity Commentary</p>
              <p className="mt-3 text-sm text-white/60">{productivityCommentary}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      <SectionCard title={<span className="flex items-center gap-2"><Clock className="text-blue-500" size={20} /> Today's Focus Trend</span>}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={dailyChartData}>
            <defs>
              <linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0A84FF" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#0A84FF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="focus" stroke="#0A84FF" fill="url(#dailyGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </SectionCard>

      <div className="grid gap-4 xl:grid-cols-3">
        <SectionCard title={<span className="flex items-center gap-2"><Trophy className="text-yellow-400" size={20} /> Achievement Statistics</span>}>
          <p className="text-sm text-white/60">Track your unlocks, completion rate, and nearest milestone.</p>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Achievements unlocked</span>
              <span className="text-sm font-semibold text-white">{achievementCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Completion rate</span>
              <span className="text-sm font-semibold text-white">{achievementCompletionPercent}%</span>
            </div>
            <div className="flex flex-col gap-2 rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Nearest achievement</span>
              <span className="text-sm font-semibold text-white">{nearestAchievement?.title ?? 'All achievements unlocked'}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-sm text-white/70">Focus quality</span>
              <span className="text-sm font-semibold text-white">{focusQuality}%</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard className="xl:col-span-2" title={<span className="flex items-center gap-2"><Activity className="text-purple-400" size={20} /> Momentum Radar</span>}>
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="flex-1 rounded-3xl bg-white/5 p-4">
              <ResponsiveContainer width="100%" height={250}>
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={moduleComparisonData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Score"
                    dataKey="A"
                    stroke="#BF5AF2"
                    fill="#BF5AF2"
                    fillOpacity={0.4}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 grid gap-3 sm:grid-cols-2">
              {performanceChartData.map((point) => (
                <div key={point.label} className="rounded-3xl bg-white/5 p-4 text-center flex flex-col justify-center">
                  <p className="text-sm text-white/60">{point.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{point.value}%</p>
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
