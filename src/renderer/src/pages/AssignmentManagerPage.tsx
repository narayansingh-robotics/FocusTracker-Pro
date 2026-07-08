import { useState, useMemo } from 'react'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { useAppStore, type Assignment, type Exam } from '@renderer/stores/appStore'
import { SectionCard, EmptyStateCard, ResetButton, StatCardPro } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, BookOpen, Trash2, CheckCircle, CalendarDays, Clock, Flag, Pencil } from 'lucide-react'
import { motion } from 'framer-motion'

export function AssignmentManagerPage(): JSX.Element {
    const { assignments, exams, addAssignment, updateAssignment, toggleAssignment, deleteAssignment, addExam, updateExam, deleteExam, resetAssignmentsAndExams } = useAppStore()

    const [showResetModal, setShowResetModal] = useState(false)
    const [showAssignmentModal, setShowAssignmentModal] = useState(false)
    const [showExamModal, setShowExamModal] = useState(false)

    const [formError, setFormError] = useState('')
    const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null)
    const [editingExamId, setEditingExamId] = useState<string | null>(null)

    const [assignmentForm, setAssignmentForm] = useState({ title: '', subject: '', dueDate: '', priority: 'medium' as 'high' | 'medium' | 'low' })
    const [examForm, setExamForm] = useState({ title: '', subject: '', date: '' })

    // --- Computations ---
    const activeAssignments = useMemo(() => assignments.filter(a => !a.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [assignments])
    const completedAssignments = useMemo(() => assignments.filter(a => a.completed), [assignments])

    const upcomingExams = useMemo(() => [...exams].sort((a, b) => a.date.localeCompare(b.date)), [exams])

    const now = new Date()
    const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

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
        return `${diffDays} days`
    }

    const isDateInPast = (dateString: string) => {
        if (!dateString) return false
        const now = new Date()
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
        return dateString < todayStr
    }

    const openAssignmentModal = (assignment?: Assignment) => {
        setFormError('')
        if (assignment) {
            setEditingAssignmentId(assignment.id)
            setAssignmentForm({ title: assignment.title, subject: assignment.subject, dueDate: assignment.dueDate, priority: assignment.priority })
        } else {
            setEditingAssignmentId(null)
            setAssignmentForm({ title: '', subject: '', dueDate: '', priority: 'medium' })
        }
        setShowAssignmentModal(true)
    }

    const openExamModal = (exam?: Exam) => {
        setFormError('')
        if (exam) {
            setEditingExamId(exam.id)
            setExamForm({ title: exam.title, subject: exam.subject, date: exam.date })
        } else {
            setEditingExamId(null)
            setExamForm({ title: '', subject: '', date: '' })
        }
        setShowExamModal(true)
    }

    const handleAddAssignment = () => {
        setFormError('')

        if (!assignmentForm.title || !assignmentForm.dueDate) {
            setFormError('Please fill in all required fields.')
            return
        }

        if (!editingAssignmentId) {
            if (isDateInPast(assignmentForm.dueDate)) {
                setFormError('Due date cannot be in the past.')
                return
            }
        }

        if (editingAssignmentId) {
            updateAssignment(editingAssignmentId, assignmentForm)
        } else {
            addAssignment(assignmentForm)
        }
        setAssignmentForm({ title: '', subject: '', dueDate: '', priority: 'medium' })
        setShowAssignmentModal(false)
        setEditingAssignmentId(null)
    }

    const handleAddExam = () => {
        setFormError('')

        if (!examForm.title || !examForm.date) {
            setFormError('Please fill in all required fields.')
            return
        }

        if (!editingExamId) {
            if (isDateInPast(examForm.date)) {
                setFormError('Exam date cannot be in the past.')
                return
            }
        }

        if (editingExamId) {
            updateExam(editingExamId, examForm)
        } else {
            addExam(examForm)
        }
        setExamForm({ title: '', subject: '', date: '' })
        setShowExamModal(false)
        setEditingExamId(null)
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8 pb-12">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <PageHeader title="Assignments & Exams" subtitle="Never miss a deadline. Command your academic schedule." />
                <div className="flex gap-3">
                    <button onClick={() => openExamModal()} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                        + New Exam
                    </button>
                    <button onClick={() => openAssignmentModal()} className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
                        + New Assignment
                    </button>
                    <ResetButton onClick={() => setShowResetModal(true)} />
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCardPro label="Active Assignments" value={activeAssignments.length} icon={BookOpen} colorClass="text-blue-500" />
                <StatCardPro label="Upcoming Exams" value={exams.length} icon={CalendarDays} colorClass="text-purple-500" />
                <StatCardPro label="Completed" value={completedAssignments.length} icon={CheckCircle} colorClass="text-green-500" />
                <StatCardPro label="Completion Rate" value={assignments.length > 0 ? Math.round((completedAssignments.length / assignments.length) * 100) : 0} suffix="%" icon={Flag} colorClass="text-orange-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* EXAMS COLUMN */}
                <div className="lg:col-span-1 space-y-6">
                    <SectionCard title={<span className="flex items-center gap-2"><CalendarDays className="text-purple-400" size={20} /> Upcoming Exams</span>}>
                        {upcomingExams.length === 0 ? (
                            <EmptyStateCard icon="📝" title="No exams scheduled" description="You're all clear. Add upcoming exams to start tracking." />
                        ) : (
                            <div className="space-y-3">
                                {upcomingExams.map((exam) => {
                                    const daysRemaining = calculateDaysRemaining(exam.date);
                                    const isUrgent = daysRemaining === 'Today' || daysRemaining === 'Overdue' || (typeof daysRemaining === 'string' && daysRemaining.includes('days') && parseInt(daysRemaining) <= 3);
                                    return (
                                        <div key={exam.id} className="group relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]">
                                            <button onClick={() => openExamModal(exam)} className="absolute top-4 right-10 text-white/20 hover:text-blue-400 transition opacity-0 group-hover:opacity-100">
                                                <Pencil size={16} />
                                            </button>
                                            <button onClick={() => deleteExam(exam.id)} className="absolute top-4 right-4 text-white/20 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
                                                <Trash2 size={16} />
                                            </button>
                                            <h4 className="font-bold text-white mb-1 pr-6">{exam.title}</h4>
                                            <p className="text-xs text-white/50 mb-3">{exam.subject}</p>
                                            <div className="flex items-center justify-between mt-2 pt-3 border-t border-white/5">
                                                <span className="text-xs font-medium text-white/40">{new Date(exam.date).toLocaleDateString()}</span>
                                                <span className={`px-2 py-1 rounded-md text-[10px] uppercase font-bold tracking-wider ${isUrgent ? 'bg-red-500/20 text-red-400' : 'bg-purple-500/20 text-purple-400'}`}>
                                                    {daysRemaining}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </SectionCard>
                </div>

                {/* ASSIGNMENTS COLUMN */}
                <div className="lg:col-span-2 space-y-6">
                    <SectionCard title={<span className="flex items-center gap-2"><BookOpen className="text-blue-400" size={20} /> Active Assignments</span>}>
                        {activeAssignments.length === 0 ? (
                            <EmptyStateCard icon="📚" title="No active assignments" description="All caught up! Add new assignments to stay on track." />
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {activeAssignments.map((assignment, i) => {
                                    const daysRemaining = calculateDaysRemaining(assignment.dueDate);
                                    return (
                                        <motion.div key={assignment.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group flex flex-col justify-between rounded-2xl border border-white/5 bg-white/[0.02] p-4 transition-all hover:bg-white/[0.04]">
                                            <div>
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${assignment.priority === 'high' ? 'bg-red-500/20 text-red-400' : assignment.priority === 'medium' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                                        {assignment.priority} Priority
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                        <button onClick={() => openAssignmentModal(assignment)} className="text-white/20 hover:text-blue-400 transition opacity-0 group-hover:opacity-100">
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button onClick={() => deleteAssignment(assignment.id)} className="text-white/20 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                                <h4 className="text-base font-bold text-white leading-tight">{assignment.title}</h4>
                                                <p className="text-xs text-white/50 mt-1">{assignment.subject}</p>
                                            </div>
                                            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                                                <div className="flex items-center gap-2 text-xs text-white/40">
                                                    <Clock size={14} /> <span className={daysRemaining === 'Overdue' ? 'text-red-400 font-bold' : ''}>{daysRemaining}</span>
                                                </div>
                                                <button onClick={() => toggleAssignment(assignment.id)} className="flex items-center gap-1.5 rounded-lg bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-400 transition hover:bg-green-500/20">
                                                    <CheckCircle size={14} /> Complete
                                                </button>
                                            </div>
                                        </motion.div>
                                    )
                                })}
                            </div>
                        )}
                    </SectionCard>

                    {completedAssignments.length > 0 && (
                        <SectionCard title={<span className="flex items-center gap-2 text-white/50"><CheckCircle size={20} /> Completed Assignments</span>}>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {completedAssignments.map((assignment) => (
                                    <div key={assignment.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.01] p-3 opacity-50 transition-opacity hover:opacity-100">
                                        <div className="overflow-hidden">
                                            <p className="truncate text-sm font-semibold text-white line-through">{assignment.title}</p>
                                            <p className="text-xs text-white/50">{assignment.subject}</p>
                                        </div>
                                        <button onClick={() => toggleAssignment(assignment.id)} className="ml-2 rounded-lg bg-white/5 px-2 py-1 text-xs text-white/60 hover:bg-white/10 hover:text-white">Undo</button>
                                    </div>
                                ))}
                            </div>
                        </SectionCard>
                    )}
                </div>
            </div>

            {/* Assignment Modal */}
            {showAssignmentModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 shadow-2xl">
                        <h3 className="mb-4 text-xl font-bold text-white flex items-center gap-2"><BookOpen className="text-blue-400" /> {editingAssignmentId ? 'Edit Assignment' : 'New Assignment'}</h3>
                        {formError && (
                            <div className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
                                {formError}
                            </div>
                        )}
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs text-white/50 uppercase">Assignment Title</label>
                                <input value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-blue-500" placeholder="e.g. Physics Lab Report" />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-white/50 uppercase">Subject</label>
                                <input value={assignmentForm.subject} onChange={(e) => setAssignmentForm({ ...assignmentForm, subject: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-blue-500" placeholder="e.g. Physics 101" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1 block text-xs text-white/50 uppercase">Due Date</label>
                                    <input type="date" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-blue-500" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs text-white/50 uppercase">Priority</label>
                                    <select value={assignmentForm.priority} onChange={(e) => setAssignmentForm({ ...assignmentForm, priority: e.target.value as 'high' | 'medium' | 'low' })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-blue-500">
                                        <option value="high">High</option>
                                        <option value="medium">Medium</option>
                                        <option value="low">Low</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="mt-8 flex gap-3">
                            <button onClick={() => { setShowAssignmentModal(false); setEditingAssignmentId(null); }} className="flex-1 rounded-xl bg-white/5 py-3 text-sm font-medium text-white transition hover:bg-white/10">Cancel</button>
                            <button onClick={handleAddAssignment} className="flex-1 rounded-xl bg-blue-500 py-3 text-sm font-bold text-white transition hover:bg-blue-400">{editingAssignmentId ? 'Update' : 'Save Assignment'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Exam Modal */}
            {showExamModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0a0a] p-6 shadow-2xl">
                        <h3 className="mb-4 text-xl font-bold text-white flex items-center gap-2"><CalendarDays className="text-purple-400" /> {editingExamId ? 'Edit Exam' : 'New Exam'}</h3>
                        {formError && (
                            <div className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
                                {formError}
                            </div>
                        )}
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-xs text-white/50 uppercase">Exam Title</label>
                                <input value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-purple-500" placeholder="e.g. Midterm 1" />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-white/50 uppercase">Subject</label>
                                <input value={examForm.subject} onChange={(e) => setExamForm({ ...examForm, subject: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-purple-500" placeholder="e.g. Data Structures" />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs text-white/50 uppercase">Exam Date</label>
                                <input type="date" value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-purple-500" />
                            </div>
                        </div>
                        <div className="mt-8 flex gap-3">
                            <button onClick={() => { setShowExamModal(false); setEditingExamId(null); }} className="flex-1 rounded-xl bg-white/5 py-3 text-sm font-medium text-white transition hover:bg-white/10">Cancel</button>
                            <button onClick={handleAddExam} className="flex-1 rounded-xl bg-purple-500 py-3 text-sm font-bold text-white transition hover:bg-purple-400">{editingExamId ? 'Update' : 'Save Exam'}</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reset Modal */}
            {showResetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Assignments & Exams?</h3>
                        <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to delete all assignments and exams? This cannot be undone.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
                            <button onClick={() => { resetAssignmentsAndExams(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}