import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { useAppStore, getGreeting, calculateCGPA, calculateGoalScore, calculateTotalXP, getCurrentRank, calculateFluencyScore } from '@renderer/stores/appStore'
import { SectionCard, StatCardPro, EmptyStateCard, ProgressCard } from '@renderer/components/ui/PremiumComponents'
import { Target, CheckCircle, Zap, Clock, BookOpen, Cpu, Activity, Trophy, Dumbbell, UserCheck, BookMarked, CalendarDays } from 'lucide-react'

export function DashboardPage(): JSX.Element {
  const appState = useAppStore()
  const { userName, mission, tasks, focusHoursToday, dailyFocusGoal, currentStreak, longestStreak, subjects, cgpaGoal, currentCGPA, goals, workouts, attendanceSubjects, assignments, exams } = appState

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

  const totalXP = calculateTotalXP(appState)
  const currentRank = getCurrentRank(totalXP)

  const overallAttendance = attendanceSubjects.length > 0 && totalClassesTracked > 0
    ? Math.round((totalAttendedClasses / totalClassesTracked) * 100)
    : null

  const now = new Date()
  const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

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

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      <PageHeader title={`${getGreeting()}, ${userName}`} subtitle={mission || 'Your personal productivity command center.'} />

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard className="lg:col-span-2 bg-gradient-to-br from-white/5 to-white/[0.02]">
          <div className="grid gap-6 md:grid-cols-2 items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/50">Productivity Score</p>
              <div className="mt-2 flex items-end gap-3">
                <h1 className="text-6xl font-bold text-white">{productivityScore}</h1>
                <span className="text-lg text-white/50 mb-1">/ 100</span>
              </div>
              <p className="mt-4 text-sm text-white/60">
                Your score dynamically combines active modules: Focus, Goals, Academics, Attendance, Assignments, Fitness, and English.
              </p>
            </div>
            <div className="flex justify-center md:justify-end">
              <ProgressRing
                value={productivityScore}
                label={`${productivityScore}%`}
                sublabel="Efficiency"
                size={160}
                strokeWidth={12}
              />
            </div>
          </div>
        </SectionCard>

        <div className="flex flex-col gap-6">
          <SectionCard className="flex-1 flex flex-col justify-center items-center text-center">
            <Trophy className={currentRank.color} size={48} />
            <p className="mt-4 text-xs uppercase tracking-widest text-white/50">Current Rank</p>
            <h3 className={`mt-1 text-2xl font-bold ${currentRank.color}`}>{currentRank.name}</h3>
            <p className="mt-2 text-sm text-white/60">{totalXP} XP</p>
          </SectionCard>
        </div>
      </div>

      <SectionCard title={<span className="flex items-center gap-2"><Zap className="text-yellow-400" size={20} /> Quick Actions</span>}>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          <button onClick={() => navigate('/pomodoro')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-red-500/20 p-4 text-red-400 transition-transform group-hover:scale-110"><Clock size={24} /></div>
            <span className="text-sm font-medium text-white">Start Pomodoro</span>
          </button>
          <button onClick={() => navigate('/fitness')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-green-500/20 p-4 text-green-400 transition-transform group-hover:scale-110"><Dumbbell size={24} /></div>
            <span className="text-sm font-medium text-white">Log Workout</span>
          </button>
          <button onClick={() => navigate('/english')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-purple-500/20 p-4 text-purple-400 transition-transform group-hover:scale-110"><BookOpen size={24} /></div>
            <span className="text-sm font-medium text-white">English Entry</span>
          </button>
          <button onClick={() => navigate('/goals')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-blue-500/20 p-4 text-blue-400 transition-transform group-hover:scale-110"><Target size={24} /></div>
            <span className="text-sm font-medium text-white">Add Goal</span>
          </button>
          <button onClick={() => navigate('/attendance')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-cyan-500/20 p-4 text-cyan-400 transition-transform group-hover:scale-110"><UserCheck size={24} /></div>
            <span className="text-sm font-medium text-white">Log Attendance</span>
          </button>
          <button onClick={() => navigate('/assignments')} className="group flex flex-col items-center gap-3 rounded-2xl bg-white/5 p-6 transition-colors hover:bg-white/10 border border-white/5 hover:border-white/20">
            <div className="rounded-full bg-orange-500/20 p-4 text-orange-400 transition-transform group-hover:scale-110"><BookMarked size={24} /></div>
            <span className="text-sm font-medium text-white">Add Assignment</span>
          </button>
        </div>
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCardPro label="Focus Score" value={Math.round(focusScore)} suffix="%" icon={Clock} colorClass="text-blue-500" />
        <StatCardPro label="Task Score" value={taskScore} suffix="%" icon={CheckCircle} colorClass="text-green-500" />
        <StatCardPro label="English Score" value={englishScore} suffix="%" icon={BookOpen} colorClass="text-purple-500" />
        <StatCardPro label="Robotics Score" value={Math.min(100, Math.round((appState.roboticsHours / Math.max(appState.roboticsGoalHours, 1)) * 100))} suffix="%" icon={Cpu} colorClass="text-orange-500" />
        <StatCardPro label="CGPA Progress" value={cgpaScore} suffix="%" icon={Activity} colorClass="text-cyan-500" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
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

        <SectionCard title={<span className="flex items-center gap-2"><CheckCircle className="text-green-400" size={20} /> Today's Tasks</span>}>
          {tasks.filter(t => !t.completed && t.dueDate === localToday).length === 0 ? (
            <div className="text-center text-sm text-white/50 py-8">No pending tasks due today.</div>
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
      </div>

      {/* Phase 2 Additions: System OS Integration */}
      <div className="grid gap-6 lg:grid-cols-3">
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

        <SectionCard className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span className="flex items-center gap-2 text-orange-400 font-semibold"><BookMarked size={18} /> Urgent Assignments</span>
            <button onClick={() => navigate('/assignments')} className="text-xs text-white/50 hover:text-white">View All</button>
          </div>
          {upcomingAssignments.length === 0 ? (
            <p className="text-sm text-white/50 mt-2">No active assignments.</p>
          ) : (
            <div className="space-y-3">
              {upcomingAssignments.map(a => (
                <div key={a.id} className="flex justify-between items-center bg-white/5 rounded-xl p-3 border border-white/5">
                  <div className="truncate pr-4"><p className="text-sm font-semibold text-white truncate">{a.title}</p><p className="text-xs text-white/50 truncate">{a.subject}</p></div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${a.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'}`}>{calculateDaysRemaining(a.dueDate)}</span>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span className="flex items-center gap-2 text-purple-400 font-semibold"><CalendarDays size={18} /> Next Exam</span>
            <button onClick={() => navigate('/assignments')} className="text-xs text-white/50 hover:text-white">View All</button>
          </div>
          {nextExam ? (
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-4 flex-1 flex flex-col justify-center">
              <p className="text-xs uppercase tracking-wider text-purple-400 mb-1">{nextExam.subject}</p>
              <h4 className="text-xl font-bold text-white leading-tight mb-3">{nextExam.title}</h4>
              <span className="inline-block bg-purple-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg w-fit">
                {calculateDaysRemaining(nextExam.date) === 'Today' || calculateDaysRemaining(nextExam.date) === 'Overdue'
                  ? calculateDaysRemaining(nextExam.date)
                  : `In ${calculateDaysRemaining(nextExam.date)}`}
              </span>
            </div>
          ) : (
            <p className="text-sm text-white/50 mt-2">No upcoming exams scheduled.</p>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
