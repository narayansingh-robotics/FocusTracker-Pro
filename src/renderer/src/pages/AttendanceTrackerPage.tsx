import { useState, useMemo } from 'react'
import { PageHeader } from '@renderer/components/ui/PageHeader'
import { ProgressRing } from '@renderer/components/ui/ProgressRing'
import { useAppStore, type AttendanceSubject } from '@renderer/stores/appStore'
import { SectionCard, EmptyStateCard, ResetButton } from '@renderer/components/ui/PremiumComponents'
import { AlertTriangle, BookOpen, Trash2, CheckCircle, XCircle, Pencil } from 'lucide-react'

export function AttendanceTrackerPage(): JSX.Element {
    const appState = useAppStore();
    const {
        attendanceSubjects = [],
        addAttendanceSubject,
        updateAttendanceSubject,
        deleteAttendanceSubject,
        updateAttendance,
        resetAttendance
    } = appState

    const [showResetModal, setShowResetModal] = useState(false)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingSubject, setEditingSubject] = useState<string | null>(null)
    const [newSubject, setNewSubject] = useState({ name: '', attended: '', total: '' })

    // --- Smart Engine Calculations ---
    const overallAttendance = useMemo(() => {
        if (attendanceSubjects.length === 0) return null
        const totalAttended = attendanceSubjects.reduce((acc: number, sub: AttendanceSubject) => acc + sub.attended, 0)
        const totalClasses = attendanceSubjects.reduce((acc: number, sub: AttendanceSubject) => acc + sub.total, 0)
        if (totalClasses === 0) return null
        return Math.round((totalAttended / totalClasses) * 100)
    }, [attendanceSubjects])

    const lowestSubject = useMemo(() => {
        if (attendanceSubjects.length === 0) return null
        return [...attendanceSubjects].sort((a, b) => (a.attended / (a.total || 1)) - (b.attended / (b.total || 1)))[0]
    }, [attendanceSubjects])

    const getStatusColor = (percentage: number) => {
        if (percentage >= 75) return 'text-green-400 bg-green-400/10 border-green-400/20'
        if (percentage >= 65) return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
        return 'text-red-400 bg-red-400/10 border-red-400/20'
    }

    const getStatusTextClass = (percentage: number | null) => {
        if (percentage === null) return 'text-white/50'
        if (percentage >= 75) return 'text-green-400'
        if (percentage >= 65) return 'text-yellow-400'
        return 'text-red-400'
    }

    const calculateSafeMisses = (attended: number, total: number) => {
        if (total === 0) return 0
        const currentPerc = (attended / total) * 100
        if (currentPerc < 75) return 0
        return Math.floor((attended / 0.75) - total)
    }

    const calculateRequiredClasses = (attended: number, total: number) => {
        if (total === 0) return 0
        const currentPerc = (attended / total) * 100
        if (currentPerc >= 75) return 0
        return Math.ceil((0.75 * total - attended) / 0.25)
    }

    const openSubjectForm = (sub?: AttendanceSubject) => {
        if (sub) {
            setEditingSubject(sub.id)
            setNewSubject({ name: sub.name, attended: sub.attended.toString(), total: sub.total.toString() })
            setShowAddForm(true)
        } else {
            setEditingSubject(null)
            setNewSubject({ name: '', attended: '', total: '' })
            setShowAddForm(!showAddForm)
        }
    }

    const handleAddSubject = () => {
        if (!newSubject.name.trim()) return
        const attended = parseInt(newSubject.attended) || 0
        const total = parseInt(newSubject.total) || 0
        if (attended > total) return // Validation

        if (editingSubject) {
            updateAttendanceSubject(editingSubject, newSubject.name, attended, total)
        } else {
            addAttendanceSubject(newSubject.name, attended, total)
        }
        setNewSubject({ name: '', attended: '', total: '' })
        setShowAddForm(false)
        setEditingSubject(null)
    }

    return (
        <div className="mx-auto max-w-7xl space-y-8 pb-12">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
                <PageHeader title="Attendance Command Center" subtitle="Smart tracking engine for the 75% attendance criteria." />
                <ResetButton onClick={() => setShowResetModal(true)} />
            </div>

            {/* HERO SECTION */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
                <SectionCard className="border-blue-500/20 bg-gradient-to-br from-blue-900/20 to-indigo-900/20 flex flex-col justify-center">
                    <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
                        <div className="space-y-4">
                            <p className="text-xs uppercase tracking-[0.35em] text-blue-400 font-bold">Overall Status</p>
                            <h1 className={`text-4xl md:text-5xl font-black ${getStatusTextClass(overallAttendance)}`}>
                                {overallAttendance !== null ? `${overallAttendance}%` : 'No Data'}
                            </h1>
                            <div className="flex flex-wrap gap-4">
                                <div className="bg-black/30 rounded-xl px-4 py-3 border border-white/5 backdrop-blur-md">
                                    <p className="text-xs text-white/50 uppercase mb-1">Total Classes</p>
                                    <p className="text-xl font-bold text-white">{attendanceSubjects.reduce((a: number, b: AttendanceSubject) => a + b.total, 0)}</p>
                                </div>
                                <div className="bg-black/30 rounded-xl px-4 py-3 border border-white/5 backdrop-blur-md">
                                    <p className="text-xs text-white/50 uppercase mb-1">Attended</p>
                                    <p className="text-xl font-bold text-blue-400">{attendanceSubjects.reduce((a: number, b: AttendanceSubject) => a + b.attended, 0)}</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-center w-full md:w-auto">
                            <ProgressRing value={overallAttendance !== null ? overallAttendance : 0} label={overallAttendance !== null ? `${overallAttendance}%` : '--'} sublabel="Overall" size={160} strokeWidth={12} />
                        </div>
                    </div>
                </SectionCard>

                <SectionCard className="flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <AlertTriangle className={attendanceSubjects.length === 0 ? "text-white/50" : "text-yellow-400"} size={20} /> Action Required
                    </h3>
                    {attendanceSubjects.length === 0 ? (
                        <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                            <p className="text-sm text-white/70 font-bold flex items-center gap-2">
                                No subjects tracked yet
                            </p>
                            <p className="text-xs text-white/50 mt-1">Add your first subject to begin tracking.</p>
                        </div>
                    ) : lowestSubject && (lowestSubject.attended / (lowestSubject.total || 1)) < 0.75 ? (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                            <p className="text-sm text-red-400 font-bold mb-1">{lowestSubject.name}</p>
                            <p className="text-xs text-white/70">
                                You need to attend the next <span className="text-white font-bold">{calculateRequiredClasses(lowestSubject.attended, lowestSubject.total)}</span> classes to reach 75%.
                            </p>
                        </div>
                    ) : (
                        <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                            <p className="text-sm text-green-400 font-bold flex items-center gap-2">
                                <CheckCircle size={16} /> All Clear
                            </p>
                            <p className="text-xs text-white/70 mt-1">All subjects are currently above the 75% threshold.</p>
                        </div>
                    )}
                </SectionCard>
            </div>

            {/* SUBJECTS LIST */}
            <SectionCard title={
                <div className="flex w-full items-center justify-between">
                    <span className="flex items-center gap-2"><BookOpen className="text-blue-400" size={20} /> Subject Tracking</span>
                    <button onClick={() => openSubjectForm()} className="text-sm font-normal text-blue-400 hover:text-blue-300 transition-colors">
                        {showAddForm ? 'Cancel' : '+ Add Subject'}
                    </button>
                </div>
            }>
                {showAddForm && (
                    <div className="mb-6 grid gap-3 rounded-xl bg-black/40 p-5 border border-white/10 md:grid-cols-4 items-end">
                        <div className="space-y-1 md:col-span-2">
                            <label className="text-xs text-white/50 uppercase ml-1">Subject Name</label>
                            <input value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="e.g., Data Structures" className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-white/50 uppercase ml-1">Attended</label>
                            <input type="number" min="0" value={newSubject.attended} onChange={(e) => setNewSubject({ ...newSubject, attended: e.target.value })} placeholder="0" className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-white/50 uppercase ml-1">Total</label>
                            <input type="number" min="0" value={newSubject.total} onChange={(e) => setNewSubject({ ...newSubject, total: e.target.value })} placeholder="0" className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none" />
                        </div>
                        <button onClick={handleAddSubject} className="md:col-span-4 rounded-lg bg-blue-500 py-3 text-sm font-bold text-white transition hover:bg-blue-400 mt-2">
                            {editingSubject ? 'Update Subject' : 'Save Subject'}
                        </button>
                    </div>
                )}

                {attendanceSubjects.length === 0 && !showAddForm ? (
                    <EmptyStateCard
                        icon="📊"
                        title="No subjects tracked"
                        description="Add your first subject to start tracking your attendance."
                        action={<button className="btn-primary mt-4" onClick={() => setShowAddForm(true)}>+ Add Subject</button>}
                    />
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {attendanceSubjects.map((sub: AttendanceSubject) => {
                            const percentage = sub.total === 0 ? 100 : Math.round((sub.attended / sub.total) * 100)
                            const isSafe = percentage >= 75
                            const safeMisses = calculateSafeMisses(sub.attended, sub.total)
                            const requiredClasses = calculateRequiredClasses(sub.attended, sub.total)

                            return (
                                <div key={sub.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 transition hover:bg-white/[0.04] relative group">
                                    <button onClick={() => openSubjectForm(sub)} className="absolute top-4 right-10 text-white/20 hover:text-blue-400 transition opacity-0 group-hover:opacity-100">
                                        <Pencil size={16} />
                                    </button>
                                    <button onClick={() => deleteAttendanceSubject(sub.id)} className="absolute top-4 right-4 text-white/20 hover:text-red-400 transition opacity-0 group-hover:opacity-100">
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="text-base font-bold text-white mb-1 pr-6">{sub.name}</h4>
                                            <span className={`inline-flex px-2 py-0.5 rounded border text-[10px] uppercase font-bold tracking-wider ${getStatusColor(percentage)}`}>
                                                {percentage}%
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between bg-black/30 rounded-xl p-2 border border-white/5 mb-4">
                                        <button onClick={() => updateAttendance(sub.id, 0, 1)} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition flex items-center justify-center" title="Missed Class">
                                            <XCircle size={18} />
                                        </button>
                                        <div className="text-center px-4">
                                            <p className="text-2xl font-black text-white">{sub.attended} <span className="text-sm font-medium text-white/40">/ {sub.total}</span></p>
                                        </div>
                                        <button onClick={() => updateAttendance(sub.id, 1, 1)} className="p-2 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition flex items-center justify-center" title="Attended Class">
                                            <CheckCircle size={18} />
                                        </button>
                                    </div>

                                    <div className="text-center text-xs">
                                        {isSafe ? (
                                            <p className="text-white/60">You can safely miss <span className="text-green-400 font-bold">{safeMisses}</span> classes.</p>
                                        ) : (
                                            <p className="text-white/60">Attend next <span className="text-red-400 font-bold">{requiredClasses}</span> classes to reach 75%.</p>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </SectionCard>

            {/* Reset Modal */}
            {showResetModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-3xl border border-red-500/30 bg-[#0a0a0a] p-8 shadow-2xl">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-500">
                            <AlertTriangle size={32} />
                        </div>
                        <h3 className="mb-2 text-center text-xl font-bold text-white">Reset Attendance Data?</h3>
                        <p className="mb-8 text-center text-sm text-white/60">Are you sure you want to reset all tracked subjects? This action cannot be undone.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowResetModal(false)} className="flex-1 rounded-xl bg-white/10 py-3 font-medium text-white transition-colors hover:bg-white/20">Cancel</button>
                            <button onClick={() => { if (resetAttendance) resetAttendance(); setShowResetModal(false); }} className="flex-1 rounded-xl bg-red-500 py-3 font-bold text-white shadow-[0_0_15px_rgba(220,38,38,0.3)] transition-colors hover:bg-red-400">Confirm Reset</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}