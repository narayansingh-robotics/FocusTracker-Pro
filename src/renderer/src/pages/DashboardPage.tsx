
import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { useAppStore, getGreeting, calculateCGPA, calculateGoalScore, calculateTotalXP, getCurrentRank, calculateFluencyScore } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ProgressCard } from '@renderer/components/ui/PremiumComponents'
import { Target, CheckCircle, Zap, Clock, BookOpen, Cpu, Activity, Trophy, Dumbbell, UserCheck, BookMarked, CalendarDays, Calendar, BarChart, AlertTriangle, ArrowUpRight, Star } from 'lucide-react'

export function DashboardPage(): JSX.Element {
  const appState = useAppStore()
  const { userName, tasks, focusHoursToday, dailyFocusGoal, currentStreak, subjects, cgpaGoal, currentCGPA, goals, workouts, attendanceSubjects, assignments, exams, achievements, previousProductivityScore, recordProductivityScore } = appState

  const navigate = useNavigate()

  const activeCGPA = currentCGPA > 0 ? currentCGPA : calculateCGPA(subjects)
  const cgpaScore = cgpaGoal > 0 ? Math.round((activeCGPA / cgpaGoal) * 100) : 0
  const goalScore = calculateGoalScore(goals)

  const focusScore = dailyFocusGoal > 0
    ? Math.min((focusHoursToday / dailyFocusGoal) * 100, 100)
    : 0

  const taskScore = tasks.length > 0
    ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100)
    : 0

  const englishScore = calculateFluencyScore(appState)
  const fitnessScore = Math.min(workouts.length * 10, 50) + (appState.hydrationGlasses >= appState.hydrationTarget ? 50 : Math.round((appState.hydrationGlasses / Math.max(appState.hydrationTarget, 1)) * 50))

  const totalAttendedClasses = attendanceSubjects.reduce((acc, sub) => acc + sub.attended, 0)
  const totalClassesTracked = attendanceSubjects.reduce((acc, sub) => acc + sub.total, 0)
  const hasAttendanceData = attendanceSubjects.length > 0 && totalClassesTracked > 0
  const attendanceScore = hasAttendanceData ? Math.round((totalAttendedClasses / totalClassesTracked) * 100) : 0

  const hasAssignmentData = assignments.length > 0
  const assignmentScore = hasAssignmentData ? Math.round((assignments.filter(a => a.completed).length / assignments.length) * 100) : 0

  let prodWeight = 0
  let prodEarned = 0
  prodEarned += focusScore * 0.20; prodWeight += 0.20;
  prodEarned += goalScore * 0.15; prodWeight += 0.15;
  prodEarned += cgpaScore * 0.15; prodWeight += 0.15;
  if (hasAttendanceData) { prodEarned += attendanceScore * 0.15; prodWeight += 0.15; }
  if (hasAssignmentData) { prodEarned += assignmentScore * 0.15; prodWeight += 0.15; }
  prodEarned += fitnessScore * 0.10; prodWeight += 0.10;
  prodEarned += englishScore * 0.10; prodWeight += 0.10;

  const productivityScore = prodWeight > 0 ? Math.round(prodEarned / prodWeight) : 0
  const prevProductivityScore = previousProductivityScore
  const productivityTrend = productivityScore > prevProductivityScore ? 'up' : productivityScore < prevProductivityScore ? 'down' : 'same'

  const productivityConfidence = Math.min(100, Math.round(prodWeight * 100))

  const productivityColor = useMemo(() => (productivityScore >= 80 ? 'text-green-400' : productivityScore >= 50 ? 'text-yellow-400' : 'text-red-400'), [productivityScore])

  const totalXP = calculateTotalXP(appState)
  const currentRank = getCurrentRank(totalXP)

  const overallAttendance = attendanceSubjects.length > 0 && totalClassesTracked > 0
    ? Math.round((totalAttendedClasses / totalClassesTracked) * 100)
    : null

  const [currentTime, setCurrentTime] = useState(new Date())
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  const now = currentTime
  const localToday = useMemo(() => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`, [now])

  useEffect(() => {
    recordProductivityScore(productivityScore, localToday)
  }, [localToday, productivityScore, recordProductivityScore])

  const recentActivity = useMemo(() => {
    const allActivity = [
      ...tasks.filter(t => t.completed).map(t => ({ type: 'Task Completed', title: t.title, date: new Date(), icon: CheckCircle })),
      ...workouts.map(w => ({ type: 'Workout Logged', title: w.name, date: new Date(w.date), icon: Dumbbell })),
      ...achievements.filter(a => a.unlocked).map(a => ({ type: 'Achievement Unlocked', title: a.title, date: new Date(), icon: Star }))
    ]
    return allActivity.sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5)
  }, [tasks, workouts, achievements])

  const todayFormatted = useMemo(() => now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), [now])

  const upcomingAssignments = assignments.filter(a => !a.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3)
  const nextExam = [...exams].filter((e) => e.date >= localToday).sort((a, b) => a.date.localeCompare(b.date))[0]

  const calculateDaysRemaining = (dateString: string) => {
    if (!dateString) return ''
    const [y, m, d] = dateString.split('-').map(Number)
    const due = new Date(y, m - 1, d)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const diffTime = due.getTime() - today.getTime()
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))
    if (diffDays < 0) return 'Overdue'
    if (diffDays === 0) return 'Today'
    return `${diffDays}d`
  }

  const performanceBadge = useMemo(() => {
    if (productivityScore >= 85) return { label: 'Excellent', className: 'bg-gradient-to-r from-green-500/20 to-green-500/10 text-green-300 border-green-500/30' }
    if (productivityScore >= 70) return { label: 'Good', className: 'bg-gradient-to-r from-blue-500/20 to-blue-500/10 text-blue-300 border-blue-500/30' }
    if (productivityScore >= 50) return { label: 'Average', className: 'bg-gradient-to-r from-yellow-500/20 to-yellow-500/10 text-yellow-300 border-yellow-500/30' }
    return { label: 'Needs Focus', className: 'bg-gradient-to-r from-red-500/20 to-red-500/10 text-red-300 border-red-500/30' }
  }, [productivityScore])

  return (
    <div className="mx-auto max-w-8xl space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{`${getGreeting()}, ${userName}`}</h1>
          <p className="mt-1 text-white/60">{todayFormatted}</p>
        </div>
        <div className="flex items-center gap-4 rounded-full bg-white/5 px-4 py-2 text-white/80">
          <Clock size={16} />
          <span className="font-mono text-sm">{formattedTime}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/[0.03] p-6 shadow-2xl">
            <div className="grid gap-6 md:grid-cols-2 items-center">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">Productivity Score</p>
                <div className="mt-4 flex items-center gap-4">
                  <h1 className={`text-7xl font-bold transition-colors duration-500 ${productivityColor}`}>{productivityScore}</h1>
                  <div className="flex flex-col">
                    <div className={`rounded-full border px-3 py-1 text-xs font-semibold ${performanceBadge.className}`}>{performanceBadge.label}</div>
                    {prevProductivityScore > 0 && (
                      <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${productivityTrend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                        <ArrowUpRight size={14} className={`${productivityTrend === 'down' ? 'rotate-90' : '-rotate-45'}`} />
                        <span>{Math.abs(productivityScore - prevProductivityScore)} vs last</span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
                  Your score dynamically combines performance across academics, fitness, goals, and daily focus.
                </p>
              </div>
              <div className="flex justify-center md:justify-end"><ProgressRing value={productivityScore} colorClass={productivityColor} size={140} strokeWidth={12} /></div>
            </div>
            <div className="mt-6 border-t border-white/10 pt-4 text-right">
              <p className="text-xs text-white/50">Score Confidence: <span className="font-semibold text-white">{productivityConfidence}%</span></p>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-col gap-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="h-full">
            <SectionCard className="flex-1 flex flex-col justify-center items-center text-center h-full">
              <Trophy className={currentRank.color} size={48} />
              <p className="mt-4 text-xs uppercase tracking-widest text-white/50">Current Rank</p>
              <h3 className={`mt-1 text-2xl font-bold ${currentRank.color}`}>{currentRank.name}</h3>
              <p className="mt-2 text-sm text-white/60">{totalXP} XP</p>
            </SectionCard>
          </motion.div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
        <SectionCard title={<span className="flex items-center gap-2"><Zap className="text-yellow-400" size={20} /> Quick Actions</span>}>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-8">
            <button onClick={() => navigate('/pomodoro')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-red-500/20 p-3 text-red-400 transition-transform group-hover:scale-110"><Clock size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Start Focus</span>
            </button>
            <button onClick={() => navigate('/goals')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-blue-500/20 p-3 text-blue-400 transition-transform group-hover:scale-110"><Target size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Add Goal</span>
            </button>
            <button onClick={() => navigate('/assignments')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-orange-500/20 p-3 text-orange-400 transition-transform group-hover:scale-110"><BookMarked size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Add Task</span>
            </button>
            <button onClick={() => navigate('/calendar')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-indigo-500/20 p-3 text-indigo-400 transition-transform group-hover:scale-110"><Calendar size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Add Event</span>
            </button>
            <button onClick={() => navigate('/fitness')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-green-500/20 p-3 text-green-400 transition-transform group-hover:scale-110"><Dumbbell size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Log Workout</span>
            </button>
            <button onClick={() => navigate('/english')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-purple-500/20 p-3 text-purple-400 transition-transform group-hover:scale-110"><BookOpen size={20} /></div>
              <span className="text-xs font-medium text-white text-center">English Log</span>
            </button>
            <button onClick={() => navigate('/attendance')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-cyan-500/20 p-3 text-cyan-400 transition-transform group-hover:scale-110"><UserCheck size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Attendance</span>
            </button>
            <button onClick={() => navigate('/analytics')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-4 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
              <div className="rounded-full bg-pink-500/20 p-3 text-pink-400 transition-transform group-hover:scale-110"><BarChart size={20} /></div>
              <span className="text-xs font-medium text-white text-center">Analytics</span>
            </button>
          </div>
        </SectionCard>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCardPro label="Focus Score" value={Math.round(focusScore)} suffix="%" icon={Clock} colorClass="text-blue-500" />
        <StatCardPro label="Task Score" value={taskScore} suffix="%" icon={CheckCircle} colorClass="text-green-500" />
        <StatCardPro label="English Score" value={englishScore} suffix="%" icon={BookOpen} colorClass="text-purple-500" />
        <StatCardPro label="Robotics Score" value={Math.min(100, Math.round((appState.roboticsHours / Math.max(appState.roboticsGoalHours, 1)) * 100))} suffix="%" icon={Cpu} colorClass="text-orange-500" />
        <StatCardPro label="CGPA Progress" value={cgpaScore} suffix="%" icon={Activity} colorClass="text-cyan-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
          <SectionCard title={<span className="flex items-center gap-2"><Target className="text-blue-400" size={20} /> Active Goals Overview</span>}>
            {goals.filter(g => !g.completed).length === 0 ? (
              <EmptyStateCard icon="🎯" title="No active goals" description="Create your first goal to start tracking progress." action={<button onClick={() => navigate('/goals')} className="rounded-xl bg-blue-500 px-6 py-2 font-bold text-black hover:bg-blue-400 transition-colors">Create Goal</button>} />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {goals.filter(g => !g.completed).slice(0, 4).map(goal => (
                  <ProgressCard key={goal.id} title={goal.title} progress={Math.round((goal.progress / Math.max(goal.target, 1)) * 100)} subtitle={`${goal.progress} / ${goal.target} units`} />
                ))}
              </div>
            )}
          </SectionCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
          <SectionCard title={<span className="flex items-center gap-2"><CheckCircle className="text-green-400" size={20} /> Today's Tasks</span>}>
            {tasks.filter(t => !t.completed && t.dueDate === localToday).length === 0 ? (
              <EmptyStateCard icon="✅" title="All clear for today!" description="No pending tasks are due today. Enjoy your day or get ahead." />
            ) : (
              <div className="space-y-3">
                {tasks.filter(t => !t.completed && t.dueDate === localToday).map(t => (
                  <div key={t.id} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-white">{t.title}</h4>
                      <p className="text-xs text-white/50">{t.category}</p>
                    </div>
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded ${t.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>{t.priority}</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </motion.div>
      </div>

      {/* Phase 2 Additions: System OS Integration */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
          <SectionCard className="flex flex-col justify-center bg-gradient-to-br from-blue-900/10 to-indigo-900/10">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-2 text-blue-400 font-semibold"><UserCheck size={18} /> Overall Attendance</span>
            </div>
            <div className="flex items-end gap-3 mt-4">
              <h2 className={`text-5xl font-black ${overallAttendance !== null ? (overallAttendance >= 75 ? 'text-green-400' : overallAttendance >= 65 ? 'text-yellow-400' : 'text-red-400') : 'text-white/50'}`}>{overallAttendance !== null ? `${overallAttendance}%` : '--'}</h2>
              <span className="text-white/50 mb-1 text-sm">{overallAttendance !== null ? 'Status' : 'No Data'}</span>
            </div>
            <button onClick={() => navigate('/attendance')} className="mt-6 w-full rounded-xl bg-white/5 py-2 text-sm font-medium text-white transition hover:bg-white/10">View Tracker</button>
          </SectionCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.7 }}>
          <SectionCard className="flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-2 text-orange-400 font-semibold"><AlertTriangle size={18} /> Urgent Assignments</span>
              <button onClick={() => navigate('/assignments')} className="text-xs text-white/50 hover:text-white">View All</button>
            </div>
            {upcomingAssignments.length === 0 ? (
              <EmptyStateCard icon="🎉" title="No urgent items" description="You have no assignments due soon." />
            ) : (
              <div className="space-y-3">
                {upcomingAssignments.map(a => (
                  <div key={a.id} className="flex justify-between items-center bg-white/5 rounded-xl p-3 border border-white/5">
                    <div className="truncate pr-4"><p className="text-sm font-semibold text-white truncate">{a.title}</p><p className="text-xs text-white/50 truncate">{a.subject}</p></div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${calculateDaysRemaining(a.dueDate) === 'Today' || calculateDaysRemaining(a.dueDate) === 'Overdue' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>{calculateDaysRemaining(a.dueDate)}</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.8 }}>
          <SectionCard className="flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <span className="flex items-center gap-2 text-purple-400 font-semibold"><CalendarDays size={18} /> Next Exam</span>
              <button onClick={() => navigate('/assignments')} className="text-xs text-white/50 hover:text-white">View All</button>
            </div>
            {nextExam ? (
              <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 flex-1 flex flex-col justify-center hover:bg-purple-500/20 transition-colors">
                <p className="text-xs uppercase tracking-wider text-purple-400 mb-1">{nextExam.subject}</p>
                <h4 className="text-xl font-bold text-white leading-tight mb-3">{nextExam.title}</h4>
                <span className="inline-block bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg w-fit">
                  {calculateDaysRemaining(nextExam.date) === 'Today' || calculateDaysRemaining(nextExam.date) === 'Overdue'
                    ? calculateDaysRemaining(nextExam.date)
                    : `In ${calculateDaysRemaining(nextExam.date)}`}
                </span>
              </div>
            ) : (
              <EmptyStateCard icon="🥳" title="No upcoming exams" description="Enjoy the peace while it lasts!" />
            )}
          </SectionCard>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.9 }}>
        <SectionCard title={<span className="flex items-center gap-2"><Activity className="text-blue-400" size={20} /> Recent Activity</span>}>
          <div className="mb-4 flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
            <span className="text-sm text-white/60">Current streak</span>
            <span className="font-semibold text-white">{currentStreak} {currentStreak === 1 ? 'day' : 'days'}</span>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyStateCard icon="🌱" title="No recent activity yet" description="Complete a task, log a workout, or unlock an achievement to see it here." />
          ) : (
            <div className="space-y-3">
              {recentActivity.map((activity, index) => {
                const ActivityIcon = activity.icon
                return (
                  <div key={`${activity.type}-${activity.title}-${index}`} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 p-3">
                    <div className="rounded-full bg-blue-500/20 p-2 text-blue-400">
                      <ActivityIcon size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{activity.title}</p>
                      <p className="text-xs text-white/50">{activity.type}</p>
                    </div>
                    <span className="text-xs text-white/40">{activity.date.toLocaleDateString()}</span>
                  </div>
                )
              })}
            </div>
          )}
        </SectionCard>
      </motion.div>
    </div>
  )
}
